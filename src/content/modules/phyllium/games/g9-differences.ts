import { defineGame } from '@/core/content/define';
import { MISSION_7 } from '../missions/m7';

const BASE_TRAITS = MISSION_7.engine === 'compare' ? MISSION_7.config.traits : [];
const BASE_CHALLENGES = MISSION_7.engine === 'compare' ? MISSION_7.config.challenges : [];

export const GAME_9 = defineGame({
  id: 'g9-differences',
  number: 9,
  title: 'Les différences',
  mediaId: 'phyllium-male',
  introAudioId: 'g9-intro',
  completionAudioId: 'g9-done',
  shortGoal: {
    1: 'Trouve si c’est le mâle ou la femelle sur les photos !',
    2: 'Compare vite les antennes, les ailes et la silhouette du mâle et de la femelle.',
    3: 'Relève des défis mélangés entre mâle et femelle chez Phyllium philippinicum.',
    4: 'Distingue dimorphisme sexuel de Phyllium philippinicum et variabilité entre espèces.',
  },
  intro: {
    1: 'Regarde bien nos deux photos ! Saura-tu reconnaître la femelle et le mâle ?',
    2: 'Dans ce jeu rapide de comparaison, l’ordre des questions change à chaque nouvelle partie.',
    3: 'Compare chaque critère morphologique chez Phyllium philippinicum sans chronomètre !',
    4: 'Observe les spécimens photographiés et identifie précisément mâle et femelle (caractères propres à cette espèce).',
  },
  completionMessage: {
    1: 'Bravo ! Tu sais très bien faire la différence entre les deux !',
    2: 'Super coup d’œil ! Relance un nouveau tirage pour mélanger encore les questions.',
    3: 'Parfait ! Tu reconnais silhouette, antennes, taille et ailes chez Phyllium philippinicum.',
    4: 'Excellent ! Tu sais décrire ce dimorphisme sexuel tout en sachant qu’il varie selon les espèces.',
  },
  engine: 'compare',
  config: {
    femaleLabel: 'Femelle adulte (Phyllium philippinicum)',
    femaleMediaId: 'phyllium-anatomie-dorsale',
    maleLabel: 'Mâle adulte (Phyllium philippinicum)',
    maleMediaId: 'phyllium-male',
    shuffleChallenges: true,
    exploreInstructionAudioId: 'm7-explore-instruction',
    exploreInstruction: {
      1: 'Compare les deux photos !',
      2: 'Observe la femelle et le mâle.',
      3: 'Compare la morphologie des deux sexes.',
      4: 'Compare le dimorphisme sexuel.',
    },
    speciesVariationAudioId: 'm7-variation',
    speciesVariationNote:
      MISSION_7.engine === 'compare'
        ? MISSION_7.config.speciesVariationNote
        : {
            1: 'D’autres espèces peuvent être différentes.',
            2: 'Ces caractères décrivent Phyllium philippinicum et varient selon les espèces.',
            3: 'Ces critères varient d’une espèce de phasme à l’autre.',
            4: 'Le dimorphisme varie fortement selon les espèces de Phasmatodea.',
          },
    traits: BASE_TRAITS,
    challenges: [
      ...BASE_CHALLENGES,
      {
        id: 'q-observation-ailes-dos',
        traitId: 'ailes',
        promptAudioId: 'g9-q-profil',
        prompt: {
          1: 'Qui a un grand ventre tout arrondi qui dépasse sur les côtés, comme une feuille large ?',
          2: 'Regarde le dos des deux phasmes : chez qui voit-on de grandes feuilles très arrondies et courtes ?',
          3: 'Chez Phyllium philippinicum, quel individu possède des élytres foliaires très larges mais ne décolle jamais ?',
          4: 'Chez P. philippinicum, qui combine élytres protecteurs courts (tegmina) et abdomen élargi sans ailes de vol ?',
        },
        hint: {
          1: 'Regarde à gauche : son ventre tout rond ressemble à une grande feuille large.',
          2: 'Compare la largeur de l’abdomen entre les deux photographies.',
          3: 'La femelle est beaucoup plus large et dépourvue d’ailes postérieures de vol.',
          4: 'Relie l’absence d’ailes postérieures fonctionnelles à la silhouette massive de la femelle.',
        },
        choices: [
          {
            id: 'femelle',
            label: 'La femelle',
            isCorrect: true,
            feedback: {
              1: 'Exact ! C’est la femelle toute ronde comme une grande feuille !',
              2: 'Bravo ! Son large abdomen et ses élytres imitent une feuille large, mais elle ne vole pas.',
              3: 'Tout juste ! Ses larges élytres nervurés assurent le camouflage, pas le vol.',
              4: 'Exactement : chez la femelle, les élytres foliaires recouvrent l’abdomen sans ailes membraneuses fonctionnelles.',
            },
          },
          {
            id: 'male',
            label: 'Le mâle',
            isCorrect: false,
            feedback: {
              1: 'Regarde encore : le mâle est tout fin et allongé !',
              2: 'Non : le mâle a un corps étroit et de longues ailes repliées pour voler.',
              3: 'Le mâle possède bien de longues ailes postérieures capables de vol.',
              4: 'Le mâle présente un abdomen étroit et des ailes postérieures bien développées.',
            },
          },
        ],
      },
    ],
    perLevel: {
      1: {
        traitIds: ['silhouette', 'antennes'],
        challengeIds: ['q-silhouette', 'q-antennes', 'q-observation-ailes-dos'],
      },
      2: {
        traitIds: ['silhouette', 'antennes', 'ailes'],
        challengeIds: ['q-silhouette', 'q-antennes', 'q-ailes', 'q-taille'],
      },
      3: {
        traitIds: ['silhouette', 'taille', 'antennes', 'ailes'],
        challengeIds: [
          'q-silhouette',
          'q-antennes',
          'q-ailes',
          'q-taille',
          'q-portrait-male',
        ],
      },
      4: {
        traitIds: ['silhouette', 'taille', 'antennes', 'ailes'],
        challengeIds: [
          'q-silhouette',
          'q-antennes',
          'q-ailes',
          'q-taille',
          'q-portrait-male',
          'q-observation-ailes-dos',
          'q-variabilite-especes',
        ],
      },
    },
  },
});
