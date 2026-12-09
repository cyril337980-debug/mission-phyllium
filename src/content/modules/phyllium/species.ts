import { defineSpecies } from '@/core/content/define';

/**
 * Fiche scientifique de l'espèce de référence : Phyllium philippinicum.
 * Chaque fait précise son niveau de généralité (tous les phasmes, les phasmes feuilles,
 * ou cette espèce en particulier) et cite une source vérifiée.
 */
export const PHYLLIUM_SPECIES = defineSpecies({
  scientificName: 'Phyllium philippinicum',
  authority: 'Hennemann, Conle, Gottardo & Bresseel, 2009',
  commonName: 'Phasme feuille des Philippines',
  classification: [
    { rank: 'Classe', name: 'Insecta (Insectes)' },
    { rank: 'Ordre', name: 'Phasmatodea (désigné Phasmida dans Phasmida Species File)' },
    { rank: 'Famille', name: 'Phylliidae (Phasmes feuilles)' },
    { rank: 'Sous-famille', name: 'Phylliinae' },
    { rank: 'Tribu', name: 'Phylliini' },
    { rank: 'Genre', name: 'Phyllium Illiger, 1798', italic: true },
    {
      rank: 'Espèce',
      name: 'Phyllium philippinicum Hennemann, Conle, Gottardo & Bresseel, 2009',
      italic: true,
    },
  ],
  distribution: 'Espèce endémique des Philippines (décrite à partir d’un spécimen de Luçon).',
  facts: [
    {
      scope: 'phasmes',
      text: 'Comme tous les insectes, les phasmes possèdent un corps en trois parties (tête, thorax, abdomen), deux antennes sur la tête et six pattes articulées fixées sur le thorax.',
      references: ['mnhn', 'bank-2021'],
    },
    {
      scope: 'phasmes',
      text: 'Tous les phasmes sont herbivores (phytophages). Les jeunes grandissent par mues successives en changeant d’exosquelette, sans passer par un stade de chrysalide.',
      references: ['mnhn', 'bank-2021'],
    },
    {
      scope: 'phasmes-feuilles',
      text: 'Les phasmes feuilles (Phylliidae) se distinguent par un corps aplati dorso-ventralement, des nervures apparentes et des lobes sur les pattes qui imitent le limbe d’une feuille.',
      references: ['bank-2021'],
    },
    {
      scope: 'phasmes-feuilles',
      text: 'Chez les Phylliidae, les femelles adultes sont larges et ne volent pas, tandis que les mâles sont plus minces, portent de longues antennes et possèdent des ailes postérieures fonctionnelles.',
      references: ['bank-2021', 'hennemann-2009'],
    },
    {
      scope: 'espece',
      text: 'Phyllium philippinicum est un nom valide (Phasmida Species File). L’espèce est originaire des forêts tropicales des Philippines et l’holotype femelle est conservé à Munich (ZSM).',
      references: ['hennemann-2009', 'psf-phyllium'],
    },
    {
      scope: 'espece',
      text: 'En élevage pédagogique, cette espèce consomme notamment des feuilles de ronce ou de chêne ; dans la nature, le régime alimentaire dépend toujours de l’espèce de phasme et de son habitat.',
      references: ['hennemann-2009', 'bank-2021'],
    },
  ],
});
