import { defineGame } from '@/core/content/define';
import { MISSION_4 } from '../missions/m4';

export const GAME_6 = defineGame({
  id: 'g6-cycle-vie',
  number: 6,
  title: 'Cycle de vie dans l’ordre',
  mediaId: 'phyllium-mue',
  introAudioId: 'g6-intro',
  completionAudioId: 'g6-done',
  shortGoal: {
    1: 'Remets les 3 photos de la vie du phasme dans le bon ordre.',
    2: 'Ordonne 4 étapes de l’œuf au grand phasme.',
    3: 'Replace les 5 étapes complètes incluant l’éclosion et la mue.',
    4: 'Ordonne les 5 stades puis réponds au défi sur l’exosquelette.',
  },
  intro: {
    1: 'De l’œuf tout brun au grand phasme, remets les images du début à la fin !',
    2: 'Les étapes sont mélangées ! Replace chaque photo au bon numéro.',
    3: 'Retrouve l’ordre exact de la croissance sans chrysalide du phasme feuille.',
    4: 'Reconstitue le développement hémimétabole de l’œuf à l’imago puis valide le mécanisme de la mue.',
  },
  completionMessage: {
    1: 'Bravo ! Du petit œuf au grand phasme feuille, tout est dans l’ordre !',
    2: 'Super ! Tu te souviens parfaitement comment le phasme grandit.',
    3: 'Parfait ! L’ordre chronologique et l’étape de la mue sont bien maîtrisés.',
    4: 'Sans faute ! Le développement par mues successives n’a plus de secret pour toi.',
  },
  engine: 'life-cycle',
  config:
    MISSION_4.engine === 'life-cycle'
      ? MISSION_4.config
      : {
          stages: [],
          moltNote: '',
          level4Question: { prompt: '', choices: [] },
          perLevel: {
            1: { stageIds: [], askMoltQuestion: false },
            2: { stageIds: [], askMoltQuestion: false },
            3: { stageIds: [], askMoltQuestion: false },
            4: { stageIds: [], askMoltQuestion: false },
          },
        },
});
