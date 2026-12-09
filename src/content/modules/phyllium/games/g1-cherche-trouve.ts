import { defineGame } from '@/core/content/define';
import { MISSION_1 } from '../missions/m1';

export const GAME_1 = defineGame({
  id: 'g1-cherche-trouve',
  number: 1,
  title: 'Cherche et trouve',
  mediaId: 'phyllium-reference',
  introAudioId: 'g1-intro',
  completionAudioId: 'g1-done',
  shortGoal: {
    1: 'Retrouve les phasmes feuilles cachés sur les rameaux.',
    2: 'Observe bien les feuilles pour dénicher chaque phasme caché.',
    3: 'Scènes et cachettes tirées au hasard à chaque nouvelle partie.',
    4: 'Repère plusieurs spécimens camouflés dans la canopée et les sous-bois.',
  },
  intro: {
    1: 'C’est l’heure de jouer à cache-cache ! Retrouve les phasmes cachés dans les feuilles.',
    2: 'Nouveau tirage ! Les phasmes changent de cachette à chaque partie. Ouvre grand les yeux !',
    3: 'Dans ce mini-jeu rejouable, les scènes et les positions des phasmes changent à chaque essai.',
    4: 'Entraîne ton œil d’entomologiste à déceler l’homotypie foliaire sur des emplacements renouvelés.',
  },
  completionMessage: {
    1: 'Bravo ! Tu as trouvé tous les phasmes cachés dans cette partie !',
    2: 'Super coup d’œil ! Tu peux lancer un nouveau tirage quand tu veux.',
    3: 'Excellent repérage ! Chaque partie tire au sort de nouvelles cachettes.',
    4: 'Magnifique précision d’observation ! Recommence avec un nouveau tirage pour varier les scènes.',
  },
  engine: 'hidden-object',
  config:
    MISSION_1.engine === 'hidden-object'
      ? {
          scenes: [
            ...MISSION_1.config.scenes,
            {
              id: 'scene-lisiere',
              title: 'À la lisière lumineuse',
              backdrop: 'forest-edge',
              spots: [
                { id: 'l1', xPct: 26, yPct: 55, rotateDeg: 15, variant: 'female', hintLabel: 'À gauche sur la grande feuille perlée de rosée' },
                { id: 'l2', xPct: 44, yPct: 30, rotateDeg: 42, variant: 'nymph', hintLabel: 'En haut au centre sur la feuille humide inclinée' },
                { id: 'l3', xPct: 72, yPct: 27, rotateDeg: -14, variant: 'female', hintLabel: 'En haut à droite sur le large limbe vert' },
                { id: 'l4', xPct: 34, yPct: 73, rotateDeg: -20, variant: 'female', hintLabel: 'En bas à gauche sur la feuille éclairée' },
                { id: 'l5', xPct: 60, yPct: 42, rotateDeg: 32, variant: 'nymph', hintLabel: 'Au centre droit sur la feuille nervurée' },
                { id: 'l6', xPct: 75, yPct: 58, rotateDeg: -16, variant: 'male', hintLabel: 'À droite près des fines tiges rougeâtres' },
              ],
            },
          ],
          perLevel: MISSION_1.config.perLevel,
        }
      : {
          scenes: [],
          perLevel: {
            1: { sceneCount: 2, insectsPerScene: 1, blendOpacity: 1 },
            2: { sceneCount: 2, insectsPerScene: 2, blendOpacity: 0.96 },
            3: { sceneCount: 3, insectsPerScene: 2, blendOpacity: 0.92 },
            4: { sceneCount: 3, insectsPerScene: 3, blendOpacity: 0.88 },
          },
        },
});
