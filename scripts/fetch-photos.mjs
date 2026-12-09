import { mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(rootDir, 'public/media/photos');
const USER_AGENT =
  'MissionPhylliumEdu/1.0 (https://mission-phyllium.vercel.app; educational PWA)';
const ONLY_MISSING = process.argv.includes('--only-missing');

export const PHOTO_SOURCES = [
  {
    id: 'phyllium-reference',
    outFile: 'phyllium-femelle.webp',
    commonsTitle: 'File:Phyllium Philippinicum.jpg',
    scientificName: 'Phyllium philippinicum',
    fit: 'contain',
    bg: '#080808',
  },
  {
    id: 'phyllium-male',
    outFile: 'phyllium-male.webp',
    commonsTitle: 'File:Phyllium philippinicum male.jpg',
    scientificName: 'Phyllium philippinicum',
    fit: 'contain',
    bg: '#3B4A34',
  },
  {
    id: 'phyllium-oeuf',
    outFile: 'phyllium-oeuf.webp',
    commonsTitle: 'File:Pulchriphyllium giganteum - eggs.jpg',
    scientificName: 'Pulchriphyllium giganteum',
    fit: 'contain',
    bg: '#FFFFFF',
  },
  {
    id: 'phyllium-eclosion',
    outFile: 'phyllium-eclosion.webp',
    commonsTitle: 'File:Leaf insect newly hatched nymph (Phyllium bioculatum) (34716432593).jpg',
    scientificName: 'Phyllium bioculatum',
    fit: 'cover',
    position: 'centre',
  },
  {
    id: 'phyllium-jeune',
    outFile: 'phyllium-jeune.webp',
    commonsTitle: 'File:Phyllium pulchrifolium female nymph.jpg',
    scientificName: 'Pulchriphyllium pulchrifolium',
    fit: 'contain',
    bg: '#F2F0EC',
  },
  {
    id: 'phyllium-mue',
    outFile: 'phyllium-mue.webp',
    commonsTitle: 'File:Pulchriphyllium giganteum - female larva at exuvia.jpg',
    scientificName: 'Pulchriphyllium giganteum',
    fit: 'contain',
    bg: '#665D56',
  },
  {
    id: 'rameau-ronce',
    outFile: 'rameau-ronce.webp',
    commonsTitle: 'File:Rubus fruticosus 1.jpg',
    scientificName: 'Rubus fruticosus',
    fit: 'cover',
  },
  {
    id: 'rameau-chene',
    outFile: 'rameau-chene.webp',
    commonsTitle: 'File:Fagales - Quercus robur - 4.jpg',
    scientificName: 'Quercus robur',
    fit: 'cover',
  },
  {
    id: 'rameau-botanique',
    outFile: 'rameau-botanique.webp',
    commonsTitle: 'File:20130530Hain Rotbuche.jpg',
    scientificName: 'Carpinus betulus & Fagus sylvatica',
    fit: 'cover',
  },
  {
    id: 'animal-papillon',
    outFile: 'animal-papillon.webp',
    commonsTitle: 'File:Papilio machaon - Swallowtail 1.jpg',
    scientificName: 'Papilio machaon',
    fit: 'cover',
  },
  {
    id: 'animal-fourmi',
    outFile: 'animal-fourmi.webp',
    commonsTitle: 'File:A Formica rufa sideview.jpg',
    scientificName: 'Formica rufa',
    fit: 'cover',
    position: 'centre',
  },
  {
    id: 'animal-coccinelle',
    outFile: 'animal-coccinelle.webp',
    commonsTitle: 'File:20210409 Coccinella septempunctata 01.jpg',
    scientificName: 'Coccinella septempunctata',
    fit: 'cover',
  },
  {
    id: 'animal-araignee',
    outFile: 'animal-araignee.webp',
    commonsTitle: 'File:Araneus diadematus, Livorno 1.JPG',
    scientificName: 'Araneus diadematus',
    fit: 'cover',
  },
  {
    id: 'animal-escargot',
    outFile: 'animal-escargot.webp',
    commonsTitle: 'File:Cornu aspersum (Helix aspersa).jpg',
    scientificName: 'Cornu aspersum',
    fit: 'cover',
  },
  {
    id: 'animal-mille-pattes',
    outFile: 'animal-mille-pattes.webp',
    commonsTitle: 'File:Schwarze Schnurfüßer Tachypodoiulus niger.jpg',
    scientificName: 'Tachypodoiulus niger',
    fit: 'cover',
  },
  {
    id: 'plante-goyavier',
    outFile: 'plante-goyavier.webp',
    commonsTitle: 'File:Psidium guajava leaves LR.jpg',
    scientificName: 'Psidium guajava',
    fit: 'cover',
  },
  {
    id: 'plante-framboisier',
    outFile: 'plante-framboisier.webp',
    commonsTitle: 'File:2018-06-18 (102) Rubus idaeus (raspberry) at Bichlhäusl in Frankenfels, Austria.jpg',
    scientificName: 'Rubus idaeus',
    fit: 'cover',
  },
  {
    id: 'aliment-galets',
    outFile: 'aliment-galets.webp',
    commonsTitle: 'File:Riverbed Stones at Cottonwood Campgrounds near Pincher Creek Alberta.jpg',
    scientificName: 'Galets de rivière (minéraux)',
    fit: 'cover',
  },
  {
    id: 'aliment-champignon',
    outFile: 'aliment-champignon.webp',
    commonsTitle: 'File:Boletus edulis steinpilz.jpg',
    scientificName: 'Boletus edulis',
    fit: 'cover',
  },
  {
    id: 'aliment-pin',
    outFile: 'aliment-pin.webp',
    commonsTitle: 'File:Pinus sylvestris 2020 G1.jpg',
    scientificName: 'Pinus sylvestris',
    fit: 'cover',
  },
  {
    id: 'aliment-pain',
    outFile: 'aliment-pain.webp',
    commonsTitle: 'File:Sliced loaf of sourdough bread.jpg',
    scientificName: 'Pain tranché (aliment humain)',
    fit: 'cover',
  },
  {
    id: 'milieu-feuillage-vert',
    outFile: 'milieu-feuillage-vert.webp',
    commonsTitle: 'File:Dense Forest Undergrowth.jpg',
    scientificName: 'Sous-bois feuillu dense',
    fit: 'cover',
  },
  {
    id: 'milieu-sable',
    outFile: 'milieu-sable.webp',
    commonsTitle: 'File:Sand ripples, Dakhla Oasis, Egypt.jpg',
    scientificName: 'Sable dunaire',
    fit: 'cover',
  },
  {
    id: 'milieu-neige',
    outFile: 'milieu-neige.webp',
    commonsTitle: 'File:Dülmen, Hausdülmen, Felder am Mühlenweg -- 2026 -- 0229.jpg',
    scientificName: 'Sol enneigé',
    fit: 'cover',
  },
  {
    id: 'milieu-rocher',
    outFile: 'milieu-rocher.webp',
    commonsTitle: 'File:Surface of a granite boulder, Rosemarkie - geograph.org.uk - 7391932.jpg',
    scientificName: 'Roche granitique nue',
    fit: 'cover',
  },
  {
    id: 'milieu-ecorce',
    outFile: 'milieu-ecorce.webp',
    commonsTitle: 'File:Yosemite National Park (CA, USA), Mariposa Grove of Giant Sequoias -- 2022 -- 2760.jpg',
    scientificName: 'Sequoiadendron giganteum (écorce)',
    fit: 'cover',
  },
  {
    id: 'milieu-prairie',
    outFile: 'milieu-prairie.webp',
    commonsTitle: 'File:Wildflower Meadow, Silverlink Biodiversity Park, Shiremoor - geograph.org.uk - 6541915.jpg',
    scientificName: 'Prairie fleurie sauvage',
    fit: 'cover',
  },
  {
    id: 'milieu-foret-temperee',
    outFile: 'milieu-foret-temperee.webp',
    commonsTitle: 'File:Sentiero fra i cerri.jpg',
    scientificName: 'Forêt tempérée (Quercus cerris)',
    fit: 'cover',
  },
  {
    id: 'animal-abeille',
    outFile: 'animal-abeille.webp',
    commonsTitle: 'File:Apis mellifera 2 Luc Viatour.JPG',
    scientificName: 'Apis mellifera',
    fit: 'cover',
  },
  {
    id: 'animal-libellule',
    outFile: 'animal-libellule.webp',
    commonsTitle: 'File:Common darter dragonfly (sympetrum striolatum) mature female red abdomen.jpg',
    scientificName: 'Sympetrum striolatum',
    fit: 'cover',
  },
  {
    id: 'animal-cloporte',
    outFile: 'animal-cloporte.webp',
    commonsTitle: 'File:Woodlouse 2007-1.jpg',
    scientificName: 'Armadillidium vulgare',
    fit: 'cover',
  },
  {
    id: 'animal-lombric',
    outFile: 'animal-lombric.webp',
    commonsTitle: 'File:Lumbricus terrestris (26559560801).jpg',
    scientificName: 'Lumbricus terrestris',
    fit: 'cover',
  },
  {
    id: 'scene-ronce',
    outFile: 'scene-ronce.webp',
    commonsTitle: 'File:Rubus fruticosus flower branch.jpg',
    scientificName: 'Rubus fruticosus',
    fit: 'cover',
    width: 1280,
    height: 720,
    cropTopFrac: 0.31,
  },
  {
    id: 'scene-chene',
    outFile: 'scene-chene.webp',
    commonsTitle: 'File:Schiermonnikoog - Zomereik (Quercus robur) v2.jpg',
    scientificName: 'Quercus robur',
    fit: 'cover',
    width: 1280,
    height: 720,
  },
  {
    id: 'scene-canopee',
    outFile: 'scene-canopee.webp',
    commonsTitle: 'File:Psidium guajava leaves LR.jpg',
    scientificName: 'Psidium guajava',
    fit: 'cover',
    width: 1280,
    height: 720,
  },
  {
    id: 'scene-lisiere',
    outFile: 'scene-lisiere.webp',
    commonsTitle:
      'File:Omalanthus populifolius foliage Border Track Lamington National Park Queensland P1310181.jpg',
    scientificName: 'Omalanthus populifolius',
    fit: 'cover',
    width: 1280,
    height: 720,
  },
];

function stripHtml(text) {
  return (text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function fetchImageInfoBatch(titles) {
  const params = new URLSearchParams({
    action: 'query',
    titles: titles.join('|'),
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|size|mime',
    iiurlwidth: '1200',
    format: 'json',
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Wikimedia API HTTP ${res.status}`);
  }
  const json = await res.json();
  const byTitle = new Map();
  for (const page of Object.values(json.query?.pages || {})) {
    const info = page.imageinfo?.[0];
    if (info) byTitle.set(page.title, info);
  }
  return byTitle;
}

async function fileAlreadyExists(filePath) {
  try {
    const st = await stat(filePath);
    return st.size > 5000;
  } catch {
    return false;
  }
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const specsToFetch = [];
  for (const spec of PHOTO_SOURCES) {
    const outPath = resolve(outDir, spec.outFile);
    if (ONLY_MISSING && (await fileAlreadyExists(outPath))) {
      continue;
    }
    specsToFetch.push(spec);
  }

  const infoMap = new Map();
  for (let i = 0; i < specsToFetch.length; i += 8) {
    const batch = specsToFetch.slice(i, i + 8).map((s) => s.commonsTitle);
    const map = await fetchImageInfoBatch(batch);
    for (const [k, v] of map.entries()) infoMap.set(k, v);
  }

  let totalBytes = 0;
  let downloaded = 0;
  for (const spec of PHOTO_SOURCES) {
    const outPath = resolve(outDir, spec.outFile);
    if (ONLY_MISSING && (await fileAlreadyExists(outPath))) {
      const st = await stat(outPath);
      totalBytes += st.size;
      console.log(`${spec.outFile} (${(st.size / 1024).toFixed(1)} Ko) | déjà présente (conservée)`);
      continue;
    }

    const info = infoMap.get(spec.commonsTitle);
    if (!info) {
      throw new Error(`Entrée Wikimedia introuvable : ${spec.commonsTitle}`);
    }
    const lic = info.extmetadata?.LicenseShortName?.value || '';
    const author = stripHtml(info.extmetadata?.Artist?.value);
    if (/\b(NC|ND)\b/i.test(lic) || !/(CC|Public domain|PD)/i.test(lic)) {
      throw new Error(`Licence non libre rejetée pour ${spec.commonsTitle} : ${lic}`);
    }

    const downloadUrl = info.thumburl || info.url;
    const imgRes = await fetch(downloadUrl, { headers: { 'User-Agent': USER_AGENT } });
    if (!imgRes.ok) {
      throw new Error(`Échec téléchargement ${downloadUrl}: HTTP ${imgRes.status}`);
    }
    const rawBuf = Buffer.from(await imgRes.arrayBuffer());

    const targetW = spec.width || 900;
    const targetH = spec.height || 800;
    let pipeline = sharp(rawBuf).rotate();
    if (spec.cropTopFrac) {
      const meta = await pipeline.metadata();
      if (meta.width && meta.height) {
        const cropY = Math.round(meta.height * spec.cropTopFrac);
        pipeline = pipeline.extract({
          left: 0,
          top: cropY,
          width: meta.width,
          height: meta.height - cropY,
        });
      }
    }
    const resized =
      spec.fit === 'contain'
        ? pipeline.resize(targetW, targetH, {
            fit: 'contain',
            background: spec.bg || '#FAF7F0',
          })
        : pipeline.resize(targetW, targetH, {
            fit: 'cover',
            position: spec.position || 'attention',
          });

    const outBuf = await resized.webp({ quality: 80 }).toBuffer();
    await writeFile(outPath, outBuf);
    totalBytes += outBuf.length;
    downloaded += 1;

    console.log(
      `${spec.outFile} (${(outBuf.length / 1024).toFixed(1)} Ko) | ${spec.scientificName} | ${author} | ${lic} | ${info.descriptionurl}`,
    );
  }
  console.log(
    `Total ${PHOTO_SOURCES.length} photos optimisées (${downloaded} téléchargées) : ${(totalBytes / 1024).toFixed(1)} Ko`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
