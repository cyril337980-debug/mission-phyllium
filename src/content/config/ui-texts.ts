import type { LeveledText } from '@/core/content/types';

export interface NavItemText {
  id: 'home' | 'missions' | 'games' | 'notebook' | 'educators';
  path: string;
  label: string;
  shortLabel: string;
  description: string;
}

export const NAVIGATION_ITEMS: readonly NavItemText[] = [
  {
    id: 'home',
    path: '/',
    label: 'Accueil',
    shortLabel: 'Accueil',
    description: "Planche d'ouverture et choix du niveau",
  },
  {
    id: 'missions',
    path: '/missions',
    label: "Commencer l'aventure",
    shortLabel: 'Missions',
    description: '8 missions guidées pas à pas',
  },
  {
    id: 'games',
    path: '/jeux',
    label: 'Jouer et apprendre',
    shortLabel: 'Jeux',
    description: '12 mini-jeux et terrarium virtuel',
  },
  {
    id: 'notebook',
    path: '/carnet',
    label: 'Mon carnet de naturaliste',
    shortLabel: 'Carnet',
    description: 'Découvertes, badges et diplôme A4',
  },
  {
    id: 'educators',
    path: '/adultes',
    label: 'Enseignants & parents',
    shortLabel: 'Adultes',
    description: 'Repères scientifiques, imprimables et mode Classe',
  },
] as const;

export const HOME_TEXTS = {
  intro: {
    1: 'Regarde bien les feuilles du jardin. Un petit phasme s’y cache. Touche-le quand tu le vois !',
    2: 'Observe doucement les feuilles : un phasme feuille est caché juste devant toi. Choisis ton niveau pour explorer son carnet.',
    3: 'Ce carnet naturaliste t’invite à observer Phyllium philippinicum, un insecte champion du camouflage.',
    4: 'Explore la biologie et le mimétisme foliaire du phasme feuille (Phyllium philippinicum). Repère d’abord le spécimen camouflé.',
  } satisfies LeveledText,

  scene: {
    title: 'Observation du jour',
    prompt: {
      1: 'Où se cache le phasme feuille ? Touche-le doucement !',
      2: 'Un phasme feuille se balance dans les feuilles. Sauras-tu le retrouver ?',
      3: 'Observe attentivement ce rameau : repère le Phyllium camouflé parmi les feuilles.',
      4: 'Repère Phyllium philippinicum dans son feuillage en observant ses pattes et ses nervures.',
    } satisfies LeveledText,
    foundLabel: 'Phasme feuille repéré !',
    hintButton: 'Un petit indice',
    replayButton: 'Cacher à nouveau',
    ambientOn: 'Ambiance feuillage activée',
    ambientOff: 'Ambiance feuillage (couper/activer)',
  },

  entriesIntro: {
    1: 'Que veux-tu découvrir ?',
    2: 'Choisis une porte d’entrée :',
    3: 'Les quatre parties du carnet d’exploration :',
    4: 'Accès aux différents parcours de l’application :',
  } satisfies LeveledText,

  cards: [
    {
      id: 'missions',
      to: '/missions',
      title: "Commencer l'aventure",
      badge: '8 missions interactives',
      summary: {
        1: 'Huit petites histoires pour observer le phasme.',
        2: 'Huit missions guidées pour observer le camouflage, le corps et la vie du phasme.',
        3: 'Un parcours en huit étapes progressives, de la découverte du camouflage à la protection des insectes.',
        4: 'Huit enquêtes scientifiques : anatomie d’insecte, croissance par mues, dimorphisme sexuel et préservation.',
      } satisfies LeveledText,
    },
    {
      id: 'games',
      to: '/jeux',
      title: 'Jouer et apprendre',
      badge: '12 mini-jeux actifs · Labo 3D & Terrarium 3D bientôt',
      summary: {
        1: 'Des jeux calmes et un petit coin de nature.',
        2: 'Douze mini-jeux sans chrono et un terrarium virtuel à observer.',
        3: 'Douze mini-jeux rejouables et un terrarium interactif pour observer les stades de vie.',
        4: 'Douze activités ludiques adaptatives et un terrarium comportemental avec zoom d’observation.',
      } satisfies LeveledText,
    },
    {
      id: 'notebook',
      to: '/carnet',
      title: 'Mon carnet de naturaliste',
      badge: 'Collection & diplôme · Jalon 8',
      summary: {
        1: 'Mes images et mon diplôme.',
        2: 'Toutes tes découvertes, tes 6 badges et ton diplôme imprimable.',
        3: 'Suis tes progrès, collectionne les planches naturalistes et prépare ton diplôme A4.',
        4: 'Synthèse des acquis scientifiques, 6 badges de compétences et diplôme nominatif imprimable.',
      } satisfies LeveledText,
    },
    {
      id: 'educators',
      to: '/adultes',
      title: 'Espace enseignants et parents',
      badge: 'Espace protégé · Sciences & TNI',
      summary: {
        1: 'La page réservée aux grands et à l’école.',
        2: 'Fiches scientifiques, mode Classe pour le tableau et infos pour les adultes.',
        3: 'Repères taxonomiques, planches de référence, mode vidéoprojecteur et ressources A4.',
        4: 'Documentation pédagogique cycle 1 et 2, taxonomie vérifiée, planches SVG, mode TNI et atelier Mission Phasme.',
      } satisfies LeveledText,
    },
  ] as const,
};

export const ROADMAP_MISSIONS = [
  { number: 1, title: 'Qui se cache dans les feuilles ?', note: 'Observation visuelle et camouflage (Jalon 3)' },
  { number: 2, title: 'Est-ce vraiment un insecte ?', note: '6 pattes, 2 antennes et 3 parties du corps (Jalon 3)' },
  { number: 3, title: 'Observe mon corps', note: 'Schéma anatomique interactif à reconstruire (Jalon 3)' },
  { number: 4, title: "De l'œuf au phasme adulte", note: 'Cycle de vie et explication de la mue (Jalon 3)' },
  { number: 5, title: 'Que mange le phasme ?', note: 'Végétaux adaptés et notion d’herbivore (Jalon 4)' },
  { number: 6, title: 'Le champion du camouflage', note: 'Mimétisme, nervures et balancement foliaire (Jalon 4)' },
  { number: 7, title: 'Mâle ou femelle ?', note: 'Comparaison réaliste chez Phyllium philippinicum (Jalon 4)' },
  { number: 8, title: 'Je protège les insectes', note: 'Gestes respectueux du vivant et biodiversité (Jalon 4)' },
] as const;

export const ROADMAP_GAMES = [
  'Cherche et trouve (phasmes camouflés)',
  'Memory naturaliste',
  'Puzzle du phasme feuille',
  'Anatomie à placer',
  'Jeu des six pattes',
  'Cycle de vie dans l’ordre',
  'Qui suis-je ?',
  'Le bon repas',
  'Les différences mâle / femelle',
  'Vrai ou faux scientifique',
  'L’intrus du groupe',
  'Laboratoire d’observation (loupe)',
] as const;

export const MISSIONS_HUB_INTRO = {
  1: 'Choisis une mission pour observer le phasme feuille avec Mimo !',
  2: 'Explore les 8 missions guidées pour découvrir le camouflage, les 6 pattes, l’alimentation et la vie du phasme.',
  3: 'Suis le parcours scientifique en 8 missions actives : camouflage, insectes, anatomie, cycle de vie, repas, mimétisme, mâle et femelle, et protection.',
  4: 'Parcours complet en 8 étapes adapté à ton niveau : homotypie, critères des insectes, morphologie, mues, plantes hôtes, dimorphisme sexuel et préservation.',
} satisfies LeveledText;

export const GAMES_HUB_INTRO = {
  1: 'Amuse-toi doucement avec les douze mini-jeux ! Touche celui que tu veux essayer.',
  2: 'Tous les douze mini-jeux sont ouverts sans chronomètre, du cherche et trouve jusqu’au laboratoire à la loupe.',
  3: 'Explore ces douze mini-jeux rejouables à la souris, au doigt ou au clavier : chaque partie tire de nouveaux éléments.',
  4: 'Douze mini-jeux scientifiques adaptatifs avec tirages aléatoires renouvelés et zéro chronomètre.',
} satisfies LeveledText;
