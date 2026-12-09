import { defineReferences } from '@/core/content/define';

/**
 * Sources scientifiques vérifiées appuyant les contenus biologiques et taxonomiques.
 * Chaque lien a été contrôlé avant publication (`checkedOn`).
 */
export const PHYLLIUM_REFERENCES = defineReferences([
  {
    id: 'hennemann-2009',
    authors: 'Hennemann F. H., Conle O. V., Gottardo M. & Bresseel J.',
    year: 2009,
    title:
      'On certain species of the genus Phyllium Illiger, 1798, with proposals for an intra-generic systematization and the descriptions of five new species from the Philippines and Palawan (Phasmatodea: Phylliidae: Phylliinae: Phylliini)',
    source: 'Zootaxa, vol. 2322, n° 1, p. 1–83',
    url: 'https://doi.org/10.11646/zootaxa.2322.1.1',
    doi: '10.11646/zootaxa.2322.1.1',
    checkedOn: '2026-12-08',
  },
  {
    id: 'bank-2021',
    authors: 'Bank S., Cumming R. T., Li Y., Henze K., Le Tirant S. & Bradler S.',
    year: 2021,
    title:
      'A tree of leaves: Phylogeny and historical biogeography of the leaf insects (Phasmatodea: Phylliidae)',
    source: 'Communications Biology, vol. 4, article 932',
    url: 'https://doi.org/10.1038/s42003-021-02436-z',
    doi: '10.1038/s42003-021-02436-z',
    checkedOn: '2026-12-08',
  },
  {
    id: 'psf-phyllium',
    authors: 'Phasmida Species File (Brock P. D., Büscher T. & Baker E.)',
    title:
      'Genus Phyllium Illiger, 1798 et fiche taxonomique Phyllium philippinicum Hennemann, Conle, Gottardo & Bresseel, 2009',
    source: 'Phasmida Species File Online',
    url: 'https://phasmida.speciesfile.org/otus/852763',
    checkedOn: '2026-12-08',
  },
  {
    id: 'mnhn',
    authors: "Muséum national d'Histoire naturelle (MNHN)",
    title: 'Ressources et collections d’entomologie et d’histoire naturelle',
    source: "Muséum national d'Histoire naturelle, Paris",
    url: 'https://www.mnhn.fr/',
    checkedOn: '2026-12-08',
  },
]);
