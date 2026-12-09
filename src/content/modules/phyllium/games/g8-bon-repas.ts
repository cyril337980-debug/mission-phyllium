import { defineGame } from '@/core/content/define';
import { MISSION_5 } from '../missions/m5';

const BASE_ROUNDS = MISSION_5.engine === 'choice' ? MISSION_5.config.rounds : [];

export const GAME_8 = defineGame({
  id: 'g8-bon-repas',
  number: 8,
  title: 'Le bon repas',
  mediaId: 'plante-goyavier',
  introAudioId: 'g8-intro',
  completionAudioId: 'g8-done',
  shortGoal: {
    1: 'Choisis les bonnes feuilles vertes pour nourrir le phasme.',
    2: 'Distingue les végétaux adaptés des éléments non comestibles.',
    3: 'Reconnais différentes plantes nourricières (ronce, chêne, framboisier, goyavier, charme).',
    4: 'Identifie des plantes hôtes d’élevage et tropicales en rappelant que chaque espèce a son régime.',
  },
  intro: {
    1: 'Nouvelle assiette végétale ! Aide le phasme à trouver uniquement ses bonnes feuilles.',
    2: 'Trouve à chaque tour quelle plante est un bon repas d’herbivore, sans tomber dans les pièges !',
    3: 'À chaque partie, les questions changent d’ordre : identifie les plantes adaptées à certaines espèces de phasmes.',
    4: 'Rappelle-toi : tous les phasmes sont phytophages, mais chaque espèce consomme ses plantes hôtes spécifiques.',
  },
  completionMessage: {
    1: 'Miam ! Tu connais très bien le menu préféré du phasme feuille !',
    2: 'Bravo ! Le phasme est bien un insecte herbivore qui croque des feuilles adaptées.',
    3: 'Super ! Tu sais qu’en élevage ronce ou chêne fonctionnent pour certaines espèces, tandis que le régime dépend toujours de l’espèce.',
    4: 'Parfait ! Tu maîtrises le régime phytophage et la diversité des plantes hôtes chez les Phasmatodea.',
  },
  engine: 'choice',
  config: {
    ruleAudioId: 'g8-rule',
    shuffleRounds: true,
    sampleRoundCount: {
      1: 3,
      2: 4,
      3: 4,
      4: 5,
    },
    ruleReminder: {
      1: 'Le phasme mange uniquement des feuilles vertes adaptées.',
      2: 'Le phasme est herbivore (végétarien) : ronce et chêne servent souvent en élevage.',
      3: 'Attention : les phasmes sont phytophages, mais leurs plantes nourricières dépendent de chaque espèce.',
      4: 'Régime phytophage sélectif : ronce/chêne nourrissent plusieurs espèces en captivité, le goyavier correspond à des espèces tropicales.',
    },
    rounds: [
      ...BASE_ROUNDS,
      {
        id: 'round-charme-hetre',
        promptAudioId: 'g8-round-charme',
        prompt: {
          1: 'Parmi ces images, quelles feuilles bien nervurées conviennent à certains phasmes ?',
          2: 'Quel bouquet de feuilles vertes d’arbre peut aussi nourrir des phasmes en élevage ?',
          3: 'Certaines espèces acceptent des arbres feuillus européens (charme ou hêtre) : lequel est-ce ?',
          4: 'Outre la ronce et le chêne, quel feuillage caduc nervuré (Carpinus / Fagus) sert en captivité selon les espèces ?',
        },
        hint: {
          1: 'Cherche la branche avec plein de belles feuilles vertes posées !',
          2: 'Les autres images montrent une araignée, des cailloux ou des aiguilles piquantes.',
          3: 'Cherche les grandes feuilles plates à nervures parallèles (charme et hêtre), pas les aiguilles de pin.',
          4: 'Identifie le couple feuillu de hêtre et charme, bien différent des conifères résineux.',
        },
        scientificNote: {
          1: 'Les feuilles douces de charme et de hêtre ressemblent aux feuilles de ronce !',
          2: 'Beaucoup de feuillus tendres (ronce, chêne, hêtre, charme) servent à nourrir certaines espèces élevées.',
          3: 'Plusieurs espèces de phasmes mangent volontiers charme ou hêtre frais en été ; l’essentiel est de respecter les besoins de chaque espèce.',
          4: 'Chez les Phasmatodea, la polyphagie relative en captivité (Rubus, Quercus, Fagus, Carpinus) varie toujours selon les espèces.',
        },
        optionIdsPerLevel: {
          1: ['opt-charme', 'opt-galets'],
          2: ['opt-charme', 'opt-pain', 'opt-pin'],
          3: ['opt-charme', 'opt-pin', 'opt-araignee', 'opt-champignon'],
          4: ['opt-charme', 'opt-pin', 'opt-araignee', 'opt-galets'],
        },
        options: [
          {
            id: 'opt-charme',
            label: 'Feuilles de charme et hêtre',
            mediaId: 'rameau-botanique',
            isCorrect: true,
            feedback: {
              1: 'Oui ! Ces grandes feuilles vertes sont très bonnes pour eux !',
              2: 'Bravo ! Les jeunes feuilles de hêtre et charme font de très bons repas.',
              3: 'Exact ! Plusieurs espèces d’élevage acceptent ces feuillus au printemps et en été.',
              4: 'Tout juste ! Carpinus betulus et Fagus sylvatica font partie des alternatives utiles selon l’espèce.',
            },
          },
          {
            id: 'opt-galets',
            label: 'Des galets',
            mediaId: 'aliment-galets',
            isCorrect: false,
            feedback: {
              1: 'Non, les cailloux ne se mangent pas !',
              4: 'Les galets minéraux ne nourrissent aucun insecte phytophage.',
            },
          },
          {
            id: 'opt-pain',
            label: 'Du pain',
            mediaId: 'aliment-pain',
            isCorrect: false,
            feedback: {
              2: 'Les insectes herbivores croquent des feuilles vivantes, jamais de pain !',
            },
          },
          {
            id: 'opt-pin',
            label: 'Des aiguilles de pin',
            mediaId: 'aliment-pin',
            isCorrect: false,
            feedback: {
              2: 'Ces aiguilles résineuses ne conviennent pas au phasme feuille.',
              3: 'Le pin est résineux : cherche de larges feuilles de feuillus !',
              4: 'Les Phylliidae évitent les conifères résineux comme le pin sylvestre.',
            },
          },
          {
            id: 'opt-araignee',
            label: 'Une araignée',
            mediaId: 'animal-araignee',
            isCorrect: false,
            feedback: {
              3: 'Jamais ! Le phasme est 100 % végétarien (herbivore) et ne mange pas d’autres animaux.',
              4: 'Les phasmes ne sont jamais carnivores : ce sont des insectes strictement phytophages.',
            },
          },
          {
            id: 'opt-champignon',
            label: 'Un champignon',
            mediaId: 'aliment-champignon',
            isCorrect: false,
            feedback: {
              3: 'Les champignons ne sont pas des feuilles : cherche les feuilles vertes !',
            },
          },
        ],
      },
    ],
    perLevel: {
      1: { roundIds: ['round-ronce', 'round-chene', 'round-charme-hetre'] },
      2: { roundIds: ['round-ronce', 'round-chene', 'round-framboisier', 'round-charme-hetre'] },
      3: {
        roundIds: [
          'round-ronce',
          'round-chene',
          'round-framboisier',
          'round-goyavier',
          'round-charme-hetre',
        ],
      },
      4: {
        roundIds: [
          'round-ronce',
          'round-chene',
          'round-framboisier',
          'round-goyavier',
          'round-charme-hetre',
        ],
      },
    },
  },
});
