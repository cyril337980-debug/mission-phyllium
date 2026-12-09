import { defineDiscoveries } from '@/core/content/define';
import { MISSION_1 } from './m1';
import { MISSION_2 } from './m2';
import { MISSION_3 } from './m3';
import { MISSION_4 } from './m4';
import { MISSION_5 } from './m5';
import { MISSION_6 } from './m6';
import { MISSION_7 } from './m7';
import { MISSION_8 } from './m8';

export const PHYLLIUM_MISSIONS = [
  MISSION_1,
  MISSION_2,
  MISSION_3,
  MISSION_4,
  MISSION_5,
  MISSION_6,
  MISSION_7,
  MISSION_8,
] as const;

export const PHYLLIUM_DISCOVERIES = defineDiscoveries([
  {
    id: 'disc-camouflage-feuille',
    missionId: 'm1-camouflage',
    title: 'Le secret de la feuille vivante',
    illustration: 'phyllium-femelle',
    summary: {
      1: 'Le phasme feuille se cache en restant immobile sur les feuilles vertes.',
      2: 'Le corps plat et vert du phasme imite une vraie feuille jusque dans ses nervures.',
      3: 'Grâce à son camouflage (homotypie), Phyllium philippinicum échappe aux regards des prédateurs.',
      4: 'Le mimétisme foliaire combine forme dorso-ventralement aplatie, nervures et comportement immobile.',
    },
  },
  {
    id: 'disc-regle-six-pattes',
    missionId: 'm2-insecte',
    title: 'La règle des 6 pattes',
    illustration: 'animal-fourmi',
    summary: {
      1: 'Un insecte a toujours 6 pattes !',
      2: 'Tous les insectes ont 6 pattes et 2 antennes. L’araignée en a 8 : ce n’est pas un insecte.',
      3: 'Un insecte se reconnaît à ses 6 pattes, ses 2 antennes et ses 3 parties : tête, thorax, abdomen.',
      4: 'La classe Insecta réunit 3 tagmes, 2 antennes céphaliques et 6 pattes thoraciques (distincte des arachnides, mollusques et myriapodes).',
    },
  },
  {
    id: 'disc-anatomie-phasme',
    missionId: 'm3-anatomie',
    title: 'Le corps d’un insecte feuille',
    illustration: 'phyllium-femelle',
    summary: {
      1: 'Le phasme a une tête, 6 pattes et un grand dos comme une feuille.',
      2: 'Les 2 antennes sont sur la tête, les 6 pattes sur le thorax, et l’abdomen forme la feuille.',
      3: 'Chaque partie a son rôle : tête sensorielle et broyeuse, thorax moteur, abdomen aplati et ailes chez l’adulte.',
      4: 'Morphologie de Phyllium philippinicum : tête à 2 antennes et yeux composés, thorax à 6 pattes lobées, abdomen foliacé, ailes présentes au stade adulte.',
    },
  },
  {
    id: 'disc-cycle-et-mue',
    missionId: 'm4-cycle-vie',
    title: 'Grandir par mues',
    illustration: 'phyllium-mue',
    summary: {
      1: 'Le bébé phasme sort d’un œuf qui ressemble à une graine, puis il grandit !',
      2: 'Pour grandir, le phasme enlève son ancienne carapace trop petite : c’est la mue.',
      3: 'Cycle sans chrysalide : œuf → éclosion → jeune → mues successives → phasme adulte.',
      4: 'Développement hémimétabole : le juvénile grandit en remplaçant son exosquelette rigide par mues successives jusqu’au stade imago.',
    },
  },
  {
    id: 'disc-regime-herbivore',
    missionId: 'm5-alimentation',
    title: 'Un insecte herbivore',
    illustration: 'rameau-ronce',
    summary: {
      1: 'Le phasme feuille mange des feuilles vertes comme la ronce et le chêne.',
      2: 'Le phasme est herbivore : il croque des feuilles fraîches adaptées à son espèce.',
      3: 'En élevage, Phyllium philippinicum mange souvent de la ronce ou du chêne, mais chaque espèce de phasme a ses propres plantes préférées.',
      4: 'Régime strictement phytophage : ronce et chêne servent d’exemples en captivité pour P. philippinicum, tandis que la plante hôte varie selon l’espèce et son habitat.',
    },
  },
  {
    id: 'disc-champion-camouflage',
    missionId: 'm6-camouflage',
    title: 'Le champion du camouflage',
    illustration: 'rameau-botanique',
    summary: {
      1: 'Le phasme se cache dans les feuilles vertes et bouge doucement comme le vent.',
      2: 'Sa forme plate, sa couleur verte, ses nervures et son léger balancement cachent le phasme dans le feuillage.',
      3: 'Grâce au mimétisme, le phasme s’adapte à son milieu vert et trompe les prédateurs en imitant une feuille au vent.',
      4: 'L’homotypie foliaire de Phyllium associe morphologie plate, nervation verte et oscillation mimant le vent, assurant une adaptation contre la prédation dans le feuillage.',
    },
  },
  {
    id: 'disc-male-femelle',
    missionId: 'm7-male-femelle',
    title: 'Mâle et femelle chez Phyllium philippinicum',
    illustration: 'phyllium-male',
    summary: {
      1: 'La femelle est large comme une grande feuille ; le mâle est fin avec de longues antennes !',
      2: 'Chez Phyllium philippinicum, la femelle est grande et ne vole pas, le mâle a de longues antennes et vole un peu.',
      3: 'Comparaison de Phyllium philippinicum : femelle large à courtes antennes et élytres sans vol, mâle mince à longues antennes et ailes postérieures (cela varie selon les espèces).',
      4: 'Dimorphisme sexuel chez Phyllium philippinicum : femelle plus grande et largement foliacée ; mâle plus petit et élancé à longues antennes et ailes fonctionnelles (caractères variables selon les espèces).',
    },
  },
  {
    id: 'disc-proteger-insectes',
    missionId: 'm8-protection',
    title: 'Les gestes du protecteur des insectes',
    illustration: 'animal-coccinelle',
    summary: {
      1: 'Je regarde les petites bêtes avec douceur et je ne leur fais jamais mal.',
      2: 'J’observe calmement, je demande à un adulte avant de toucher et je protège les fleurs et haies.',
      3: 'Protéger le vivant : ne jamais tirer pattes ou ailes, préserver les habitats, respecter même les insectes impressionnants et ne jamais relâcher un phasme d’élevage dehors.',
      4: 'Éthique naturaliste : observation respectueuse, accord d’un adulte pour toute manipulation prudente, préservation des habitats sans pesticides et maintien des espèces exotiques d’élevage hors des milieux naturels.',
    },
  },
]);

export function getMissionById(id: string | undefined) {
  return PHYLLIUM_MISSIONS.find((m) => m.id === id);
}

export function getDiscoveryById(id: string) {
  return PHYLLIUM_DISCOVERIES.find((d) => d.id === id);
}
