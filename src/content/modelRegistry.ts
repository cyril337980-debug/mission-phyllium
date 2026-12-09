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
import type { MediaId } from './mediaRegistry';

export type ModelId = 'phyllium-femelle' | 'phyllium-male' | 'phyllium-jeune' | 'phyllium-oeuf';

export interface ModelAnchor {
  u: number;
  v: number;
}

export interface ModelEntry {
  /** Fichier dans `public/media/models/`. */
  file: string;
  /** Nom court affiché sur le sélecteur de stade/sexe. */
  label: string;
  /** Nom scientifique affiché sous le modèle. */
  scientificName: string;
  /** Photo locale utilisée en repli 2D (WebGL indisponible) et source des textures. */
  fallbackMediaId: MediaId;
  /** Ratio largeur/hauteur de la photo de repli 2D (pour positionner les repères). */
  fallbackAspect: number;
  /** Matériau foliaire légèrement translucide (phasmes) ou minéral/chorion (œuf). */
  foliage: boolean;
  /** Repères anatomiques cliquables (coordonnées dorsales normalisées). */
  anchors: Record<string, ModelAnchor>;
  /** Provenance du modèle (affichée dans l'espace Adultes). */
  credit: {
    method: string;
    photoAuthor: string;
    photoLicense: string;
    photoSource: string;
  };
}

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
      'pattes-avant': { u: 0.315, v: 0.19 },
      'pattes-milieu': { u: 0.226, v: 0.396 },
      nervure: { u: 0.426, v: 0.628 },
      taches: { u: 0.37, v: 0.67 },
      profil: { u: 0.616, v: 0.74 },
    },
    credit: {
      method: 'Modèle 3D généré automatiquement (generate:models) depuis la photographie détourée',
      photoAuthor: 'Doublebears',
      photoLicense: 'CC BY-SA 4.0',
      photoSource: 'Wikimedia Commons',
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
      tete: { u: 0.4, v: 0.18 },
      lobes: { u: 0.245, v: 0.445 },
      abdomen: { u: 0.7, v: 0.65 },
    },
    credit: {
      method: 'Modèle 3D généré automatiquement (generate:models) depuis la photographie détourée',
      photoAuthor: 'voir crédit de la photo « Jeune phasme feuille détouré »',
      photoLicense: 'voir crédits photos',
      photoSource: 'Wikimedia Commons',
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
    },
  },
};

export const MODEL_IDS = Object.keys(MODEL_REGISTRY) as ModelId[];

export function modelUrl(id: ModelId): string {
  return `./media/models/${MODEL_REGISTRY[id].file}`;
}
