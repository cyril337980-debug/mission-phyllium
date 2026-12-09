import type { ContactBundle } from '@/core/content/validate';

/**
 * Coordonnées éditables de l'atelier physique « Mission Phasme ».
 * Remplacez uniquement les valeurs « [À compléter] » par vos vraies coordonnées
 * lorsque vous souhaiterez les publier. Aucune donnée fictive n'est présente.
 */
export const WORKSHOP_CONTACT: ContactBundle = {
  organization: "Les P'tits Camoufleurs",
  workshopTitle: 'Atelier « Mission Phasme »',
  summary:
    "Atelier pédagogique d'observation du vivant destiné aux écoles maternelles et élémentaires, aux centres de loisirs, aux médiathèques et aux structures nature.",
  audience: 'Cycle 1 (PS-GS), Cycle 2 (CP-CE1) et événements familiaux',
  fields: [
    { label: 'Interlocuteur / animation', value: '[À compléter]' },
    { label: 'Courriel de contact', value: '[À compléter]' },
    { label: 'Téléphone', value: '[À compléter]' },
    { label: 'Secteur d’intervention', value: '[À compléter]' },
    { label: 'Site ou page d’information', value: '[À compléter]' },
  ],
};
