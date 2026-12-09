import { defineModule } from '@/core/content/define';
import { PHYLLIUM_ILLUSTRATIONS } from './illustrations';
import { PHYLLIUM_REFERENCES } from './references';
import { PHYLLIUM_SPECIES } from './species';

export const PHYLLIUM_MODULE = defineModule({
  id: 'phyllium',
  title: 'Le phasme feuille (Phyllium philippinicum)',
  species: PHYLLIUM_SPECIES,
  references: [...PHYLLIUM_REFERENCES],
  illustrations: PHYLLIUM_ILLUSTRATIONS,
});
