/**
 * Registre des modèles 3D `.glb` (Visionneuse anatomique / Laboratoire d'observation 3D).
 *
 * ➜ Remplacer un modèle par le vôtre (photogrammétrie, Image-to-3D, modélisation…) :
 *   1. Déposez votre fichier `.glb` dans `public/media/models/` ;
 *   2. Indiquez son nom dans le champ `file` ci-dessous (ou gardez le même nom de fichier) ;
 *   3. Respectez la convention de repère : +Y = face dorsale (vers le haut), tête vers -Z.
 *      La taille est libre : la visionneuse centre et normalise automatiquement le modèle.
 *   Aucun code applicatif n'est à modifier. Les matériaux de votre fichier sont conservés
 *   (un `MeshStandardMaterial` est simplement enrichi en `MeshPhysicalMaterial` si `foliage: true`).
 *
 * Les repères anatomiques (`anchors`) sont exprimés en coordonnées normalisées de la vue dorsale :
 *   u = 0 (bord gauche) → 1 (bord droit), v = 0 (tête / extrémité avant) → 1 (extrémité arrière).
 *   La visionneuse projette chaque repère sur la surface réelle du modèle (lancer de rayon vertical).
 *
 * Les modèles fournis sont générés par `npm run generate:models` (scripts/generate-models.py)
 * à partir des photographies libres de `public/media/photos/` (voir crédits ci-dessous).
 */
import type { ModelAnchor, ModelEntry as BaseModelEntry } from '@/core/content/types';
import type { MediaId } from './mediaRegistry';

export type ModelId = 'phyllium-femelle' | 'phyllium-male' | 'phyllium-jeune' | 'phyllium-oeuf';

export type { ModelAnchor };
export type ModelEntry = BaseModelEntry<MediaId>;

export const MODEL_REGISTRY: Record<ModelId, ModelEntry> = {
  'phyllium-femelle': {
    file: 'phyllium-femelle.glb',
    label: 'Femelle adulte',
    scientificName: 'Phyllium philippinicum',
    fallbackMediaId: 'phyllium-sprite-femelle',
    fallbackAspect: 465 / 640,
    foliage: true,
    anchors: {
      tete: { u: 0.4, v: 0.27 },
      'pattes-avant': { u: 0.52, v: 0.17 },
      'pattes-milieu': { u: 0.226, v: 0.396 },
      nervure: { u: 0.44, v: 0.51 },
      taches: { u: 0.37, v: 0.67 },
      profil: { u: 0.616, v: 0.74 },
    },
    credit: {
      method: 'Modèle 3D généré automatiquement (generate:models) depuis la photographie détourée',
      photoAuthor: 'Doublebears',
      photoLicense: 'CC BY-SA 4.0',
      photoSource: 'Wikimedia Commons',
      photoSourceUrl:
        'https://commons.wikimedia.org/wiki/File:%E8%8F%B2%E5%BE%8B%E8%B3%93%E8%91%89%E4%97%9B%E9%9B%8C%E8%9F%B2.jpg',
    },
  },
  'phyllium-male': {
    file: 'phyllium-male.glb',
    label: 'Mâle adulte',
    scientificName: 'Phyllium philippinicum',
    fallbackMediaId: 'phyllium-sprite-male',
    fallbackAspect: 258 / 640,
    foliage: true,
    anchors: {
      antennes: { u: 0.616, v: 0.083 },
      'pattes-avant': { u: 0.42, v: 0.29 },
      ailes: { u: 0.587, v: 0.71 },
      profil: { u: 0.74, v: 0.8 },
    },
    credit: {
      method: 'Modèle 3D généré automatiquement (generate:models) depuis la photographie détourée',
      photoAuthor: 'Doublebears',
      photoLicense: 'CC BY-SA 4.0',
      photoSource: 'Wikimedia Commons',
      photoSourceUrl:
        'https://commons.wikimedia.org/wiki/File:%E8%8F%B2%E5%BE%8B%E8%B3%93%E8%91%89%E4%97%9B%E9%9B%84%E8%9F%B2.jpg',
    },
  },
  'phyllium-jeune': {
    file: 'phyllium-jeune.glb',
    label: 'Jeune (nymphe)',
    scientificName: 'Phyllium monteithi (espèce voisine)',
    fallbackMediaId: 'phyllium-sprite-jeune',
    fallbackAspect: 392 / 560,
    foliage: true,
    anchors: {
      tete: { u: 0.41, v: 0.22 },
      lobes: { u: 0.32, v: 0.43 },
      abdomen: { u: 0.7, v: 0.65 },
    },
    credit: {
      method: 'Modèle 3D généré automatiquement (generate:models) depuis la photographie détourée',
      photoAuthor: 'Doublebears',
      photoLicense: 'CC BY-SA 4.0',
      photoSource: 'Wikimedia Commons',
      photoSourceUrl:
        'https://commons.wikimedia.org/wiki/File:Phyllium_monteithi_nymph_male_female.jpg',
    },
  },
  'phyllium-oeuf': {
    file: 'phyllium-oeuf.glb',
    label: 'Œuf',
    scientificName: 'Pulchriphyllium giganteum (espèce voisine)',
    fallbackMediaId: 'phyllium-oeuf',
    fallbackAspect: 900 / 800,
    foliage: false,
    anchors: {
      opercule: { u: 0.5, v: 0.06 },
      coque: { u: 0.5, v: 0.55 },
    },
    credit: {
      method: 'Modèle 3D généré automatiquement (generate:models) depuis la photographie macro (face et revers)',
      photoAuthor: 'Drägüs',
      photoLicense: 'Domaine public',
      photoSource: 'Wikimedia Commons',
      photoSourceUrl: 'https://commons.wikimedia.org/wiki/File:Pulchriphyllium_giganteum_-_eggs.jpg',
    },
  },
};

export const MODEL_IDS = Object.keys(MODEL_REGISTRY) as ModelId[];

export function modelUrl(id: ModelId): string {
  return `./media/models/${MODEL_REGISTRY[id].file}`;
}
