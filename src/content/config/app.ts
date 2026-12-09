/**
 * Identité générale de l'application « Mission Phyllium ».
 * Modifiez simplement les textes entre guillemets si vous souhaitez ajuster un titre.
 */
export const APP_IDENTITY = {
  brand: "Les P'tits Camoufleurs",
  appName: 'Mission Phyllium – Dans le secret des feuilles',
  shortName: 'Mission Phyllium',
  homeHeadline: 'Mission Phyllium – Sauras-tu découvrir les secrets du phasme feuille ?',
  tagline: "Carnet d'exploration naturaliste pour observer le vivant de 3 à 8 ans",
  commitments: [
    {
      id: 'no-account',
      title: 'Aucun compte enfant',
      detail: 'On ouvre le carnet et on observe tout de suite, sans inscription ni mot de passe.',
    },
    {
      id: 'local-only',
      title: 'Zéro donnée envoyée',
      detail: 'Votre progression et vos réglages restent uniquement sur cet appareil.',
    },
    {
      id: 'no-ads',
      title: 'Zéro publicité, zéro achat',
      detail: 'Aucune publicité, aucun lien commercial, aucun traceur.',
    },
    {
      id: 'calm-pace',
      title: 'Sans chronomètre ni vies',
      detail: 'Chacun prend le temps d’observer et d’essayer, sans compétition ni punition.',
    },
  ],
} as const;
