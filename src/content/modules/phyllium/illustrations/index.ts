import { defineIllustrations } from '@/core/content/define';
import { AnimalAnt } from './animals/AnimalAnt';
import { AnimalButterfly } from './animals/AnimalButterfly';
import { AnimalLadybug } from './animals/AnimalLadybug';
import { AnimalMillipede } from './animals/AnimalMillipede';
import { AnimalSnail } from './animals/AnimalSnail';
import { AnimalSpider } from './animals/AnimalSpider';
import { BotanicalSprig } from './BotanicalSprig';
import { BrambleBranch } from './BrambleBranch';
import { MimoIllustrationComponent } from './MimoIllustration';
import { NaturalPlateFallback } from './NaturalPlateFallback';
import { OakBranch } from './OakBranch';
import { PhylliumEgg } from './PhylliumEgg';
import { PhylliumEmblem } from './PhylliumEmblem';
import { PhylliumHatching } from './PhylliumHatching';
import { PhylliumMale } from './PhylliumMale';
import { PhylliumMolt } from './PhylliumMolt';
import { PhylliumNymph } from './PhylliumNymph';

export const PHYLLIUM_ILLUSTRATIONS = defineIllustrations({
  'phyllium-femelle': { component: PhylliumEmblem, aspectRatio: 360 / 320 },
  'phyllium-male': { component: PhylliumMale, aspectRatio: 360 / 320 },
  'phyllium-oeuf': { component: PhylliumEgg, aspectRatio: 360 / 320 },
  'phyllium-eclosion': { component: PhylliumHatching, aspectRatio: 360 / 320 },
  'phyllium-jeune': { component: PhylliumNymph, aspectRatio: 360 / 320 },
  'phyllium-mue': { component: PhylliumMolt, aspectRatio: 360 / 320 },
  'rameau-ronce': { component: BrambleBranch, aspectRatio: 360 / 320 },
  'rameau-chene': { component: OakBranch, aspectRatio: 360 / 320 },
  'rameau-botanique': { component: BotanicalSprig, aspectRatio: 240 / 140 },
  'planche-nature': { component: NaturalPlateFallback, aspectRatio: 360 / 320 },
  'mimo-mascotte': { component: MimoIllustrationComponent, aspectRatio: 1 },
  'animal-papillon': { component: AnimalButterfly, aspectRatio: 360 / 320 },
  'animal-fourmi': { component: AnimalAnt, aspectRatio: 360 / 320 },
  'animal-coccinelle': { component: AnimalLadybug, aspectRatio: 360 / 320 },
  'animal-araignee': { component: AnimalSpider, aspectRatio: 360 / 320 },
  'animal-escargot': { component: AnimalSnail, aspectRatio: 360 / 320 },
  'animal-mille-pattes': { component: AnimalMillipede, aspectRatio: 360 / 320 },
});

export type PhylliumIllustrationKey = keyof typeof PHYLLIUM_ILLUSTRATIONS;
