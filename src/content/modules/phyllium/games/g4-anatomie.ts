import { defineGame } from '@/core/content/define';
import { MISSION_3 } from '../missions/m3';

export const GAME_4 = defineGame({
  id: 'g4-anatomie',
  number: 4,
  title: 'Anatomie à placer',
  mediaId: 'phyllium-reference',
  introAudioId: 'g4-intro',
  completionAudioId: 'g4-done',
  shortGoal: {
    1: 'Replace les 3 grandes parties du corps sur le phasme.',
    2: 'Place 5 étiquettes anatomiques sans te presser.',
    3: 'Replace les 6 parties : tête, yeux, antennes, thorax, pattes, abdomen.',
    4: 'Maîtrise les 7 zones complètes jusqu’aux ailes de l’adulte.',
  },
  intro: {
    1: 'Où vont la tête, les pattes et l’abdomen-feuille ? Replace les étiquettes avec Mimo !',
    2: 'À toi de jouer ! Place chaque étiquette au bon endroit sur le schéma du phasme feuille.',
    3: 'Entraîne-toi à replacer les parties du corps avec des étiquettes mélangées à chaque partie.',
    4: 'Reconstitue intégralement l’anatomie externe de Phyllium philippinicum au glisser-déposer ou au clic.',
  },
  completionMessage: {
    1: 'Bravo ! Tu connais bien la tête, les pattes et le dos du phasme !',
    2: 'Super ! Toutes les étiquettes sont à leur vraie place.',
    3: 'Bien joué ! Les 6 pattes partent toujours du thorax, jamais de l’abdomen.',
    4: 'Anatomie validée sans faute ! Essaie un nouveau tirage pour confirmer tes repères.',
  },
  engine: 'anatomy',
  config:
    MISSION_3.engine === 'anatomy'
      ? MISSION_3.config
      : {
          parts: [],
          perLevel: {
            1: { partIds: [] },
            2: { partIds: [] },
            3: { partIds: [] },
            4: { partIds: [] },
          },
        },
});
