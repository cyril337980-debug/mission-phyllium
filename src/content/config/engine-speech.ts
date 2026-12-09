import type { LeveledText } from '@/core/content/types';

/**
 * Textes partagés lus par les moteurs d'activités, les découvertes et le Carnet.
 * Tous ces segments sont indexés dans `speechCatalog.ts` et pré-générés en MP3 naturel.
 */
export const ENGINE_SPEECH = {
  hintPrefix: 'Voici un petit indice.',
  newCluePrefix: 'Nouvel indice.',
  thinkTogetherHintPrefix: 'Réfléchissons ensemble. Voici un petit indice.',
  pairFound: 'Paire trouvée !',
  wellPlaced: 'Bien placé !',
  puzzleSolvedPrefix: 'Bravo ! Le puzzle est reconstitué !',
  anatomyWrongSpotPrefix: 'Ce n’est pas cet endroit.',
  anatomyAllPlaced: 'Bravo ! Tu as replacé toutes les parties du corps du phasme feuille !',
  hiddenAllFound: 'Bravo ! Tous les phasmes de cette scène ont été repérés !',
  hiddenRemaining: {
    1: 'Bien vu ! Encore 1 phasme à trouver ici.',
    2: 'Bien vu ! Encore 2 phasmes à trouver ici.',
    3: 'Bien vu ! Encore 3 phasmes à trouver ici.',
    4: 'Bien vu ! Encore 4 phasmes à trouver ici.',
    5: 'Bien vu ! Encore 5 phasmes à trouver ici.',
  } as Record<number, string>,
  hiddenFoliageMiss: 'C’est une vraie feuille du décor ! Cherche les six petites pattes.',
  hiddenNotThisOneHint: 'Pas celui-ci ! Voici un petit indice.',
  hiddenInstructionByLevel: {
    1: 'Touche le phasme feuille caché.',
    2: 'Trouve les phasmes feuilles cachés.',
    3: 'Repère les phasmes cachés dans cette scène.',
    4: 'Observe finement les nervures pour localiser chaque spécimen caché.',
  } satisfies LeveledText,
  seqFillAllSlots: 'Place d’abord une image dans chaque case numérotée.',
  seqOrderPerfectWithMolt: 'Ordre parfait ! Réponds maintenant à la question sur la mue.',
  seqOrderPerfectDone: 'Bravo ! Toutes les étapes du cycle de vie sont dans le bon ordre !',
  seqAlmostTryAgain: 'Presque ! Les cartes vertes sont bien placées. Essayons de replacer les autres.',
  seqGreenCardsHintPrefix:
    'Les cartes vertes sont déjà bien placées ! Voici un indice pour l’étape suivante.',
  memoryHintMessage: 'Regarde les deux cartes qui brillent doucement !',
  notebookIntro: 'Voici ton carnet de naturaliste.',
  notebookFirstNameTip: 'Tu peux aussi écrire ton prénom pour ton futur diplôme.',
  notebookMissionsCount: {
    0: 'Tu n’as pas encore terminé de mission. Choisis ta première mission pour commencer !',
    1: 'Tu as déjà réussi 1 mission !',
    2: 'Tu as déjà réussi 2 missions !',
    3: 'Tu as déjà réussi 3 missions !',
    4: 'Tu as déjà réussi 4 missions !',
    5: 'Tu as déjà réussi 5 missions !',
    6: 'Tu as déjà réussi 6 missions !',
    7: 'Tu as déjà réussi 7 missions !',
    8: 'Bravo ! Tu as réussi toutes les 8 missions !',
  } as Record<number, string>,
} as const;

export const CARNET_BADGES = [
  {
    id: 'badge-observateur-phyllies',
    title: 'Observateur de phyllies',
    description: 'Tu observes avec attention l’anatomie des phasmes feuilles dans le Laboratoire 3D.',
    criteria: 'Observer 3 repères dans le Laboratoire 3D ou réussir la mission Anatomie.',
  },
  {
    id: 'badge-soigneur-vivarium',
    title: 'Soigneur du vivarium',
    description: 'Tu sais prendre soin du terrarium en équilibrant humidité, température et ronces fraîches.',
    criteria: 'Réussir le défi camouflage et soins dans le Terrarium 3D vivant.',
  },
  {
    id: 'badge-expert-camouflage',
    title: 'Expert du camouflage',
    description: 'Tu repères les phasmes feuilles cachés dans le feuillage malgré leur mimétisme.',
    criteria: 'Terminer une mission sur le camouflage ou un jeu de repérage.',
  },
  {
    id: 'badge-maitre-cycle-vie',
    title: 'Maître du cycle de vie',
    description: 'Tu connais chaque étape de la vie du phasme, de l’œuf à l’adulte en passant par les mues.',
    criteria: 'Terminer la mission Cycle de vie, le jeu Cycle de vie ou le Vrai ou Faux.',
  },
  {
    id: 'badge-naturaliste-accompli',
    title: 'Naturaliste accompli',
    description: 'Tu maîtrises l’ensemble du parcours Mission Phyllium avec curiosité et respect du vivant.',
    criteria: 'Débloquer les 4 autres badges du carnet de naturaliste.',
  },
] as const;

export function buildSortingRetryText(animalName: string): string {
  return `Observe bien encore une fois : compte les pattes de ${animalName.toLowerCase()}.`;
}

export function buildRiddleCorrectPrefix(label: string): string {
  return `Bravo ! C’est ${label} !`;
}

export function buildRiddleWrongPrefix(label: string): string {
  return `Ce n’est pas ${label}. Regarde cet indice.`;
}

export function buildNotebookSummarySegments(doneCount: number, hasFirstName: boolean): string[] {
  const clampedCount = Math.max(0, Math.min(8, doneCount));
  const countText =
    ENGINE_SPEECH.notebookMissionsCount[clampedCount] ??
    ENGINE_SPEECH.notebookMissionsCount[0] ??
    '';
  return hasFirstName
    ? [ENGINE_SPEECH.notebookIntro, countText]
    : [ENGINE_SPEECH.notebookIntro, countText, ENGINE_SPEECH.notebookFirstNameTip];
}
