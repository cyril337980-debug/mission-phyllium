import { defineMission } from '@/core/content/define';

export const MISSION_4 = defineMission({
  id: 'm4-cycle-vie',
  number: 4,
  title: "De l'œuf au phasme adulte",
  mediaId: 'phyllium-oeuf',
  introAudioId: 'm4-intro',
  conclusionAudioId: 'm4-conclusion',
  discoveries: ['disc-cycle-et-mue'],
  shortGoal: {
    1: 'Remets les 3 grandes étapes de la vie du phasme dans l’ordre.',
    2: 'Découvre comment le phasme sort de l’œuf puis grandit jusqu’à l’âge adulte.',
    3: 'Observe le cycle de vie complet et comprends comment fonctionne la mue.',
    4: 'Ordonne les 5 étapes de croissance et explique le rôle de l’exosquelette.',
  },
  intro: {
    1: 'Comment naît un phasme feuille ? Regarde l’œuf qui ressemble à une graine, le bébé phasme et le grand phasme, puis remets-les dans l’ordre !',
    2: 'Le phasme feuille commence sa vie dans un œuf tout brun. Découvre chaque étape de sa vie puis replace les cartes du début à la fin.',
    3: 'Contrairement au papillon, le phasme ne fait pas de chrysalide ! Il éclot en tout petit phasme qui grandit par mues successives. Observe la frise puis remets les étapes dans l’ordre.',
    4: 'Chez les Phasmatodea, le développement est dit hémimétabole : le juvénile ressemble déjà à l’adulte sans ailes et grandit en changeant plusieurs fois d’exosquelette (la mue).',
  },
  conclusion: {
    1: 'Bravo ! L’œuf donne un jeune phasme qui devient grand !',
    2: 'Parfait ! Tu connais maintenant comment grandit le phasme feuille.',
    3: 'Bien joué ! À chaque mue, le phasme sort de son ancienne enveloppe devenue trop petite pour grandir.',
    4: 'Excellent travail scientifique ! Tu maîtrises les étapes de vie et le rôle de la mue chez les phasmes.',
  },
  engine: 'life-cycle',
  config: {
    moltNote: {
      1: 'Pour grandir, le phasme enlève son ancien habit trop petit : c’est la mue !',
      2: 'La peau extérieure du phasme ne s’étire pas. Pour grandir, il en sort comme d’un vêtement trop étroit : c’est la mue !',
      3: 'Le phasme possède un squelette à l’extérieur du corps (exosquelette). Quand il grandit, il se suspend à une branche et sort de son ancienne carapace (l’exuvie) : c’est la mue.',
      4: 'L’exosquelette rigide des insectes ne grandit pas en continu. Lors de chaque mue, le phasme s’extrait de son exuvie, se gonfle puis laisse durcir sa nouvelle cuticule plus grande.',
    },
    stages: [
      {
        id: 'oeuf',
        order: 1,
        title: '1. L’œuf',
        mediaId: 'phyllium-oeuf',
        summary: {
          1: 'Un petit œuf brun qui ressemble à une graine.',
          2: 'Un œuf brun avec un petit couvercle en haut : il ressemble à une graine.',
          3: 'La femelle pond des œufs bruns semblables à des graines végétales pour tromper les prédateurs.',
          4: 'La capsule de l’œuf imite une graine (avec crêtes latérales et opercule supérieur), ce qui assure un camouflage dès avant la naissance.',
        },
        detail: {
          1: 'Il attend bien caché sur le sol.',
          2: 'Son petit capuchon s’appelle l’opercule.',
          3: 'L’œuf reste discret dans la litière de feuilles jusqu’à l’éclosion.',
          4: 'Le développement embryonnaire dure plusieurs mois selon les conditions du milieu.',
        },
      },
      {
        id: 'eclosion',
        order: 2,
        title: '2. L’éclosion',
        mediaId: 'phyllium-eclosion',
        summary: {
          1: 'Le couvercle s’ouvre et le bébé sort !',
          2: 'Le jeune phasme pousse le couvercle de l’œuf pour sortir.',
          3: 'L’opercule se soulève et le tout jeune phasme s’extrait délicatement de sa capsule.',
          4: 'À l’éclosion, la jeune larve soulève l’opercule et grimpe rapidement vers les jeunes feuilles.',
        },
        detail: {
          1: 'Il grimpe vite sur une feuille.',
          2: 'Dès qu’il est sorti, il cherche une feuille tendre.',
          3: 'Tout petit et brunâtre au départ, il rejoint le feuillage pour commencer à se nourrir.',
          4: 'Les jeunes stades sont déjà autonomes et herbivores dès les premiers jours.',
        },
      },
      {
        id: 'jeune',
        order: 3,
        title: '3. Le jeune phasme',
        mediaId: 'phyllium-jeune',
        summary: {
          1: 'Un petit phasme vert qui n’a pas encore d’ailes.',
          2: 'Il ressemble déjà à un phasme feuille, en plus petit et sans ailes.',
          3: 'En mangeant des feuilles, il verdit et ressemble déjà à un adulte miniature, sans ailes développées.',
          4: 'Le juvénile (nymphe) possède déjà 6 pattes et 2 antennes mais n’a pas encore ses ailes ni sa taille définitive.',
        },
        detail: {
          1: 'Il mange doucement des feuilles vertes.',
          2: 'Il va grandir peu à peu en changeant de carapace.',
          3: 'Contrairement à une chenille, il n’est pas un ver : on reconnaît déjà sa forme de phasme.',
          4: 'Ses ébauches alaires apparaîtront progressivement au fil des mues.',
        },
      },
      {
        id: 'mue',
        order: 4,
        title: '4. La mue',
        mediaId: 'phyllium-mue',
        summary: {
          1: 'Le phasme sort de son ancienne peau pour grandir.',
          2: 'Il laisse son ancienne carapace vide accrochée à la branche et devient plus grand.',
          3: 'Pour grandir, le phasme quitte son exosquelette rigide (exuvie) en restant suspendu sous une feuille.',
          4: 'En se suspendant tête en bas, le phasme fend son ancien exosquelette et en extrait tout son corps, y compris ses 6 pattes et ses antennes.',
        },
        detail: {
          1: 'Il a besoin de calme pendant la mue.',
          2: 'Pendant quelques heures, sa nouvelle carapace est toute molle.',
          3: 'Ne jamais déranger un phasme pendant qu’il mue : sa nouvelle carapace doit durcir tranquillement.',
          4: 'Plusieurs mues successives sont nécessaires avant d’atteindre le stade adulte (imago).',
        },
      },
      {
        id: 'adulte',
        order: 5,
        title: '5. Le phasme adulte',
        mediaId: 'phyllium-reference',
        summary: {
          1: 'Le grand phasme feuille avec ses ailes !',
          2: 'Après sa dernière mue, il a atteint sa taille adulte et possède des ailes.',
          3: 'Après la mue imaginale, le phasme ne grandit plus : les ailes sont formées et la femelle pourra pondre des œufs.',
          4: 'Au stade adulte, la femelle porte des élytres foliaires et produit des œufs (par reproduction sexuée ou parthénogenèse), bouclant le cycle.',
        },
        detail: {
          1: 'Le cycle peut recommencer !',
          2: 'Le cycle recommence avec de nouveaux œufs.',
          3: 'Chaque espèce présente des caractéristiques propres chez les mâles et les femelles adultes.',
          4: 'Aucune métamorphose complète : le cycle reste continu de l’éclosion à l’adulte.',
        },
      },
    ],
    level4Question: {
      prompt: 'Pourquoi le phasme doit-il muer plusieurs fois pour grandir ?',
      choices: [
        {
          id: 'exosquelette',
          label: 'Parce que son squelette externe (exosquelette) est rigide et ne grandit pas avec lui.',
          correct: true,
          feedback:
            'Exact ! La cuticule externe forme une carapace rigide : pour augmenter de taille, l’insecte doit l’abandonner (l’exuvie) et en durcir une nouvelle plus grande.',
        },
        {
          id: 'chrysalide',
          label: 'Pour fabriquer un cocon de soie comme une chenille.',
          correct: false,
          feedback:
            'Non : contrairement aux papillons, les phasmes ne fabriquent jamais de cocon ni de chrysalide. Ils changent simplement de carapace externe en grandissant.',
        },
        {
          id: 'couleur',
          label: 'Uniquement pour changer de pattes chaque semaine.',
          correct: false,
          feedback:
            'Pas tout à fait : le phasme conserve ses 6 pattes toute sa vie ! Il change d’enveloppe externe parce que celle-ci devient trop étroite quand il grandit.',
        },
      ],
    },
    perLevel: {
      1: { stageIds: ['oeuf', 'jeune', 'adulte'], askMoltQuestion: false },
      2: { stageIds: ['oeuf', 'eclosion', 'jeune', 'adulte'], askMoltQuestion: false },
      3: { stageIds: ['oeuf', 'eclosion', 'jeune', 'mue', 'adulte'], askMoltQuestion: false },
      4: { stageIds: ['oeuf', 'eclosion', 'jeune', 'mue', 'adulte'], askMoltQuestion: true },
    },
  },
});
