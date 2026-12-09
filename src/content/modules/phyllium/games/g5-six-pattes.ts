import { defineGame } from '@/core/content/define';
import { MISSION_2 } from '../missions/m2';

const baseItems = MISSION_2.engine === 'sorting' ? MISSION_2.config.items : [];

const ALL_ANIMAL_IDS = [
  'phasme',
  'araignee',
  'papillon',
  'escargot',
  'fourmi',
  'coccinelle',
  'mille-pattes',
  'abeille',
  'libellule',
  'cloporte',
  'lombric',
] as const;

export const GAME_5 = defineGame({
  id: 'g5-six-pattes',
  number: 5,
  title: 'Jeu des six pattes',
  mediaId: 'animal-libellule',
  introAudioId: 'g5-intro',
  completionAudioId: 'g5-done',
  shortGoal: {
    1: 'Trie 4 animaux tirés au sort : qui a 6 pattes ?',
    2: 'Reconnais les insectes parmi 6 animaux à chaque partie.',
    3: 'Découvre 11 animaux du jardin (abeille, libellule, cloporte, lombric…).',
    4: 'Classe 10 spécimens variés sans indices préalables et identifie leur groupe.',
  },
  intro: {
    1: 'De nouveaux petits animaux sont arrivés ! Compte leurs pattes pour savoir qui est un insecte.',
    2: 'Attention aux pièges : un cloporte ou un ver de terre ne sont pas des insectes ! Trie cette nouvelle série.',
    3: 'À chaque partie, de nouveaux animaux du jardin ou des champs sont tirés au sort. Compte les pattes et observe les antennes !',
    4: 'Teste ta rigueur zoologique sur une banque élargie à 11 animaux (insectes, arachnide, mollusque, myriapode, crustacé terrestre, annélide).',
  },
  completionMessage: {
    1: 'Bravo ! Tu sais compter les six pattes comme un vrai petit observateur !',
    2: 'Parfait ! Relance un nouveau tirage pour découvrir les autres animaux de la banque.',
    3: 'Super tri ! Tu ne te laisses plus piéger par le cloporte, le mille-pattes ni l’araignée.',
    4: 'Sans faute ! Tu maîtrises parfaitement les critères diagnostiques de la classe des Insectes.',
  },
  engine: 'sorting',
  config: {
    ruleReminder:
      MISSION_2.engine === 'sorting'
        ? MISSION_2.config.ruleReminder
        : 'Un insecte possède 6 pattes, 2 antennes et 3 parties du corps.',
    items: [
      ...baseItems,
      {
        id: 'abeille',
        name: 'Abeille',
        mediaId: 'animal-abeille',
        isInsect: true,
        legsLabel: '6 pattes',
        antennaeLabel: '2 antennes',
        bodyPartsLabel: '3 parties',
        groupName: 'Insecte (Hymenoptera)',
        hint: {
          1: 'Regarde sur la fleur de lavande : on compte 6 pattes !',
          2: 'L’abeille a 6 pattes, 2 antennes coudées et 4 ailes transparentes.',
          3: 'C’est une proche cousine de la fourmi : tête, thorax avec 6 pattes et abdomen rayé.',
        },
        explanation: {
          1: 'Oui ! L’abeille a 6 pattes : c’est un insecte !',
          2: 'Exact ! L’abeille a 6 pattes et 2 antennes : c’est un insecte pollinisateur.',
          3: 'Bravo ! L’abeille a bien 6 pattes thoraciques, 2 antennes et 3 parties du corps.',
          4: 'Exact ! Apis mellifera est un insecte (ordre des Hymenoptera), indispensable pollinisateur.',
        },
      },
      {
        id: 'libellule',
        name: 'Libellule',
        mediaId: 'animal-libellule',
        isInsect: true,
        legsLabel: '6 pattes',
        antennaeLabel: '2 courtes antennes',
        bodyPartsLabel: '3 parties',
        groupName: 'Insecte (Odonata)',
        hint: {
          1: 'Regarde ses pattes accrochées à la tige : elle en a 6 !',
          2: 'Même si ses antennes sont toutes petites, compte ses 6 pattes sur le thorax.',
          3: 'Tête aux très grands yeux, thorax portant 6 pattes et 4 ailes, long abdomen.',
        },
        explanation: {
          1: 'Oui ! La libellule a 6 pattes : c’est un insecte !',
          2: 'Exact ! Ses 6 pattes sont bien groupées à l’avant sur son thorax.',
          3: 'Bravo ! La libellule possède 6 pattes, 2 très courtes antennes et 3 parties du corps.',
          4: 'Exact ! Sympetrum striolatum est un insecte (ordre des Odonata), fin chasseur en vol.',
        },
      },
      {
        id: 'cloporte',
        name: 'Cloporte',
        mediaId: 'animal-cloporte',
        isInsect: false,
        legsLabel: '14 pattes',
        antennaeLabel: '2 grandes antennes',
        bodyPartsLabel: 'Nombreux segments articulés',
        groupName: 'Crustacé terrestre (Isopoda)',
        hint: {
          1: 'Regarde sous sa carapace grise : il a beaucoup plus que 6 pattes !',
          2: 'Le cloporte a 14 petites pattes (7 de chaque côté) !',
          3: 'Sous sa carapace aplatie en anneaux, il porte 7 paires de pattes et non 3 paires.',
        },
        explanation: {
          1: 'Ce n’est pas un insecte : il a bien plus que 6 pattes !',
          2: 'Bien vu ! Avec 14 pattes sous sa carapace, le cloporte n’est pas un insecte.',
          3: 'Exact ! Malgré son allure de petite bête, le cloporte a 14 pattes : c’est un crustacé terrestre !',
          4: 'Parfait ! Armadillidium vulgare est un crustacé isopode (14 pattes), et non un insecte.',
        },
      },
      {
        id: 'lombric',
        name: 'Ver de terre (lombric)',
        mediaId: 'animal-lombric',
        isInsect: false,
        legsLabel: '0 patte',
        antennaeLabel: '0 antenne',
        bodyPartsLabel: 'Anneaux souples',
        groupName: 'Annélide',
        hint: {
          1: 'Le ver de terre n’a aucune patte pour marcher !',
          2: 'Observe son corps mou tout en anneaux : zéro patte et zéro antenne.',
          3: 'Sans squelette externe, sans pattes et sans antennes, ce n’est pas un arthropode.',
        },
        explanation: {
          1: 'Non ! Le ver de terre n’a pas de pattes !',
          2: 'Bien joué ! Le ver de terre n’a ni pattes ni antennes : ce n’est pas un insecte.',
          3: 'Exact ! Le lombric est un précieux allié du sol, mais il appartient au groupe des annélides (0 patte).',
          4: 'Parfait ! Lumbricus terrestris est un annélide oligochète (corps mou annelé, aucune patte articulée).',
        },
      },
    ],
    perLevel: {
      1: {
        itemIds: ['phasme', 'escargot', 'papillon', 'lombric', 'coccinelle', 'abeille'],
        sampleCount: 4,
        showClues: true,
      },
      2: {
        itemIds: [
          'phasme',
          'araignee',
          'papillon',
          'escargot',
          'coccinelle',
          'abeille',
          'libellule',
          'cloporte',
          'lombric',
        ],
        sampleCount: 6,
        showClues: true,
      },
      3: {
        itemIds: ALL_ANIMAL_IDS,
        sampleCount: 8,
        showClues: true,
      },
      4: {
        itemIds: ALL_ANIMAL_IDS,
        sampleCount: 10,
        showClues: false,
        requireGroupDetail: true,
      },
    },
  },
});
