#!/usr/bin/env python3
"""
Pipeline reproductible de préparation photoréaliste pour Mission Phyllium :
1. Télécharge en haute définition (IPv4) depuis Wikimedia Commons les clichés sources vérifiés (CC0 / CC-BY / CC-BY-SA / Domaine public).
2. Détoure proprement les spécimens de Phyllium (femelle, mâle, juvénile) sur papier studio :
   - Préservation topologique (composantes connexes depuis les bords pour protéger les nervures claires internes)
   - Matting doux de la frange et décontamination RGB radiale (zéro halo blanc/gris)
3. Produit :
   - public/media/photos/phyllium-sprite-femelle.webp (RGBA transparent)
   - public/media/photos/phyllium-sprite-male.webp (RGBA transparent)
   - public/media/photos/phyllium-sprite-jeune.webp (RGBA transparent)
   - public/media/photos/phyllium-anatomie-dorsale.webp (900x1000 papier naturaliste #FAF7F0)
   - public/media/photos/mimo-portrait.webp (512x512 portrait macro muséum)
   - public/media/photos/scene-ronce.webp (1280x720)
   - public/media/photos/scene-chene.webp (1280x720)
   - public/media/photos/scene-canopee.webp (1280x720)
   - public/media/photos/scene-lisiere.webp (1280x720)
4. Génère les planches de contrôle QA (détourage multi-fonds & grille anatomique 360x400).
"""

import json
import os
import re
import socket
import urllib.parse
import urllib.request
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

# Force IPv4 pour éviter les échecs IPv6 intermittents en conteneur
_orig_getaddrinfo = socket.getaddrinfo


def _ipv4_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
    return _orig_getaddrinfo(host, port, socket.AF_INET, type, proto, flags)


socket.getaddrinfo = _ipv4_getaddrinfo

ROOT = Path(__file__).resolve().parent.parent
PHOTOS_DIR = ROOT / 'public' / 'media' / 'photos'
CACHE_DIR = (
    Path('/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox')
    / 'c1138802-3ae4-44f1-afca-9998bc6a9bc8'
    / 'scratch'
    / 'photoreal-sources'
)
QA_DIR = CACHE_DIR.parent

UA = 'MissionPhylliumEdu/1.0 (https://mission-phyllium.vercel.app; educational PWA)'

SOURCES = {
    'female': 'File:菲律賓葉䗛雌蟲.jpg',
    'male': 'File:菲律賓葉䗛雄蟲.jpg',
    'nymph': 'File:Phyllium monteithi nymph male female.jpg',
    'mimo': 'File:Phyllium siccifolium - portrait of am female.JPG',
    'ronce': 'File:Rubus fruticosus flower branch.jpg',
    'chene': 'File:Schiermonnikoog - Zomereik (Quercus robur) v2.jpg',
    'canopee': 'File:Psidium guajava leaves LR.jpg',
    'lisiere': 'File:Omalanthus populifolius foliage Border Track Lamington National Park Queensland P1310181.jpg',
}


def fetch_source(key: str, title: str, target_width: int = 2000) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cached = CACHE_DIR / f'{key}.jpg'
    if cached.exists() and cached.stat().st_size > 20_000:
        return cached

    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(
        {
            'action': 'query',
            'titles': title,
            'prop': 'imageinfo',
            'iiprop': 'url|size|extmetadata',
            'iiurlwidth': str(target_width),
            'format': 'json',
        }
    )
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read())
    pages = list(data.get('query', {}).get('pages', {}).values())
    if not pages or 'imageinfo' not in pages[0]:
        raise RuntimeError(f'Introuvable sur Wikimedia Commons: {title}')
    ii = pages[0]['imageinfo'][0]
    lic = ii.get('extmetadata', {}).get('LicenseShortName', {}).get('value', '')
    if re.search(r'\b(NC|ND)\b', lic, re.I) or not re.search(
        r'(CC0|CC BY|Public domain|PD)', lic, re.I
    ):
        raise RuntimeError(f'Licence non libre rejetée ({lic}) pour {title}')

    dl = ii.get('thumburl') or ii.get('url')
    req2 = urllib.request.Request(dl, headers={'User-Agent': UA})
    with urllib.request.urlopen(req2, timeout=45) as r2:
        raw = r2.read()
    img = Image.open(BytesIO(raw)).convert('RGB')
    img.save(cached, quality=94)
    print(f'Téléchargé {key} ({title}) -> {img.size} [{lic}]')
    return cached


def cutout_studio_specimen(
    rgb_img: Image.Image,
    target_height: int,
    rotate_deg: float = 0.0,
    min_chroma_bg: float = 28.0,
    bg_luma_thresh: float = 166.0,
    remove_isolated_dust: bool = True,
) -> Image.Image:
    """
    Détourage haute précision d'un insecte photographié sur papier studio clair/blanc :
    1. Détection des pixels neutres clairs connectés aux bords de l'image.
    2. Conservation intégrale des fines pattes, tarses et antennes (par chrominance + luminance locale).
    3. Suppression d'éventuelles poussières isolées du papier loin du spécimen principal.
    4. Matting doux sur la frontière + décontamination RGB depuis les voisins opaques (0 halo).
    """
    if abs(rotate_deg) > 0.01:
        rgb_img = rgb_img.rotate(
            rotate_deg, resample=Image.Resampling.BICUBIC, expand=True, fillcolor=(232, 232, 230)
        )

    arr = np.asarray(rgb_img, dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    chroma = max_c - min_c
    luma = 0.299 * r + 0.587 * g + 0.114 * b

    # Estimation du fond papier clair local via filtre gaussien sur les pixels neutres clairs
    neutral_seed = (chroma < 24.0) & (luma > 155.0)
    seed_luma = np.where(neutral_seed, luma, np.nan)
    # Remplir via interpolation simple (lissage des composantes RGB du papier)
    mask_f = neutral_seed.astype(np.float32)
    smooth_weight = ndimage.gaussian_filter(mask_f, sigma=24.0) + 1e-5
    bg_est = np.stack(
        [
            ndimage.gaussian_filter(arr[:, :, ch] * mask_f, sigma=24.0) / smooth_weight
            for ch in range(3)
        ],
        axis=-1,
    )
    diff_bg = np.linalg.norm(arr - bg_est, axis=-1)

    # Pixel candidat arrière-plan : peu saturé, proche de la luminosité du papier local,
    # sans dominante verte ni rouge/brune nette (antennes/pattes)
    warm_red = r - b
    green_dom = g - np.minimum(r, b)
    definitely_fg = (
        (chroma > min_chroma_bg)
        | (luma < bg_luma_thresh)
        | (green_dom > 18.0)
        | (warm_red > 22.0)
        | (diff_bg > 38.0)
    )
    bg_candidate = ~definitely_fg

    # Tout ce qui est connecté aux 4 bords de l'image est garanti être du fond extérieur
    labeled_bg, _ = ndimage.label(bg_candidate)
    border_labels = np.unique(
        np.concatenate(
            [labeled_bg[0, :], labeled_bg[-1, :], labeled_bg[:, 0], labeled_bg[:, -1]]
        )
    )
    border_labels = border_labels[border_labels != 0]
    ext_bg = np.isin(labeled_bg, border_labels)

    fg_mask = ~ext_bg

    if remove_isolated_dust:
        # Ne garder que la composante principale du spécimen (et éventuels micro-segments très proches)
        labeled_fg, n_fg = ndimage.label(fg_mask, structure=np.ones((3, 3)))
        if n_fg > 1:
            areas = np.bincount(labeled_fg.ravel())[1:]
            main_label = int(np.argmax(areas)) + 1
            main_mask = labeled_fg == main_label
            # Conserver aussi tout élément à <= 10 px du spécimen principal au cas où un tarse fin aurait un saut d'1 px,
            # mais rejeter poussières lointaines
            near_main = ndimage.binary_dilation(main_mask, iterations=8)
            valid_fg = np.zeros_like(fg_mask)
            for lbl in range(1, n_fg + 1):
                comp = labeled_fg == lbl
                if lbl == main_label or (np.any(comp & near_main) and areas[lbl - 1] > 18):
                    valid_fg |= comp
            fg_mask = valid_fg

    # Calcul d'alpha doux en frontière pour zéro contour crénelé et zéro halo blanc
    dist_fg = ndimage.distance_transform_edt(~fg_mask)
    dist_bg = ndimage.distance_transform_edt(fg_mask)

    # À l'intérieur du sujet (dist_bg >= 2), alpha = 1 ; à la frange externe (dist_bg == 1),
    # on pondère par la distance colorimétrique au fond papier local
    color_coverage = np.clip((diff_bg - 12.0) / 36.0, 0.0, 1.0)
    alpha = np.where(fg_mask, 1.0, 0.0).astype(np.float32)

    fringe = fg_mask & (dist_bg <= 1.8)
    alpha[fringe] = np.clip(0.35 + 0.65 * color_coverage[fringe], 0.0, 1.0)

    outer_aa = (~fg_mask) & (dist_fg <= 1.2) & (diff_bg > 18.0)
    alpha[outer_aa] = np.clip(0.45 * color_coverage[outer_aa], 0.0, 0.45)

    # Décontamination radiale RGB : les pixels à alpha < 0.98 héritent de la teinte du pixel opaque (alpha >= 0.98) le plus proche !
    core_fg = alpha >= 0.96
    _, nearest_idx = ndimage.distance_transform_edt(~core_fg, return_indices=True)
    nearest_rgb = arr[nearest_idx[0], nearest_idx[1]]

    # Mélange progressif vers la couleur saine de l'insecte dans la zone de frange (supprime toute frange blanche/grise)
    decon_weight = np.clip((0.96 - alpha) / 0.55, 0.0, 1.0)[:, :, None]
    clean_rgb = np.where(
        alpha[:, :, None] > 0.01,
        arr * (1.0 - decon_weight) + nearest_rgb * decon_weight,
        nearest_rgb,
    )
    clean_rgb = np.clip(clean_rgb, 0, 255).astype(np.uint8)
    alpha_u8 = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)

    rgba = np.dstack([clean_rgb, alpha_u8])
    out_pil = Image.fromarray(rgba, mode='RGBA')

    # Recadrer autour de la boîte englobante non transparente avec petite marge
    bbox = out_pil.split()[3].getbbox()
    if bbox:
        pad = 16
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(out_pil.width, bbox[2] + pad)
        y1 = min(out_pil.height, bbox[3] + pad)
        out_pil = out_pil.crop((x0, y0, x1, y1))

    # Redimensionner proprement à la hauteur cible
    aspect = out_pil.width / out_pil.height
    target_w = max(1, round(target_height * aspect))
    return out_pil.resize((target_w, target_height), resample=Image.Resampling.LANCZOS)


def make_scene_16x9(src_path: Path, out_path: Path, crop_box_frac=None):
    img = Image.open(src_path).convert('RGB')
    if crop_box_frac:
        l, t, r, b = crop_box_frac
        img = img.crop(
            (int(img.width * l), int(img.height * t), int(img.width * r), int(img.height * b))
        )
    # Recadrage 16:9 centré
    target_ratio = 16 / 9
    cur_ratio = img.width / img.height
    if cur_ratio > target_ratio:
        new_w = int(img.height * target_ratio)
        left = (img.width - new_w) // 2
        img = img.crop((left, 0, left + new_w, img.height))
    else:
        new_h = int(img.width / target_ratio)
        top = (img.height - new_h) // 2
        img = img.crop((0, top, img.width, top + new_h))

    out = img.resize((1280, 720), resample=Image.Resampling.LANCZOS)
    out.save(out_path, format='WEBP', quality=84, method=6)
    print(f'Scène 16:9 enregistrée : {out_path.name} ({out_path.stat().st_size / 1024:.1f} Ko)')


def make_mimo_portrait(src_path: Path, out_path: Path):
    """Recadrage carré macro centré sur la tête, les yeux, les antennes et les pattes avant foliacées de Phyllium philippinicum."""
    img = Image.open(src_path).convert('RGB')
    w, h = img.size
    # Portrait de Drägüs (3264x2448 -> ~1280x960) : la tête + pattes antérieures sont vers x=[0.24..0.78], y=[0.14..0.86]
    side = int(min(w, h) * 0.78)
    cx = int(w * 0.49)
    cy = int(h * 0.50)
    x0 = max(0, cx - side // 2)
    y0 = max(0, cy - side // 2)
    cropped = img.crop((x0, y0, x0 + side, y0 + side))
    # Subtile amélioration de contraste/chaleur sans artifice
    out = cropped.resize((512, 512), resample=Image.Resampling.LANCZOS)
    out.save(out_path, format='WEBP', quality=88, method=6)
    print(f'Portrait Mimo enregistré : {out_path.name} ({out_path.stat().st_size / 1024:.1f} Ko)')


def make_anatomy_plate(sprite_femelle: Image.Image, out_path: Path):
    """
    Compose la planche anatomique dorsale haute définition (900x1000, ratio 9:10) sur fond papier carnet (#FAF7F0),
    avec des marges confortables gauche/droite pour les étiquettes HTML interactives et une ombre douce réaliste.
    """
    canvas_w, canvas_h = 900, 1000
    paper = Image.new('RGBA', (canvas_w, canvas_h), (250, 247, 240, 255))

    # Redimensionner le spécimen pour qu'il tienne au centre entre x=22%..78% et y=10%..90%
    max_spec_h = 790
    max_spec_w = 510
    scale = min(max_spec_w / sprite_femelle.width, max_spec_h / sprite_femelle.height)
    spec_w = round(sprite_femelle.width * scale)
    spec_h = round(sprite_femelle.height * scale)
    spec = sprite_femelle.resize((spec_w, spec_h), resample=Image.Resampling.LANCZOS)

    pos_x = (canvas_w - spec_w) // 2
    pos_y = (canvas_h - spec_h) // 2 + 8

    # Légère ombre portée naturelle de spécimen posé sur papier
    alpha_mask = spec.split()[3]
    shadow_layer = Image.new('RGBA', (canvas_w, canvas_h), (0, 0, 0, 0))
    shadow_tint = Image.new('RGBA', (spec_w, spec_h), (48, 62, 46, 46))
    shadow_layer.paste(shadow_tint, (pos_x + 5, pos_y + 8), alpha_mask)
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=9))

    composed = Image.alpha_composite(paper, shadow_layer)
    composed.alpha_composite(spec, (pos_x, pos_y))
    composed.convert('RGB').save(out_path, format='WEBP', quality=90, method=6)
    print(f'Planche anatomique enregistrée : {out_path.name} ({out_path.stat().st_size / 1024:.1f} Ko)')
    return out_path


def make_qa_boards(plate_path: Path):
    """Crée les deux images de contrôle QA (sprites multi-décors + grille de calibration 360x400)."""
    QA_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Planche QA détourage : les 3 sprites posés sur ronce, canopée, chêne et papier crème
    fem = Image.open(PHOTOS_DIR / 'phyllium-sprite-femelle.webp').convert('RGBA')
    male = Image.open(PHOTOS_DIR / 'phyllium-sprite-male.webp').convert('RGBA')
    jeune = Image.open(PHOTOS_DIR / 'phyllium-sprite-jeune.webp').convert('RGBA')
    bg_ronce = Image.open(PHOTOS_DIR / 'scene-ronce.webp').convert('RGB').resize((640, 360))
    bg_can = Image.open(PHOTOS_DIR / 'scene-canopee.webp').convert('RGB').resize((640, 360))
    bg_oak = Image.open(PHOTOS_DIR / 'scene-chene.webp').convert('RGB').resize((640, 360))
    bg_cream = Image.new('RGB', (640, 360), (250, 247, 240))
    mimo = Image.open(PHOTOS_DIR / 'mimo-portrait.webp').convert('RGB').resize((220, 220))

    qa = Image.new('RGB', (1280, 720), (244, 239, 228))
    qa.paste(bg_ronce, (0, 0))
    qa.paste(bg_can, (640, 0))
    qa.paste(bg_oak, (0, 360))
    qa.paste(bg_cream, (640, 360))

    def paste_sprite(base, sp, x, y, h_target):
        sp2 = sp.resize((round(sp.width * h_target / sp.height), h_target), Image.Resampling.LANCZOS)
        base.paste(sp2, (x, y), sp2)

    paste_sprite(qa, fem, 140, 75, 210)
    paste_sprite(qa, male, 390, 75, 210)
    paste_sprite(qa, fem, 790, 75, 210)
    paste_sprite(qa, jeune, 1020, 95, 185)
    paste_sprite(qa, jeune, 150, 440, 195)
    paste_sprite(qa, fem, 400, 430, 210)
    paste_sprite(qa, fem, 680, 420, 220)
    paste_sprite(qa, male, 870, 420, 220)
    qa.paste(mimo, (1035, 445))
    qa_out = QA_DIR / 'cutout-qa.png'
    qa.save(qa_out)
    print(f'QA détourage -> {qa_out}')

    # 2. Grille 360x400 pour calibrer avec précision M3 / g4
    plate = Image.open(plate_path).convert('RGB').resize((720, 800), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(plate)
    for x_svg in range(0, 361, 20):
        px = x_svg * 2
        color = (200, 60, 60) if x_svg % 60 == 0 else (180, 180, 180)
        draw.line([(px, 0), (px, 800)], fill=color, width=1)
        if x_svg % 40 == 0 and x_svg > 0:
            draw.text((px + 2, 4), str(x_svg), fill=(180, 30, 30))
    for y_svg in range(0, 401, 20):
        py = y_svg * 2
        color = (200, 60, 60) if y_svg % 60 == 0 else (180, 180, 180)
        draw.line([(0, py), (720, py)], fill=color, width=1)
        if y_svg % 40 == 0 and y_svg > 0:
            draw.text((4, py + 2), str(y_svg), fill=(180, 30, 30))
    grid_out = QA_DIR / 'anatomy-grid.png'
    plate.save(grid_out)
    print(f'QA grille anatomique -> {grid_out}')


def main():
    PHOTOS_DIR.mkdir(parents=True, exist_ok=True)
    paths = {k: fetch_source(k, t, 2000 if k in ('female', 'male', 'nymph') else 1600) for k, t in SOURCES.items()}

    # 1. Femelle adulte (légère rotation de +2.5 deg pour que l'axe tête-thorax-abdomen soit parfaitement vertical)
    fem_raw = Image.open(paths['female']).convert('RGB')
    sprite_fem = cutout_studio_specimen(fem_raw, target_height=640, rotate_deg=2.2)
    fem_out = PHOTOS_DIR / 'phyllium-sprite-femelle.webp'
    sprite_fem.save(fem_out, format='WEBP', quality=88, method=6)
    print(f'Sprite femelle : {fem_out.name} {sprite_fem.size} ({fem_out.stat().st_size / 1024:.1f} Ko)')

    # 2. Mâle adulte (axe redressé de +10 deg pour que antennes et abdomen soient bien verticaux)
    male_raw = Image.open(paths['male']).convert('RGB')
    sprite_male = cutout_studio_specimen(male_raw, target_height=640, rotate_deg=-10.0)
    male_out = PHOTOS_DIR / 'phyllium-sprite-male.webp'
    sprite_male.save(male_out, format='WEBP', quality=88, method=6)
    print(f'Sprite mâle : {male_out.name} {sprite_male.size} ({male_out.stat().st_size / 1024:.1f} Ko)')

    # 3. Juvénile (on extrait la nymphe femelle droite de File:Phyllium_monteithi_nymph_male_female.jpg, axe redressé)
    nymph_sheet = Image.open(paths['nymph']).convert('RGB')
    nymph_right = nymph_sheet.crop((int(nymph_sheet.width * 0.49), 0, nymph_sheet.width, nymph_sheet.height))
    sprite_jeune = cutout_studio_specimen(nymph_right, target_height=560, rotate_deg=9.0)
    jeune_out = PHOTOS_DIR / 'phyllium-sprite-jeune.webp'
    sprite_jeune.save(jeune_out, format='WEBP', quality=88, method=6)
    print(f'Sprite juvénile : {jeune_out.name} {sprite_jeune.size} ({jeune_out.stat().st_size / 1024:.1f} Ko)')

    # 4. Planche dorsale anatomique 900x1000
    plate_out = make_anatomy_plate(sprite_fem, PHOTOS_DIR / 'phyllium-anatomie-dorsale.webp')

    # 5. Portrait macro Mimo 512x512
    make_mimo_portrait(paths['mimo'], PHOTOS_DIR / 'mimo-portrait.webp')

    # 6. Décors feuillage HD 1280x720
    # Ronce : recadrage sous la poutre de clôture (top 31% exclus -> 100% feuillage, tige et boutons/fleurs)
    make_scene_16x9(paths['ronce'], PHOTOS_DIR / 'scene-ronce.webp', crop_box_frac=(0.0, 0.31, 1.0, 1.0))
    make_scene_16x9(paths['chene'], PHOTOS_DIR / 'scene-chene.webp')
    make_scene_16x9(paths['canopee'], PHOTOS_DIR / 'scene-canopee.webp')
    make_scene_16x9(paths['lisiere'], PHOTOS_DIR / 'scene-lisiere.webp')

    # 7. Planches QA visuelles
    make_qa_boards(plate_out)


if __name__ == '__main__':
    main()
