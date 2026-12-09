#!/usr/bin/env python3
"""
Pipeline 3D photoréaliste automatisé — Mission Phyllium (`npm run generate:models`).

Exploite UNIQUEMENT nos vraies photographies locales de `public/media/photos/` :
  - phyllium-sprite-femelle.webp  (Phyllium philippinicum, femelle adulte détourée)
  - phyllium-sprite-male.webp     (Phyllium philippinicum, mâle adulte détouré)
  - phyllium-sprite-jeune.webp    (jeune phasme feuille détouré, espèce voisine P. monteithi)
  - phyllium-oeuf.webp            (œufs de phasme feuille, espèce voisine Pulchriphyllium giganteum)

Pour chaque sujet :
  1. Détourage affiné : suppression des résidus de papier clair (zéro halo), lissage d'alpha
     anti-crénelage et diffusion des couleurs saines sous la zone transparente (zéro liseré
     sombre ou blanc au filtrage/mipmap).
  2. Cartes PBR extraites de la photo : carte de hauteur (nervures, granulations),
     normalMap (espace tangent glTF), rugosité + occlusion (texture ORM glTF).
  3. Géométrie organique : coque foliaire galbée et très fine de profil (épaisseur pilotée par
     la distance au bord), nervure centrale en léger relief, déplacement (displacement) des
     nervures cuit dans les sommets, face ventrale distincte et plus pâle (couleur cohérente).
     Œuf : volume de révolution irrégulier déplacé par la sculpture réelle du chorion.
  4. Export `.glb` (glTF 2.0 binaire) dans `public/media/models/` :
     - KHR_mesh_quantization (positions int16, normales int8, UV uint16) → fichiers légers ;
     - textures WebP embarquées (EXT_texture_webp) ;
     - matériaux physiques (KHR_materials_sheen / clearcoat / transmission / volume / ior)
       chargés par Three.js en `MeshPhysicalMaterial` (légère translucidité foliaire).
  5. Planches de contrôle visuel dans `docs/models-qa/` (albédo, normal, hauteur, rugosité).

Convention de repère (identique pour tout `.glb` personnel déposé plus tard) :
  +Y = face dorsale (vers le haut), tête vers -Z, sujet centré à l'origine, échelle libre
  (la visionneuse normalise automatiquement la taille).
"""

from __future__ import annotations

import io
import json
import struct
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
PHOTOS_DIR = ROOT / 'public' / 'media' / 'photos'
MODELS_DIR = ROOT / 'public' / 'media' / 'models'
QA_DIR = ROOT / 'docs' / 'models-qa'


# ---------------------------------------------------------------------------
# Outils image
# ---------------------------------------------------------------------------


def luma_of(rgb: np.ndarray) -> np.ndarray:
    return 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]


def smoothstep(e0: float, e1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def bleed_rgb(rgb: np.ndarray, solid: np.ndarray) -> np.ndarray:
    """Diffuse la couleur des pixels opaques les plus proches sous la zone transparente."""
    if solid.all():
        return rgb
    _, idx = ndimage.distance_transform_edt(~solid, return_indices=True)
    out = rgb[idx[0], idx[1]]
    # Léger flou des zones diffusées pour éviter les stries
    blurred = np.stack([ndimage.gaussian_filter(out[..., c], 1.5) for c in range(3)], -1)
    return np.where(solid[..., None], rgb, blurred)


def refine_cutout(rgba: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Supprime les résidus de papier clair reliés au fond et renvoie (rgb nettoyé, alpha 0..1)."""
    rgb = rgba[..., :3].astype(np.float32)
    alpha = rgba[..., 3].astype(np.float32) / 255.0
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    chroma = mx - mn
    lum = luma_of(rgb)
    green_dom = rgb[..., 1] - np.minimum(rgb[..., 0], rgb[..., 2])

    # Résidu de papier : clair, peu saturé, composante bleue élevée (le vert foliaire et le beige
    # des pattes ont un bleu nettement plus faible que le vert)
    paper_like = (
        (chroma < 48.0) & (lum > 150.0) & (rgb[..., 2] > 0.8 * rgb[..., 1]) & (alpha > 0.0)
    )
    transparent = alpha < 0.5
    candidates = paper_like | transparent
    labels, _ = ndimage.label(candidates, structure=np.ones((3, 3)))
    bg_labels = np.unique(labels[transparent])
    bg_labels = bg_labels[bg_labels != 0]
    residue = np.isin(labels, bg_labels) & paper_like
    # Les antennes et tarses pâles sont fins : seuls les amas épais de papier sont retirés
    # (ouverture morphologique puis reconstruction limitée au voisinage des amas).
    thick = ndimage.binary_opening(residue, structure=np.ones((5, 5)))
    residue = ndimage.binary_dilation(thick, iterations=2) & residue
    # Élargir d'un pixel pour retirer la frange grise associée
    residue = ndimage.binary_dilation(residue, iterations=1) & (rgb[..., 2] > 0.7 * rgb[..., 1]) & (chroma < 60.0)
    _ = green_dom
    alpha = np.where(residue, 0.0, alpha)

    mask = alpha >= 0.5
    # Retirer les poussières isolées (< 40 px) tout en gardant les segments de pattes détachés
    lab, n = ndimage.label(mask, structure=np.ones((3, 3)))
    if n > 1:
        areas = ndimage.sum(mask, lab, index=np.arange(1, n + 1))
        keep = np.isin(lab, np.arange(1, n + 1)[areas >= 40])
        mask = keep
    # Alpha final : masque net, anti-crénelage d'un demi-pixel
    soft = ndimage.gaussian_filter(mask.astype(np.float32), 0.6)
    alpha_out = np.clip((soft - 0.5) * 2.2 + 0.5, 0.0, 1.0)
    alpha_out = np.where(mask, np.maximum(alpha_out, 0.55), np.minimum(alpha_out, 0.45))

    solid = mask & (ndimage.binary_erosion(mask, iterations=1) | (alpha >= 0.98))
    if not solid.any():
        solid = mask
    clean = bleed_rgb(rgb, solid)
    return clean, alpha_out


def height_from_photo(rgb: np.ndarray, mask: np.ndarray, fine: float = 0.8, coarse: float = 7.0) -> np.ndarray:
    """Carte de hauteur [-1, 1] issue des nervures et micro-reliefs réels (passe-bande de luminance)."""
    lum = luma_of(rgb)
    band = ndimage.gaussian_filter(lum, fine) - ndimage.gaussian_filter(lum, coarse)
    vals = np.abs(band[mask]) if mask.any() else np.abs(band)
    norm = np.percentile(vals, 98) + 1e-3
    h = np.clip(band / norm, -1.0, 1.0)
    return np.where(mask, h, 0.0)


def normal_map_from_height(h: np.ndarray, strength: float) -> np.ndarray:
    """Normal map tangentielle glTF (+X droite, +Y haut de l'image, +Z vers l'observateur)."""
    dx = ndimage.sobel(h, axis=1) / 8.0
    dy = ndimage.sobel(h, axis=0) / 8.0
    nx = -dx * strength
    ny = dy * strength
    nz = np.ones_like(h)
    length = np.sqrt(nx * nx + ny * ny + nz * nz)
    n = np.stack([nx / length, ny / length, nz / length], -1)
    return np.clip((n * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8)


def webp_bytes(arr: np.ndarray, quality: int = 90, lossless: bool = False) -> bytes:
    mode = 'RGBA' if arr.shape[-1] == 4 else 'RGB'
    img = Image.fromarray(arr.astype(np.uint8), mode=mode)
    buf = io.BytesIO()
    if lossless:
        img.save(buf, format='WEBP', lossless=True, quality=100, method=6)
    else:
        img.save(buf, format='WEBP', quality=quality, method=6, alpha_quality=100)
    return buf.getvalue()


# ---------------------------------------------------------------------------
# Écriture glTF binaire (.glb)
# ---------------------------------------------------------------------------


@dataclass
class Primitive:
    positions: np.ndarray  # (n, 3) float
    normals: np.ndarray  # (n, 3) float
    uvs: np.ndarray  # (n, 2) float in [0, 1]
    indices: np.ndarray  # (m,) int
    material: int


@dataclass
class GlbBuilder:
    bin: bytearray = field(default_factory=bytearray)
    buffer_views: list = field(default_factory=list)
    accessors: list = field(default_factory=list)
    images: list = field(default_factory=list)
    textures: list = field(default_factory=list)
    materials: list = field(default_factory=list)

    def _view(self, data: bytes, target: int | None = None, stride: int | None = None) -> int:
        while len(self.bin) % 4:
            self.bin.append(0)
        view = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data)}
        if target is not None:
            view['target'] = target
        if stride is not None:
            view['byteStride'] = stride
        self.bin.extend(data)
        self.buffer_views.append(view)
        return len(self.buffer_views) - 1

    def add_texture(self, webp: bytes) -> int:
        view = self._view(webp)
        self.images.append({'bufferView': view, 'mimeType': 'image/webp'})
        self.textures.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(self.images) - 1}}})
        return len(self.textures) - 1

    def add_primitive(self, prim: Primitive, scale: float) -> dict:
        n = len(prim.positions)
        q = np.clip(np.round(prim.positions / scale * 32767.0), -32767, 32767).astype(np.int16)
        pos = np.zeros((n, 4), np.int16)
        pos[:, :3] = q
        nrm = np.zeros((n, 4), np.int8)
        nrm[:, :3] = np.clip(np.round(prim.normals * 127.0), -127, 127).astype(np.int8)
        uv = np.clip(np.round(prim.uvs * 65535.0), 0, 65535).astype(np.uint16)

        pos_view = self._view(pos.tobytes(), 34962, 8)
        self.accessors.append({
            'bufferView': pos_view, 'componentType': 5122, 'normalized': True, 'count': n, 'type': 'VEC3',
            'min': [int(v) for v in q.min(0)], 'max': [int(v) for v in q.max(0)],
        })
        pos_acc = len(self.accessors) - 1
        nrm_view = self._view(nrm.tobytes(), 34962, 4)
        self.accessors.append({'bufferView': nrm_view, 'componentType': 5120, 'normalized': True, 'count': n, 'type': 'VEC3'})
        nrm_acc = len(self.accessors) - 1
        uv_view = self._view(uv.tobytes(), 34962, 4)
        self.accessors.append({'bufferView': uv_view, 'componentType': 5123, 'normalized': True, 'count': n, 'type': 'VEC2'})
        uv_acc = len(self.accessors) - 1
        if n < 65536:
            idx_bytes = prim.indices.astype(np.uint16).tobytes()
            ctype = 5123
        else:
            idx_bytes = prim.indices.astype(np.uint32).tobytes()
            ctype = 5125
        idx_view = self._view(idx_bytes, 34963)
        self.accessors.append({'bufferView': idx_view, 'componentType': ctype, 'count': int(len(prim.indices)), 'type': 'SCALAR'})
        idx_acc = len(self.accessors) - 1
        return {
            'attributes': {'POSITION': pos_acc, 'NORMAL': nrm_acc, 'TEXCOORD_0': uv_acc},
            'indices': idx_acc,
            'material': prim.material,
            'mode': 4,
        }

    def write(self, path: Path, name: str, prims: list[Primitive], extras: dict) -> int:
        all_pos = np.concatenate([p.positions for p in prims])
        scale = float(np.abs(all_pos).max()) * 1.0001
        gl_prims = [self.add_primitive(p, scale) for p in prims]
        used = {'KHR_mesh_quantization', 'EXT_texture_webp'}
        for m in self.materials:
            used.update(m.get('extensions', {}).keys())
        gltf = {
            'asset': {'version': '2.0', 'generator': 'Mission Phyllium generate-models.py'},
            'extensionsUsed': sorted(used),
            'extensionsRequired': ['EXT_texture_webp', 'KHR_mesh_quantization'],
            'scene': 0,
            'scenes': [{'nodes': [0]}],
            'nodes': [{'name': name, 'mesh': 0, 'scale': [scale, scale, scale], 'extras': extras}],
            'meshes': [{'name': name, 'primitives': gl_prims}],
            'materials': self.materials,
            'textures': self.textures,
            'images': self.images,
            'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}],
            'accessors': self.accessors,
            'bufferViews': self.buffer_views,
            'buffers': [{'byteLength': len(self.bin)}],
        }
        json_bytes = json.dumps(gltf, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
        while len(json_bytes) % 4:
            json_bytes += b' '
        while len(self.bin) % 4:
            self.bin.append(0)
        total = 12 + 8 + len(json_bytes) + 8 + len(self.bin)
        with open(path, 'wb') as f:
            f.write(struct.pack('<III', 0x46546C67, 2, total))
            f.write(struct.pack('<II', len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            f.write(struct.pack('<II', len(self.bin), 0x004E4942))
            f.write(bytes(self.bin))
        return total


def vertex_normals(pos: np.ndarray, idx: np.ndarray) -> np.ndarray:
    tri = idx.reshape(-1, 3)
    a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    fn = np.cross(b - a, c - a)
    acc = np.zeros_like(pos)
    for k in range(3):
        np.add.at(acc, tri[:, k], fn)
    ln = np.linalg.norm(acc, axis=1, keepdims=True)
    ln[ln == 0] = 1.0
    return acc / ln


# ---------------------------------------------------------------------------
# Phasme feuille : coque foliaire fine et galbée
# ---------------------------------------------------------------------------


@dataclass
class LeafSpec:
    key: str
    sprite: str
    title: str
    step: int
    dorsal_thickness: float  # fraction de la longueur
    ventral_thickness: float
    ridge: float
    cup: float
    arch: float


def phasm_materials(builder: GlbBuilder, dorsal_tex: int, ventral_tex: int, normal_tex: int, orm_tex: int) -> None:
    common_ext = {
        'KHR_materials_ior': {'ior': 1.45},
    }
    builder.materials.append({
        'name': 'cuticule-dorsale',
        'pbrMetallicRoughness': {
            'baseColorTexture': {'index': dorsal_tex},
            'metallicFactor': 0.0,
            'roughnessFactor': 1.0,
            'metallicRoughnessTexture': {'index': orm_tex},
        },
        'normalTexture': {'index': normal_tex, 'scale': 1.0},
        'occlusionTexture': {'index': orm_tex, 'strength': 0.85},
        'alphaMode': 'MASK',
        'alphaCutoff': 0.5,
        'doubleSided': False,
        'extensions': {
            **common_ext,
            'KHR_materials_sheen': {'sheenColorFactor': [0.42, 0.55, 0.3], 'sheenRoughnessFactor': 0.65},
            'KHR_materials_clearcoat': {'clearcoatFactor': 0.08, 'clearcoatRoughnessFactor': 0.56},
        },
    })
    builder.materials.append({
        'name': 'face-ventrale',
        'pbrMetallicRoughness': {
            'baseColorTexture': {'index': ventral_tex},
            'metallicFactor': 0.0,
            'roughnessFactor': 1.0,
            'metallicRoughnessTexture': {'index': orm_tex},
        },
        'normalTexture': {'index': normal_tex, 'scale': 0.6},
        'occlusionTexture': {'index': orm_tex, 'strength': 0.7},
        'alphaMode': 'MASK',
        'alphaCutoff': 0.5,
        'doubleSided': False,
        'extensions': {
            **common_ext,
            'KHR_materials_sheen': {'sheenColorFactor': [0.5, 0.6, 0.38], 'sheenRoughnessFactor': 0.74},
        },
    })


def build_leaf_insect(spec: LeafSpec) -> dict:
    src = Image.open(PHOTOS_DIR / spec.sprite).convert('RGBA')
    rgba = np.asarray(src).astype(np.float32)
    # Marge transparente pour que la coque se referme proprement sur les bords
    pad = spec.step * 2
    rgba = np.pad(rgba, ((pad, pad), (pad, pad), (0, 0)))
    H, W = rgba.shape[:2]
    rgb, alpha = refine_cutout(rgba)
    mask = alpha >= 0.5
    L = float(H)

    # --- Cartes PBR ---
    h = height_from_photo(rgb, mask)
    normal = normal_map_from_height(h, strength=2.6)
    normal[~mask] = (128, 128, 255)

    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = luma_of(rgb)
    chroma = rgb.max(-1) - rgb.min(-1)
    brown = smoothstep(0.0, 40.0, r - g)  # marges et taches brunes plus mates
    spec_high = smoothstep(200.0, 240.0, lum) * smoothstep(60.0, 25.0, chroma)
    rough = 0.56 + 0.24 * brown - 0.12 * spec_high + 0.06 * h
    rough = np.clip(rough, 0.42, 0.92)
    cavity = np.clip(-ndimage.gaussian_filter(h, 1.2), 0.0, 1.0)
    dist = ndimage.distance_transform_edt(mask)
    edge_ao = 0.88 + 0.12 * smoothstep(0.0, 6.0, dist)
    ao = np.clip((1.0 - 0.38 * cavity) * edge_ao, 0.45, 1.0)
    orm_keep = ndimage.binary_dilation(mask, iterations=4)
    ao = np.where(orm_keep, ao, 1.0)
    rough = np.where(orm_keep, rough, 0.68)
    orm = np.stack([ao * 255.0, rough * 255.0, np.zeros_like(ao)], -1)

    alpha_u8 = (alpha * 255.0).astype(np.uint8)
    dorsal_rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha_u8])

    # Face ventrale : plus pâle, moins contrastée, taches estompées (aspect réel d'un dessous de feuille)
    hsv = np.asarray(Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert('HSV')).astype(np.float32)
    hsv[..., 1] *= 0.72
    hsv[..., 2] = np.clip(hsv[..., 2] * 1.06 + 10.0, 0, 255)
    ventral_rgb = np.asarray(Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB')).astype(np.float32)
    ventral_blur = np.stack([ndimage.gaussian_filter(ventral_rgb[..., c], 3.0) for c in range(3)], -1)
    ventral_rgb = 0.55 * ventral_rgb + 0.45 * ventral_blur
    ventral_rgb = ventral_rgb * np.array([0.97, 1.0, 0.9])
    ventral_rgba = np.dstack([np.clip(ventral_rgb, 0, 255).astype(np.uint8), alpha_u8])

    # --- Géométrie ---
    step = spec.step
    cols = np.arange(0, W, step)
    rows = np.arange(0, H, step)
    if cols[-1] != W - 1:
        cols = np.append(cols, W - 1)
    if rows[-1] != H - 1:
        rows = np.append(rows, H - 1)
    gx, gy = np.meshgrid(cols, rows)

    # Cellules utiles : couvrant au moins un pixel visible (l'alpha MASK découpe la silhouette exacte)
    cover = ndimage.maximum_filter(alpha, size=step * 2 + 1)
    cell_used = np.zeros((len(rows) - 1, len(cols) - 1), bool)
    for j in range(len(rows) - 1):
        for i in range(len(cols) - 1):
            cell_used[j, i] = cover[rows[j]:rows[j + 1] + 1, cols[i]:cols[i + 1] + 1].max() > 0.02

    d = ndimage.gaussian_filter(dist, 1.0)
    edge_taper = smoothstep(0.0, 2.5, dist)
    core = d > 0.45 * d.max()
    cx = float(np.mean(np.where(core)[1])) if core.any() else W / 2
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    body = smoothstep(0.02 * L, 0.07 * L, d)
    dorsal_h = spec.dorsal_thickness * L * (1.0 - np.exp(-d / (0.035 * L))) * edge_taper
    ridge = spec.ridge * L * np.exp(-(((xx - cx) / (0.022 * W)) ** 2)) * body * edge_taper
    micro = 0.0022 * L * ndimage.gaussian_filter(h, 1.0) * smoothstep(1.0, 5.0, d) * edge_taper
    ventral_h = -spec.ventral_thickness * L * (1.0 - np.exp(-d / (0.05 * L))) * edge_taper
    # Galbe : bords légèrement retombants et cambrure longitudinale douce
    galbe = -spec.cup * L * ((xx - cx) / (W / 2)) ** 2 - spec.arch * L * ((yy - H * 0.55) / (H / 2)) ** 2
    galbe = ndimage.gaussian_filter(galbe, 2.0)

    top = (dorsal_h + ridge + micro + galbe)[gy, gx]
    bot = (ventral_h + 0.4 * micro + galbe)[gy, gx]

    X = (gx - W / 2.0)
    Z = (gy - H / 2.0)
    vid = -np.ones(gx.shape, np.int64)
    used_v = np.zeros(gx.shape, bool)
    used_v[:-1, :-1] |= cell_used
    used_v[1:, :-1] |= cell_used
    used_v[:-1, 1:] |= cell_used
    used_v[1:, 1:] |= cell_used
    vid[used_v] = np.arange(used_v.sum())

    tris = []
    for j in range(cell_used.shape[0]):
        for i in range(cell_used.shape[1]):
            if not cell_used[j, i]:
                continue
            v00, v10, v01, v11 = vid[j, i], vid[j, i + 1], vid[j + 1, i], vid[j + 1, i + 1]
            tris.append((v00, v01, v10))
            tris.append((v10, v01, v11))
    tri_top = np.array(tris, np.int64).reshape(-1)
    tri_bot = np.array(tris, np.int64)[:, ::-1].reshape(-1)

    unit = 1.0 / L  # longueur normalisée à 1
    pos_top = np.stack([X[used_v], top[used_v], Z[used_v]], -1) * unit
    pos_bot = np.stack([X[used_v], bot[used_v], Z[used_v]], -1) * unit
    uv = np.stack([gx[used_v] / (W - 1), gy[used_v] / (H - 1)], -1)
    # Centrage vertical : le dessous repose à y=0 dans la visionneuse (calculé côté client)
    n_top = vertex_normals(pos_top, tri_top)
    n_bot = vertex_normals(pos_bot, tri_bot)

    builder = GlbBuilder()
    t_dorsal = builder.add_texture(webp_bytes(dorsal_rgba, 84))
    t_ventral = builder.add_texture(webp_bytes(ventral_rgba, 78))
    t_normal = builder.add_texture(webp_bytes(normal, 86))
    t_orm = builder.add_texture(webp_bytes(np.clip(orm, 0, 255), 80))
    phasm_materials(builder, t_dorsal, t_ventral, t_normal, t_orm)
    prims = [
        Primitive(pos_top, n_top, uv, tri_top, 0),
        Primitive(pos_bot, n_bot, uv, tri_bot, 1),
    ]
    out = MODELS_DIR / f'{spec.key}.glb'
    size = builder.write(out, spec.key, prims, {
        'source': f'media/photos/{spec.sprite}',
        'convention': '+Y dorsal, tete vers -Z',
    })
    thickness_ratio = float((pos_top[:, 1].max() - pos_bot[:, 1].min()))
    write_qa_board(spec.key, spec.title, dorsal_rgba, ventral_rgba, normal, h, orm)
    return {
        'key': spec.key, 'bytes': size, 'vertices': int(len(pos_top) * 2),
        'triangles': int((len(tri_top) + len(tri_bot)) // 3), 'texture': f'{W}x{H}',
        'profileRatio': thickness_ratio,
    }


# ---------------------------------------------------------------------------
# Œuf : volume de révolution sculpté par la photo réelle (face + revers)
# ---------------------------------------------------------------------------


def egg_masks(rgb: np.ndarray) -> list[np.ndarray]:
    lum = luma_of(rgb)
    chroma = rgb.max(-1) - rgb.min(-1)
    fg = (lum < 205.0) | (chroma > 55.0)
    fg = ndimage.binary_opening(fg, iterations=2)
    fg = ndimage.binary_fill_holes(fg)
    lab, n = ndimage.label(fg)
    areas = ndimage.sum(fg, lab, index=np.arange(1, n + 1))
    order = np.argsort(areas)[::-1][:2]
    masks = [lab == (k + 1) for k in order]
    masks.sort(key=lambda m: np.mean(np.where(m)[1]))
    return [ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=3)) for m in masks]


def row_spans(mask: np.ndarray) -> tuple[int, int, np.ndarray, np.ndarray]:
    ys = np.where(mask.any(1))[0]
    y0, y1 = int(ys.min()), int(ys.max())
    xl = np.zeros(y1 - y0 + 1)
    xr = np.zeros(y1 - y0 + 1)
    for k, y in enumerate(range(y0, y1 + 1)):
        xs = np.where(mask[y])[0]
        xl[k], xr[k] = xs.min(), xs.max()
    return y0, y1, ndimage.gaussian_filter1d(xl, 2.0), ndimage.gaussian_filter1d(xr, 2.0)


def unwrap_tile(rgb: np.ndarray, mask: np.ndarray, rows_out: int, cols_out: int, mirror: bool) -> np.ndarray:
    y0, y1, xl, xr = row_spans(mask)
    t = np.linspace(0, 1, rows_out)
    src_rows = y0 + t * (y1 - y0)
    k = np.clip(np.round(t * (len(xl) - 1)).astype(int), 0, len(xl) - 1)
    s = np.linspace(0, 1, cols_out)
    if mirror:
        s = s[::-1]
    # marge interne pour éviter de prélever le fond blanc sur la silhouette
    inset = 0.06
    xs = xl[k][:, None] + (inset + s[None, :] * (1 - 2 * inset)) * (xr[k] - xl[k])[:, None]
    ys = np.repeat(src_rows[:, None], cols_out, 1)
    out = np.stack([ndimage.map_coordinates(rgb[..., c], [ys, xs], order=1, mode='nearest') for c in range(3)], -1)
    return out


def build_egg() -> dict:
    rgb = np.asarray(Image.open(PHOTOS_DIR / 'phyllium-oeuf.webp').convert('RGB')).astype(np.float32)
    left, right = egg_masks(rgb)
    rows_out, cols_out = 448, 256
    front = unwrap_tile(rgb, right, rows_out, cols_out, mirror=False)
    back = unwrap_tile(rgb, left, rows_out, cols_out, mirror=True)
    # harmonisation douce des teintes (même ponte, deux clichés)
    back = back * (front.reshape(-1, 3).mean(0) / (back.reshape(-1, 3).mean(0) + 1e-3))
    # Transition douce sur les bords latéraux partagés (x- et x+) pour éviter toute couture visible
    blend_w = 10
    w_edge = np.linspace(0.5, 1.0, blend_w, dtype=np.float32)[None, :, None]
    front_l = front[:, :blend_w].copy()
    back_l = back[:, :blend_w].copy()
    front[:, :blend_w] = front_l * w_edge + back_l * (1.0 - w_edge)
    back[:, :blend_w] = back_l * w_edge + front_l * (1.0 - w_edge)
    w_right = np.linspace(1.0, 0.5, blend_w, dtype=np.float32)[None, :, None]
    front_r = front[:, -blend_w:].copy()
    back_r = back[:, -blend_w:].copy()
    front[:, -blend_w:] = front_r * w_right + back_r * (1.0 - w_right)
    back[:, -blend_w:] = back_r * w_right + front_r * (1.0 - w_right)
    atlas = np.concatenate([front, back], 1)
    atlas = np.clip(atlas, 0, 255)
    full = np.ones(atlas.shape[:2], bool)
    h = height_from_photo(atlas, full, fine=1.0, coarse=9.0)
    normal = normal_map_from_height(h, strength=3.2)
    lum = luma_of(atlas)
    spec_high = smoothstep(150.0, 210.0, lum)
    rough = np.clip(0.72 - 0.22 * spec_high + 0.08 * h, 0.4, 0.95)
    ao = np.clip(1.0 - 0.45 * np.clip(-ndimage.gaussian_filter(h, 1.5), 0, 1), 0.4, 1.0)
    orm = np.stack([ao * 255, rough * 255, np.zeros_like(ao)], -1)

    # Profil réel (largeur par rangée) de l'œuf de droite
    y0, y1, xl, xr = row_spans(right)
    length_px = float(y1 - y0)
    n_rows = 76
    n_seg = 64
    t = np.linspace(0.0, 1.0, n_rows)
    k = np.clip(np.round(t * (len(xl) - 1)).astype(int), 0, len(xl) - 1)
    half = (xr[k] - xl[k]) / 2.0
    # fermeture arrondie aux deux pôles
    half = half * np.sqrt(np.clip(np.sin(np.pi * np.clip(t, 0.0, 1.0)) * 1.6, 0.0, 1.0))
    half = np.maximum(half, 0.5)
    depth = half * 0.82
    zc = (t - 0.5) * length_px

    phi = np.linspace(0.0, np.pi, n_seg // 2 + 1)  # demi-tour supérieur (face) puis inférieur (revers)
    pos, uvs = [], []
    hs = ndimage.gaussian_filter(h, 1.0)

    def sample_h(u, v):
        return ndimage.map_coordinates(hs, [[v * (hs.shape[0] - 1)], [u * (hs.shape[1] - 1)]], order=1)[0]

    grids = []
    gutter = 0.004
    for side in (0, 1):  # 0 = dessus (face photographiée), 1 = dessous (revers)
        idx_grid = np.zeros((n_rows, len(phi)), np.int64)
        for j in range(n_rows):
            for i, p in enumerate(phi):
                ang = p if side == 0 else -p
                s = (1.0 - np.cos(p)) / 2.0  # 0 à gauche (x-), 1 à droite (x+)
                u = gutter + s * (0.5 - 2 * gutter) if side == 0 else 0.5 + gutter + s * (0.5 - 2 * gutter)
                v = t[j]
                disp = 1.0 + 0.035 * sample_h(u, v) * (np.sin(np.pi * t[j]) ** 0.5) * np.sin(p)
                x = -np.cos(p) * half[j] * disp
                y = np.sin(ang) * depth[j] * disp
                idx_grid[j, i] = len(pos)
                pos.append((x, y, zc[j]))
                uvs.append((u, v))
        grids.append(idx_grid)
    tris = []
    for side, grid in enumerate(grids):
        for j in range(n_rows - 1):
            for i in range(len(phi) - 1):
                a, b, c, d = grid[j, i], grid[j, i + 1], grid[j + 1, i], grid[j + 1, i + 1]
                if side == 0:
                    tris += [(a, c, b), (b, c, d)]
                else:
                    tris += [(a, b, c), (b, d, c)]
    pos = np.array(pos) / length_px
    pos[:, 1] -= pos[:, 1].min() - 0.0  # repose sur y=0
    pos[:, 1] -= (pos[:, 1].max()) / 2.0
    uvs = np.array(uvs)
    idx = np.array(tris, np.int64).reshape(-1)
    normals = vertex_normals(pos, idx)
    # Fusion des normales sur les coutures latérales (pas de liseré d'ombrage)
    key = np.round(pos * 1e5).astype(np.int64)
    _, inv = np.unique(key, axis=0, return_inverse=True)
    inv = inv.reshape(-1)
    acc = np.zeros((inv.max() + 1, 3))
    np.add.at(acc, inv, normals)
    acc /= np.maximum(np.linalg.norm(acc, axis=1, keepdims=True), 1e-9)
    normals = acc[inv]

    builder = GlbBuilder()
    t_col = builder.add_texture(webp_bytes(atlas.astype(np.uint8), 82))
    t_nrm = builder.add_texture(webp_bytes(normal, 86))
    t_orm = builder.add_texture(webp_bytes(np.clip(orm, 0, 255), 80))
    builder.materials.append({
        'name': 'chorion',
        'pbrMetallicRoughness': {
            'baseColorTexture': {'index': t_col},
            'metallicFactor': 0.0,
            'roughnessFactor': 1.0,
            'metallicRoughnessTexture': {'index': t_orm},
        },
        'normalTexture': {'index': t_nrm, 'scale': 1.0},
        'occlusionTexture': {'index': t_orm, 'strength': 1.0},
        'alphaMode': 'OPAQUE',
        'doubleSided': False,
        'extensions': {
            'KHR_materials_sheen': {'sheenColorFactor': [0.35, 0.22, 0.12], 'sheenRoughnessFactor': 0.85},
            'KHR_materials_ior': {'ior': 1.5},
        },
    })
    prim = Primitive(pos, normals, uvs, idx, 0)
    out = MODELS_DIR / 'phyllium-oeuf.glb'
    size = builder.write(out, 'phyllium-oeuf', [prim], {
        'source': 'media/photos/phyllium-oeuf.webp',
        'convention': '+Y face photographiee, opercule vers -Z',
    })
    atlas_rgba = np.dstack([atlas.astype(np.uint8), np.full(atlas.shape[:2], 255, np.uint8)])
    write_qa_board('phyllium-oeuf', 'Œuf (Pulchriphyllium giganteum, espèce voisine)', atlas_rgba, None, normal, h, orm)
    return {'key': 'phyllium-oeuf', 'bytes': size, 'vertices': int(len(pos)), 'triangles': int(len(idx) // 3), 'texture': f'{atlas.shape[1]}x{atlas.shape[0]}', 'profileRatio': float(np.ptp(pos[:, 1]))}


# ---------------------------------------------------------------------------
# Planches QA
# ---------------------------------------------------------------------------


def write_qa_board(key: str, title: str, albedo, ventral, normal, h, orm) -> None:
    QA_DIR.mkdir(parents=True, exist_ok=True)
    tiles = []

    def on_dark(rgba):
        img = Image.fromarray(rgba, 'RGBA')
        bg = Image.new('RGBA', img.size, (34, 38, 30, 255))
        bg.alpha_composite(img)
        return bg.convert('RGB')

    tiles.append(('Albédo dorsal (détouré)', on_dark(albedo)))
    if ventral is not None:
        tiles.append(('Albédo ventral', on_dark(ventral)))
    tiles.append(('normalMap', Image.fromarray(normal, 'RGB')))
    tiles.append(('Hauteur / displacement', Image.fromarray(((h * 0.5 + 0.5) * 255).astype(np.uint8), 'L').convert('RGB')))
    tiles.append(('Rugosité (G)', Image.fromarray(orm[..., 1].astype(np.uint8), 'L').convert('RGB')))
    th = 360
    scaled = [(t, im.resize((max(1, round(im.width * th / im.height)), th), Image.Resampling.LANCZOS)) for t, im in tiles]
    W = sum(im.width for _, im in scaled) + 16 * (len(scaled) + 1)
    board = Image.new('RGB', (W, th + 70), (250, 247, 240))
    draw = ImageDraw.Draw(board)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    except OSError:
        font = ImageFont.load_default()
    draw.text((16, 8), title, fill=(30, 60, 30), font=font)
    x = 16
    for t, im in scaled:
        board.paste(im, (x, 50))
        draw.text((x, 32), t, fill=(60, 60, 50), font=font)
        x += im.width + 16
    board.save(QA_DIR / f'{key}-cartes-pbr.webp', format='WEBP', quality=82)


def main() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    specs = [
        LeafSpec('phyllium-femelle', 'phyllium-sprite-femelle.webp', 'Femelle adulte (Phyllium philippinicum)', 5, 0.016, 0.010, 0.0045, 0.030, 0.022),
        LeafSpec('phyllium-male', 'phyllium-sprite-male.webp', 'Mâle adulte (Phyllium philippinicum)', 4, 0.012, 0.008, 0.0035, 0.020, 0.018),
        LeafSpec('phyllium-jeune', 'phyllium-sprite-jeune.webp', 'Jeune (nymphe, Phyllium monteithi, espèce voisine)', 5, 0.014, 0.009, 0.004, 0.028, 0.020),
    ]
    report = [build_leaf_insect(s) for s in specs]
    report.append(build_egg())
    total = 0
    for r in report:
        total += r['bytes']
        print(
            f"Modèle {r['key']}.glb : {r['bytes'] / 1024:.1f} Ko · {r['vertices']} sommets · "
            f"{r['triangles']} triangles · textures {r['texture']} · épaisseur/longueur {r['profileRatio']:.3f}"
        )
    print(f'Modèles 3D terminés : {len(report)} fichiers .glb, total {total / 1024:.1f} Ko -> {MODELS_DIR.relative_to(ROOT)}')
    print(f'Planches QA PBR -> {QA_DIR.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
