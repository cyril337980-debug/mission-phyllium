import { defineMission } from '@/core/content/define';

export const MISSION_1 = defineMission({
  id: 'm1-camouflage',
  number: 1,
  title: 'Qui se cache dans les feuilles ?',
  mediaId: 'phyllium-reference',
  introAudioId: 'm1-intro',
  conclusionAudioId: 'm1-conclusion',
  discoveries: ['disc-camouflage-feuille'],
  shortGoal: {
    1: 'Retrouve les phasmes feuilles cachés sur les branches.',
    2: 'Observe comment le phasme ressemble à une feuille et repère-le.',
    3: 'Découvre comment Phyllium philippinicum se camoufle dans les végétaux.',
    4: 'Analyse les indices de forme, de couleur et de nervures pour repérer le spécimen.',
  },
  intro: {
    1: 'Dans le jardin, le phasme feuille porte le même costume vert que les feuilles ! Touche ceux que tu vois.',
    2: 'Le phasme feuille se pose sur les branches et reste immobile. Regarde ses six pattes et ses nervures pour le trouver !',
    3: 'Le phasme feuille (Phyllium philippinicum) imite la forme, la couleur et même les nervures des feuilles. Explore chaque scène pour repérer les spécimens cachés.',
    4: 'Chez les Phylliidae, le camouflage repose sur l’homotypie : corps aplati, fausses nervures et lobes sur les pattes. Repère chaque individu dans des feuillages variés.',
  },
  conclusion: {
    1: 'Bravo ! Tu as de très bons yeux de naturaliste !',
    2: 'Super ! Même quand il ressemble beaucoup aux feuilles, on reconnaît le phasme grâce à son corps d’insecte.',
    3: 'Bien joué ! En restant immobile le jour dans les feuilles, le phasme passe inaperçu aux yeux des oiseaux et autres prédateurs.',
    4: 'Mission accomplie ! Tu sais désormais distinguer les contours et les pattes d’un Phyllium dissimulé dans la végétation.',
  },
  engine: 'hidden-object',
  config: {
    scenes: [
      {
        id: 'scene-ronces',
        title: 'Sur les feuilles de ronce',
        backdrop: 'bramble',
        spots: [
          { id: 'r1', xPct: 19, yPct: 58, rotateDeg: -16, variant: 'female', hintLabel: 'À gauche sur la grande feuille sombre sous la fleur rose' },
          { id: 'r2', xPct: 68, yPct: 30, rotateDeg: 34, variant: 'female', hintLabel: 'En haut à droite sur le limbe dentelé près de la tige' },
          { id: 'r3', xPct: 79, yPct: 75, rotateDeg: -24, variant: 'nymph', hintLabel: 'En bas à droite sur les jeunes folioles claires' },
          { id: 'r4', xPct: 41, yPct: 65, rotateDeg: -12, variant: 'female', hintLabel: 'En bas au milieu, près des nervures gaufrées' },
          { id: 'r5', xPct: 86, yPct: 37, rotateDeg: 22, variant: 'nymph', hintLabel: 'Tout à droite sur la feuille de ronce lumineuse' },
          { id: 'r6', xPct: 50, yPct: 24, rotateDeg: 52, variant: 'male', hintLabel: 'En haut le long de la tige épineuse verte' },
        ],
      },
      {
        id: 'scene-chene',
        title: 'Dans les feuilles de chêne',
        backdrop: 'oak',
        spots: [
          { id: 'c1', xPct: 26, yPct: 42, rotateDeg: -20, variant: 'female', hintLabel: 'À gauche sur la feuille lobée de chêne' },
          { id: 'c2', xPct: 58, yPct: 35, rotateDeg: -10, variant: 'nymph', hintLabel: 'Au milieu-haut sur la feuille dressée nervurée' },
          { id: 'c3', xPct: 85, yPct: 63, rotateDeg: -8, variant: 'female', hintLabel: 'À droite sur les grandes feuilles vert clair' },
          { id: 'c4', xPct: 39, yPct: 58, rotateDeg: 42, variant: 'male', hintLabel: 'Au centre-bas le long du rameau de chêne' },
          { id: 'c5', xPct: 62, yPct: 68, rotateDeg: 18, variant: 'female', hintLabel: 'En bas à droite dans le bouquet de chêne' },
          { id: 'c6', xPct: 19, yPct: 72, rotateDeg: 25, variant: 'nymph', hintLabel: 'En bas à gauche sur le feuillage ombragé' },
        ],
      },
      {
        id: 'scene-canopee',
        title: 'Dans les feuilles de goyavier',
        backdrop: 'canopy',
        spots: [
          { id: 'k1', xPct: 25, yPct: 55, rotateDeg: -24, variant: 'female', hintLabel: 'À gauche sur la grande feuille dressée et nervurée' },
          { id: 'k2', xPct: 54, yPct: 43, rotateDeg: -30, variant: 'female', hintLabel: 'Au centre sur le large limbe vert éclairé' },
          { id: 'k3', xPct: 76, yPct: 66, rotateDeg: 35, variant: 'nymph', hintLabel: 'À droite près du rameau de goyavier' },
          { id: 'k4', xPct: 36, yPct: 74, rotateDeg: 52, variant: 'male', hintLabel: 'En bas à gauche posé sur une feuille oblique' },
          { id: 'k5', xPct: 84, yPct: 32, rotateDeg: -18, variant: 'nymph', hintLabel: 'En haut à droite sur le jeune bouquet de feuilles' },
          { id: 'k6', xPct: 64, yPct: 24, rotateDeg: 48, variant: 'female', hintLabel: 'En haut vers les feuilles horizontales' },
        ],
      },
    ],
    perLevel: {
      1: { sceneCount: 2, insectsPerScene: 1, blendOpacity: 1 },
      2: { sceneCount: 2, insectsPerScene: 2, blendOpacity: 0.96 },
      3: { sceneCount: 3, insectsPerScene: 2, blendOpacity: 0.92 },
      4: { sceneCount: 3, insectsPerScene: 3, blendOpacity: 0.88 },
    },
  },
});
