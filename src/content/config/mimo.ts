import type { Level, LeveledText } from '@/core/content/types';
import type { AudioId } from '@/content/audioRegistry';

/**
 * Textes bienveillants prononcés (ou lus en bulle) par Mimo le phasme feuille.
 * Chaque message reste fidèle à l'observation scientifique, sans anthropomorphisme excessif.
 */
export const MIMO_MESSAGES = {
  name: 'Mimo',
  role: 'Phasme feuille guide',

  welcome: {
    1: 'Coucou ! Je suis Mimo, un phasme feuille. Cherche mon amie cachée sur la branche verte !',
    2: 'Bonjour ! Je m’appelle Mimo. Mon corps ressemble à une vraie feuille. Peux-tu repérer le phasme camouflé sur l’image ?',
    3: 'Bienvenue dans mon herbier ! Comme une feuille de ronce, j’ai des nervures et même de petites taches brunes. Trouveras-tu le phasme caché ?',
    4: 'Bonjour jeune entomologiste ! Observe les nervures et le contour des feuilles : un Phyllium philippinicum se fond dans ce rameau.',
  } satisfies LeveledText,

  spotted: {
    1: 'Bravo ! Tu as l’œil ouvert ! C’est un vrai phasme feuille.',
    2: 'Bien vu ! Regarde ses six pattes posées sur le rameau et ses deux petites antennes.',
    3: 'Excellente observation ! En se balançant doucement comme une feuille au vent, le phasme trompe les prédateurs.',
    4: 'Magnifique repérage ! Ce mimétisme, appelé homotypie, protège ces insectes herbivores dans la canopée.',
  } satisfies LeveledText,

  hint: {
    1: 'Regarde où la feuille brille un peu : elle a six petites pattes !',
    2: 'Cherche une feuille avec deux antennes et six pattes accrochées à la tige.',
    3: 'Observe bien les nervures et cherche un corps aplati posé entre deux feuilles.',
    4: 'Repère la symétrie des six pattes thoraciques et le contour lobé de l’abdomen.',
  } satisfies LeveledText,
} as const;

export function getMimoAudioId(kind: 'accueil' | 'trouve' | 'indice', level: Level): AudioId {
  return `mimo-${kind}-${level}` as AudioId;
}
