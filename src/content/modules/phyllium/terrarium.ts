import type { Level, LeveledText } from '@/core/content/types';
import type { MediaId } from '@/content/mediaRegistry';
import type { ModelId } from '@/content/modelRegistry';

export type TerrariumEntityId = 'femelle' | 'male' | 'jeune' | 'oeuf' | 'ronce' | 'substrat';
export type TerrariumInsectId = 'femelle' | 'male' | 'jeune' | 'oeuf';
export type TerrariumCameraPreset =
  | 'overview'
  | 'branch'
  | 'top'
  | 'femelle'
  | 'male'
  | 'jeune'
  | 'oeuf';
export type TerrariumMode = 'observation' | 'challenge';
export type TerrariumLifecyclePhase = 'ponte' | 'eclosion' | 'mue' | 'equilibre';

export interface TerrariumEntityConfig {
  id: TerrariumEntityId;
  name: string;
  stageLabel: string;
  scientificName?: string;
  isInsect: boolean;
  modelId?: ModelId;
  fallbackMediaId: MediaId;
  cameraPreset: TerrariumCameraPreset;
  /** Position 2D (pourcentage) dans le repli photographique si WebGL est absent. */
  fallbackPos: { xPct: number; yPct: number; sizePct: number; rotateDeg: number };
  behavior: LeveledText;
  fact: LeveledText;
  camouflageHint: LeveledText;
}

export interface TerrariumLifecycleConfig {
  id: TerrariumLifecyclePhase;
  stepNumber: number;
  title: string;
  shortLabel: string;
  focusEntity: TerrariumInsectId;
  narration: LeveledText;
}

export const TERRARIUM_INTRO: LeveledText = {
  1: 'Bienvenue dans le terrarium vivant ! Regarde les feuilles de ronce : des phasmes feuilles s’y cachent doucement.',
  2: 'Explore ce terrarium en 3D à 360 degrés : observe les quatre stades du phasme feuille, brumise les feuilles et veille sur son équilibre.',
  3: 'Observe un écosystème vivant en 3D : les feuilles de ronce, l’humidité douce et les quatre stades de vie de Phyllium philippinicum.',
  4: 'Étudie en 3D le micro-habitat de Phyllium philippinicum : homotypie dans les ronces, hygrométrie tropicale, alimentation phytophage et cycle hémimétabole.',
};

export const TERRARIUM_MODE_LABELS: Record<
  TerrariumMode,
  { title: string; badge: string; instruction: LeveledText }
> = {
  observation: {
    title: 'Observation libre',
    badge: 'Exploration 360°',
    instruction: {
      1: 'Fais tourner le terrarium doucement et touche un phasme ou une feuille pour écouter son secret.',
      2: 'Tourne autour des parois en verre, zoome sur les branches et clique sur chaque habitant pour ouvrir sa fiche.',
      3: 'Déplace la caméra autour des quatre parois et par-dessus : clique sur les phyllies, la ronce ou le substrat pour observer leur rôle.',
      4: 'Inspecte librement le vivarium sous tous les angles : analyse les comportements mimétiques, l’alimentation et les conditions d’élevage.',
    },
  },
  challenge: {
    title: 'Défi camouflage & Soigneur',
    badge: 'Observation + Soins',
    instruction: {
      1: 'Trouve les quatre amis cachés dans le terrarium, puis donne-leur de l’eau et des feuilles fraîches !',
      2: 'Repère les quatre stades cachés dans les ronces et le substrat, puis équilibre l’humidité, les feuilles et la température.',
      3: 'Mission de soigneur naturaliste : identifie les quatre stades camouflés et maintiens l’équilibre écologique du terrarium.',
      4: 'Double mission d’observation et de soin : localise les quatre stades dans le feuillage puis stabilise hygrométrie, feuillage frais et température.',
    },
  },
};

export const TERRARIUM_INSECT_IDS: readonly TerrariumInsectId[] = [
  'femelle',
  'male',
  'jeune',
  'oeuf',
];

export const TERRARIUM_ENTITIES: readonly TerrariumEntityConfig[] = [
  {
    id: 'femelle',
    name: 'Femelle adulte',
    stageLabel: 'Stade adulte · Foliaire',
    scientificName: 'Phyllium philippinicum',
    isInsect: true,
    modelId: 'phyllium-femelle',
    fallbackMediaId: 'phyllium-sprite-femelle',
    cameraPreset: 'femelle',
    fallbackPos: { xPct: 36, yPct: 42, sizePct: 24, rotateDeg: -14 },
    behavior: {
      1: 'Elle se balance doucement comme une feuille au vent et grignote la ronce.',
      2: 'La femelle adulte se balance sur la branche de ronce, grignote les feuilles et laisse tomber ses œufs sur le sol.',
      3: 'Large et plate comme une feuille de ronce, la femelle reste immobile ou oscille lentement pour imiter la brise, tout en pondant ses œufs au sol.',
      4: 'Aptère au vol, la femelle de Phyllium philippinicum maximise son homotypie foliaire grâce à son abdomen dilaté et ses mouvements oscillatoires mimétiques.',
    },
    fact: {
      1: 'Ses petites antennes sont courtes et son corps ressemble à une grande feuille verte.',
      2: 'Son corps large porte des nervures et des taches brunes comme une vraie feuille de ronce.',
      3: 'Ses six pattes portent des lobes plats qui cassent sa silhouette parmi les feuilles.',
      4: 'Ses élytres recouvrent l’abdomen comme un limbe nervuré ; elle dépose ses œufs en les projetant doucement vers le substrat humide.',
    },
    camouflageHint: {
      1: 'Cherche une grande feuille verte avec six petites pattes au milieu de la branche.',
      2: 'Regarde sur le rameau principal à gauche : une grande feuille y oscille doucement.',
      3: 'Observe le centre gauche des ronces : la femelle adulte suit exactement l’inclinaison d’une feuille.',
      4: 'Repère la symétrie des lobes fémoraux sur le rameau médian gauche.',
    },
  },
  {
    id: 'male',
    name: 'Mâle adulte',
    stageLabel: 'Stade adulte · Ailé',
    scientificName: 'Phyllium philippinicum',
    isInsect: true,
    modelId: 'phyllium-male',
    fallbackMediaId: 'phyllium-sprite-male',
    cameraPreset: 'male',
    fallbackPos: { xPct: 68, yPct: 28, sizePct: 19, rotateDeg: 22 },
    behavior: {
      1: 'Il marche tout doucement sur la branche haute en agitant ses longues antennes.',
      2: 'Le mâle adulte est plus fin : il avance lentement sur les hautes tiges de ronce avec ses longues antennes.',
      3: 'Plus svelte que la femelle, le mâle se déplace en hauteur sur les rameaux et peut planer grâce à ses ailes membraneuses.',
      4: 'Le mâle présente un net dimorphisme sexuel : corps plus étroit, longues antennes sensorielles et ailes postérieures fonctionnelles pour de courts vols.',
    },
    fact: {
      1: 'Il a de très longues antennes pour sentir les odeurs autour de lui.',
      2: 'Ses ailes fines et ses longues antennes le distinguent facilement de la femelle.',
      3: 'Ses longues antennes l’aident à repérer son environnement et les femelles dans le feuillage.',
      4: 'Ses longues antennes filiformes captent les signaux chimiques et ses ailes postérieures translucides se déploient depuis le thorax.',
    },
    camouflageHint: {
      1: 'Regarde en haut à droite sur la petite branche fine.',
      2: 'Cherche une silhouette verte plus étroite tout en haut du rameau de droite.',
      3: 'Observe la partie supérieure droite des ronces : repère ses deux longues antennes.',
      4: 'Examine l’extrémité haute du rameau droit où le mâle se déplace lentement.',
    },
  },
  {
    id: 'jeune',
    name: 'Jeune phasme (nymphe)',
    stageLabel: 'Stade juvénile · En croissance',
    scientificName: 'Phyllium (stade juvénile)',
    isInsect: true,
    modelId: 'phyllium-jeune',
    fallbackMediaId: 'phyllium-sprite-jeune',
    cameraPreset: 'jeune',
    fallbackPos: { xPct: 54, yPct: 58, sizePct: 15, rotateDeg: 8 },
    behavior: {
      1: 'Le tout petit phasme grimpe vite sur les jeunes feuilles tendres pour manger.',
      2: 'Le jeune phasme explore les feuilles tendres et grandit peu à peu grâce à ses mues.',
      3: 'Après l’éclosion, la jeune nymphe grimpe vers les feuilles tendres de ronce et change plusieurs fois de peau en grandissant.',
      4: 'Développement hémimétabole : la nymphe ressemble déjà à un petit adulte sans ailes et passe par plusieurs mues successives avant la maturité.',
    },
    fact: {
      1: 'À la naissance, il est tout petit et devient de plus en plus vert en mangeant des feuilles.',
      2: 'Pour grandir, le jeune phasme quitte son ancienne peau trop serrée : c’est la mue.',
      3: 'Très discret sur les jeunes pousses, il boit aussi les fines gouttelettes d’eau posées sur les feuilles.',
      4: 'Une hygrométrie régulière est essentielle au moment des mues pour permettre à la nymphe de se dégager sans difficulté de son exuvie.',
    },
    camouflageHint: {
      1: 'Regarde un tout petit phasme sur une jeune feuille au milieu.',
      2: 'Cherche un petit phasme posé plus bas sur la tige centrale.',
      3: 'Observe les jeunes feuilles vers le bas du rameau central : la nymphe y est posée.',
      4: 'Repère la petite nymphe sur la pousse basse centrale, près des gouttelettes d’eau.',
    },
  },
  {
    id: 'oeuf',
    name: 'Œufs sur le substrat',
    stageLabel: 'Stade œuf · Mimétisme de graine',
    scientificName: 'Phylliidae (capsule ovigère)',
    isInsect: true,
    modelId: 'phyllium-oeuf',
    fallbackMediaId: 'phyllium-oeuf',
    cameraPreset: 'oeuf',
    fallbackPos: { xPct: 30, yPct: 82, sizePct: 13, rotateDeg: 0 },
    behavior: {
      1: 'Les œufs dorment bien au chaud sur la terre et la mousse, comme de petites graines.',
      2: 'Posés sur le substrat humide, les œufs ressemblent à des graines brunes jusqu’à l’éclosion.',
      3: 'Tombés sur le substrat de fibre de coco et de mousse, les œufs s’y fondent comme des graines végétales pendant toute l’incubation.',
      4: 'La coque coriace et sculptée protège l’embryon ; au moment de l’éclosion, la jeune nymphe pousse le petit couvercle appelé opercule.',
    },
    fact: {
      1: 'Chaque œuf a un petit couvercle en haut pour laisser sortir le bébé phasme.',
      2: 'La couleur brune de l’œuf le cache très bien sur la mousse et la terre.',
      3: 'Le petit capuchon au sommet s’appelle l’opercule : il s’ouvre lorsque le jeune est prêt à sortir.',
      4: 'Cette ressemblance avec une graine protège les œufs posés sur la litière forestière contre de nombreux prédateurs.',
    },
    camouflageHint: {
      1: 'Regarde tout en bas sur la mousse et la terre brune !',
      2: 'Cherche de toutes petites capsules brunes posées au sol sur le substrat.',
      3: 'Inspecte le sol du terrarium, entre les coussins de mousse et la fibre de coco.',
      4: 'Dirige la caméra vers la litière de coco au premier plan pour repérer les capsules ovigères.',
    },
  },
  {
    id: 'ronce',
    name: 'Rameaux de ronce',
    stageLabel: 'Plante hôte · Rubus',
    scientificName: 'Rubus fruticosus',
    isInsect: false,
    fallbackMediaId: 'rameau-ronce',
    cameraPreset: 'branch',
    fallbackPos: { xPct: 78, yPct: 55, sizePct: 14, rotateDeg: 0 },
    behavior: {
      1: 'Les feuilles de ronce servent de maison et de repas aux phasmes feuilles !',
      2: 'Les phasmes feuilles sont herbivores : ils grignotent les bords des feuilles de ronce fraîches.',
      3: 'Les rameaux de ronce offrent à la fois le camouflage parfait et une nourriture végétale fraîche toute l’année.',
      4: 'Plante hôte classique en élevage pour Phyllium philippinicum, la ronce fournit des feuilles tendres riches en eau et un support idéal pour les mues.',
    },
    fact: {
      1: 'Quand les feuilles sont bien grignotées, on remet un beau rameau tout frais.',
      2: 'On peut aussi trouver de petites gouttes d’eau sur les feuilles après la brumisation.',
      3: 'Les feuilles dentelées de la ronce rappellent la silhouette découpée des phasmes feuilles.',
      4: 'Les bords légèrement grignotés en arc de cercle sont la signature typique de l’alimentation des phasmes phytophages.',
    },
    camouflageHint: {
      1: 'Les branches vertes de ronce traversent tout le terrarium.',
      2: 'Observe les feuilles dentelées qui servent de cachette aux phyllies.',
      3: 'Les rameaux de Rubus forment le cœur végétal du vivarium.',
      4: 'Observe la disposition des folioles de ronce autour des tiges arquées.',
    },
  },
  {
    id: 'substrat',
    name: 'Substrat coco et mousse',
    stageLabel: 'Sol du terrarium · Humidité douce',
    isInsect: false,
    fallbackMediaId: 'milieu-ecorce',
    cameraPreset: 'oeuf',
    fallbackPos: { xPct: 68, yPct: 84, sizePct: 14, rotateDeg: 0 },
    behavior: {
      1: 'La mousse garde la fraîcheur et forme un tapis tout doux au fond du terrarium.',
      2: 'Le substrat en fibre de coco et la mousse gardent une humidité douce et recueillent les œufs.',
      3: 'Un tapis de fibre de coco et de mousse maintient une hygrométrie stable sans excès d’eau stagnante.',
      4: 'Ce substrat organique tamponne l’humidité relative de l’enceinte vitrée et amortit la chute naturelle des œufs pondus par la femelle.',
    },
    fact: {
      1: 'Une petite brume d’eau aide tout le terrarium à rester bien frais.',
      2: 'Les œufs tombent doucement sur la mousse où ils restent bien protégés.',
      3: 'La ventilation du haut du terrarium et le substrat humide évitent que l’air soit trop sec.',
      4: 'L’équilibre entre aération haute et substrat légèrement humide reproduit le sous-bois tropical d’origine des Philippines.',
    },
    camouflageHint: {
      1: 'Le tapis de terre brune et de mousse verte est tout au fond du terrarium.',
      2: 'Regarde le fond du vivarium où reposent la mousse et les œufs.',
      3: 'Le sol en fibre de coco soutient les rameaux et protège les œufs.',
      4: 'Observe la couche de fibre de coco et les touffes de bryophytes au sol.',
    },
  },
] as const;

export const TERRARIUM_LIFECYCLE_PHASES: readonly TerrariumLifecycleConfig[] = [
  {
    id: 'ponte',
    stepNumber: 1,
    title: 'Ponte au sol',
    shortLabel: '1. Ponte',
    focusEntity: 'femelle',
    narration: {
      1: 'La femelle laisse tomber un petit œuf tout rond sur la mousse du sol.',
      2: 'La femelle adulte pond un nouvel œuf qui tombe doucement sur le substrat de coco et de mousse.',
      3: 'La femelle dépose ses œufs un par un vers le sol humide, où leur forme de graine les dissimule naturellement.',
      4: 'Phase de ponte : la femelle projette ses capsules ovigères sur la litière humide, assurant une dispersion naturelle des œufs.',
    },
  },
  {
    id: 'eclosion',
    stepNumber: 2,
    title: 'Éclosion des jeunes',
    shortLabel: '2. Éclosion',
    focusEntity: 'oeuf',
    narration: {
      1: 'Coucou ! Le petit couvercle de l’œuf s’ouvre et un minuscule phasme sort pour grimper sur les feuilles.',
      2: 'L’opercule de l’œuf s’ouvre : une jeune nymphe agile sort et grimpe vite vers les feuilles tendres de ronce.',
      3: 'À l’éclosion, la jeune nymphe quitte sa capsule et monte immédiatement vers les jeunes pousses pour commencer à se nourrir.',
      4: 'Éclosion : la nymphe de premier stade soulève l’opercule et manifeste un phototropisme positif vers le feuillage tendre.',
    },
  },
  {
    id: 'mue',
    stepNumber: 3,
    title: 'Croissance et mues',
    shortLabel: '3. Mues',
    focusEntity: 'jeune',
    narration: {
      1: 'Le jeune phasme grandit ! Il quitte sa vieille peau pour devenir un peu plus grand.',
      2: 'Grâce à l’humidité douce et aux feuilles fraîches, la jeune nymphe réalise ses mues et grandit étape par étape.',
      3: 'Le phasme change plusieurs fois d’exosquelette au fil des mues : son corps s’aplatit et imite de mieux en mieux une feuille.',
      4: 'Croissance post-embryonnaire : chaque mue renouvelle la cuticule dans un air suffisamment humide jusqu’à la dernière mue imaginale.',
    },
  },
  {
    id: 'equilibre',
    stepNumber: 4,
    title: 'Adultes en équilibre',
    shortLabel: '4. Adultes',
    focusEntity: 'male',
    narration: {
      1: 'Les grands phasmes sont cachés dans les ronces : la femelle large et le mâle aux longues antennes.',
      2: 'Le cycle continue calmement : la femelle foliaire et le mâle ailé vivent en harmonie dans le feuillage de ronce.',
      3: 'À l’âge adulte, le mâle ailé et la femelle foliaire complètent l’écosystème du terrarium dans un camouflage remarquable.',
      4: 'Écosystème mature : mâle ailé et femelle foliaire cohabitent paisiblement sur les rameaux de Rubus, prêts à perpétuer le cycle.',
    },
  },
] as const;

export const TERRARIUM_CARE_SPEECH = {
  mist: {
    1: 'Pschitt ! De fines gouttelettes d’eau rafraîchissent les feuilles pour les phasmes.',
    2: 'Belle brumisation ! Les gouttelettes d’eau remontent l’humidité et permettent aux phasmes de boire sur les feuilles.',
    3: 'Excellente brumisation fine : l’hygrométrie du terrarium se stabilise et facilite les mues des jeunes nymphes.',
    4: 'Hygrométrie rééquilibrée : cette fine brume reproduit la rosée tropicale indispensable à l’hydratation et aux mues.',
  } satisfies LeveledText,
  foliage: {
    1: 'Miam ! De belles feuilles de ronce toutes vertes et toutes fraîches !',
    2: 'Tu as installé des rameaux de ronce tout frais : les phasmes ont de nouvelles feuilles à grignoter et pour se cacher.',
    3: 'Les branches grignotées sont remplacées par des rameaux de ronce frais, riches en eau et parfaits pour le camouflage.',
    4: 'Renouvellement végétal effectué : des rameaux frais de Rubus assurent une alimentation phytophage continue et un couvert dense.',
  } satisfies LeveledText,
  temperatureIdeal: {
    1: 'La chaleur est toute douce dans le terrarium, les phasmes se sentent bien.',
    2: 'Parfait ! Cette température douce rappelle la forêt tropicale où vivent les phasmes feuilles.',
    3: 'Température idéale atteinte : une chaleur douce et stable convient parfaitement à Phyllium philippinicum.',
    4: 'Paramètre thermique optimal : cette plage tempérée chaude favorise l’activité alimentaire et le bon déroulement du cycle.',
  } satisfies LeveledText,
  temperatureAdjust: {
    1: 'Ajuste un petit peu la chaleur pour qu’elle reste bien douce.',
    2: 'Règle la température dans la zone douce pour le confort des phasmes.',
    3: 'Rapproche la température de la zone tropicale douce, entre vingt-deux et vingt-six degrés.',
    4: 'Pour un équilibre optimal, maintiens l’enceinte dans la plage de vingt-deux à vingt-six degrés Celsius.',
  } satisfies LeveledText,
  revealOn:
    'Mode révélation activé : un halo doré doux t’aide à repérer chaque phasme feuille caché dans les ronces.',
  revealOff:
    'Mode camouflage naturel rétabli : observe attentivement les nervures et les tiges pour les repérer par toi-même.',
  challengeFoundPrefix: 'Bien vu ! Tu as repéré un habitant camouflé dans le terrarium.',
  challengeAllSpotted: {
    1: 'Bravo ! Tu as trouvé les quatre petits cachés ! Maintenant, prends soin du terrarium.',
    2: 'Super coup d’œil ! Les quatre stades sont repérés. Vérifie maintenant l’eau, les feuilles et la température.',
    3: 'Tous les stades sont identifiés dans le feuillage ! Assure-toi que l’humidité, les ronces et la température sont bien équilibrées.',
    4: 'Repérage complet réussi : œufs, nymphe, mâle et femelle sont localisés. Finalise l’équilibre des paramètres du vivarium.',
  } satisfies LeveledText,
  challengeComplete: {
    1: 'Hourra ! Tu es un super soigneur de phasmes feuilles ! Tous les amis sont repérés et le terrarium est parfait.',
    2: 'Félicitations ! Tu as retrouvé tous les phasmes cachés et équilibré leur terrarium avec douceur.',
    3: 'Mission soigneur accomplie ! Tu as déjoué le camouflage des quatre stades et maintenu un écosystème équilibré.',
    4: 'Bravo jeune entomologiste ! Repérage des quatre stades et gestion écologique du terrarium validés avec rigueur.',
  } satisfies LeveledText,
  equilibriumReady:
    'L’équilibre du terrarium est parfait : hygrométrie douce, ronces fraîches et température agréable.',
} as const;

export const TERRARIUM_CAMERA_LABELS: readonly {
  id: TerrariumCameraPreset;
  label: string;
}[] = [
  { id: 'overview', label: 'Vue d’ensemble' },
  { id: 'branch', label: 'Branche & camouflage' },
  { id: 'top', label: 'Vue dessus' },
  { id: 'oeuf', label: 'Substrat & œufs' },
];

export function getTerrariumEntity(id: TerrariumEntityId): TerrariumEntityConfig {
  return TERRARIUM_ENTITIES.find((e) => e.id === id) ?? TERRARIUM_ENTITIES[0]!;
}

export function getTerrariumPhase(id: TerrariumLifecyclePhase): TerrariumLifecycleConfig {
  return TERRARIUM_LIFECYCLE_PHASES.find((p) => p.id === id) ?? TERRARIUM_LIFECYCLE_PHASES[0]!;
}

export function isHumidityIdeal(humidity: number): boolean {
  return humidity >= 68 && humidity <= 86;
}

export function isFoliageIdeal(foliage: number): boolean {
  return foliage >= 70;
}

export function isTemperatureIdeal(tempC: number): boolean {
  return tempC >= 22 && tempC <= 26;
}

export function getChallengeRequiredCount(level: Level): number {
  return level === 1 ? 3 : 4;
}
