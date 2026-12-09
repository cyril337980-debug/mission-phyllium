import { defineGame } from '@/core/content/define';

export const GAME_3 = defineGame({
  id: 'g3-puzzle',
  number: 3,
  title: 'Puzzle du phasme feuille',
  mediaId: 'phyllium-reference',
  introAudioId: 'g3-intro',
  completionAudioId: 'g3-done',
  shortGoal: {
    1: 'Reconstruis une belle photo de phasme en 4 grandes pièces.',
    2: 'Assemble 6 pièces pour reformer la photo du phasme.',
    3: 'Relève le puzzle à 9 pièces avec modèle activable.',
    4: 'Reconstitue le spécimen en 12 pièces sans modèle par défaut.',
  },
  intro: {
    1: 'Les morceaux de l’image sont mélangés ! Remets-les ensemble pour revoir le phasme feuille.',
    2: 'Choisis ta photo préférée (femelle, mâle ou jeune phasme) puis remets ses 6 morceaux en place !',
    3: 'Observe bien les pattes, les feuilles et les nervures pour assembler ce puzzle à 9 pièces.',
    4: 'Reconstitue à la souris, au doigt ou au clavier la photographie du phasme en 12 pièces.',
  },
  completionMessage: {
    1: 'Bravo ! Le phasme feuille est tout entier sur ta belle photo !',
    2: 'Super assemblage ! Tu peux maintenant essayer une autre photo de phasme.',
    3: 'Parfait ! Tu reconnais très bien chaque détail anatomique du phasme.',
    4: 'Bravo ! Essaie les autres stades (femelle, mâle, juvénile) pour comparer leurs morphologies.',
  },
  engine: 'puzzle',
  config: {
    instructionAudioId: 'g3-puzzle-instruction',
    instruction: {
      1: 'Glisse chaque morceau dans la bonne case, ou touche d’abord un morceau puis sa case.',
      2: 'Assemble les 6 pièces sur le modèle, puis change de photo si tu veux rejouer.',
      3: 'Observe nervures et pattes pour placer les 9 pièces (affiche le modèle si besoin).',
      4: 'Reconstitue les 12 pièces du cliché naturaliste en observant l’orientation des pattes et folioles.',
    },
    subjects: [
      {
        id: 'femelle',
        title: 'Femelle adulte',
        mediaId: 'phyllium-reference',
        fact: {
          1: 'C’est la femelle de Phyllium philippinicum, bien cachée sur des feuilles !',
          2: 'On voit ses 6 pattes vertes avec des lobes et son dos tout plat en feuille.',
          3: 'Observe ses antennes très courtes et ses élytres nervurés : elle reste sur les branches sans voler.',
          4: 'Femelle adulte de Phyllium philippinicum : abdomen foliacé large et pattes à lobes fémoraux marqués.',
        },
      },
      {
        id: 'male',
        title: 'Mâle adulte',
        mediaId: 'phyllium-male',
        fact: {
          1: 'Voici le mâle tout fin accroché au rameau de ronce !',
          2: 'Regarde ses deux très longues antennes et ses ailes le long du dos.',
          3: 'Chez Phyllium philippinicum, le mâle est plus mince que la femelle et peut voleter.',
          4: 'Mâle adulte de Phyllium philippinicum : corps élancé, longues antennes filiformes et ailes postérieures développées.',
        },
      },
      {
        id: 'jeune',
        title: 'Jeune phasme (stade L1)',
        mediaId: 'phyllium-eclosion',
        fact: {
          1: 'Voici un tout jeune phasme feuille qui vient juste de sortir de son œuf !',
          2: 'Tout rouge-orangé à la naissance, le jeune phasme deviendra vert après avoir mangé des feuilles.',
          3: 'En grandissant par mues successives, sa silhouette s’élargira comme une vraie feuille.',
          4: 'Jeune nymphe L1 (Phyllium bioculatum) juste après l’éclosion : la coloration verte apparaît dès les premiers repas.',
        },
      },
    ],
    perLevel: {
      1: { cols: 2, rows: 2, showGhostGuide: true },
      2: { cols: 3, rows: 2, showGhostGuide: true },
      3: { cols: 3, rows: 3, showGhostGuide: false },
      4: { cols: 4, rows: 3, showGhostGuide: false },
    },
  },
});
