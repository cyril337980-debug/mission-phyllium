import { defineGame } from '@/core/content/define';

export const GAME_7 = defineGame({
  id: 'g7-qui-suis-je',
  number: 7,
  title: 'Qui suis-je ?',
  mediaId: 'mimo-mascotte',
  introAudioId: 'g7-intro',
  completionAudioId: 'g7-done',
  shortGoal: {
    1: 'Devine l’animal grâce aux indices de Mimo.',
    2: 'Lis ou écoute les indices progressifs et retrouve le bon animal.',
    3: 'Identifie insectes, arachnide, mollusque et crustacé avec le moins d’indices possible.',
    4: 'Mobilise tes critères scientifiques (pattes, antennes, régime, camouflage) pour démasquer chaque espèce.',
  },
  intro: {
    1: 'Je te donne des petits secrets sur un animal ! Sauras-tu trouver sa photo ?',
    2: 'Lis bien le premier indice, puis demande d’autres indices si tu veux pour deviner quel animal se cache !',
    3: 'Chaque série tire au sort de nouveaux animaux parmi 10 espèces réelles. Observe bien chaque indice scientifique !',
    4: 'Enquête naturaliste : exploite les indices morphologiques et écologiques progressifs pour identifier chaque animal.',
  },
  completionMessage: {
    1: 'Bravo ! Tu connais très bien les petits animaux de la nature !',
    2: 'Super détective nature ! Lance un nouveau tirage pour découvrir d’autres devinettes.',
    3: 'Félicitations ! Tu sais relier chaque indice à son animal grâce à la démarche d’observation.',
    4: 'Magnifique enquête entomologique ! Tu as identifié chaque espèce avec rigueur.',
  },
  engine: 'riddle',
  config: {
    instructionAudioId: 'g7-riddle-instruction',
    instruction: {
      1: 'Écoute les indices et touche la photo du bon animal !',
      2: 'Lis ou écoute l’indice, puis choisis la photographie correspondante.',
      3: 'Déduis l’animal grâce au 1er indice — tu peux révéler d’autres indices gratuitement.',
      4: 'Identifie chaque espèce à partir des indices progressifs sans précipitation.',
    },
    animals: [
      {
        id: 'phyllium-femelle',
        label: 'Phasme feuille femelle',
        mediaId: 'phyllium-reference',
        clues: [
          {
            1: 'Je suis tout vert et plat comme une vraie feuille d’arbre.',
            2: 'Je suis un insecte à 6 pattes larges qui imitent des feuilles.',
            3: 'Chez Phyllium philippinicum, j’ai un grand abdomen foliacé et de très courtes antennes.',
            4: 'Insecte herbivore des Phylliidae au large abdomen dorso-ventral et aux élytres nervurés : je ne vole pas.',
          },
          {
            1: 'Mes pattes portent même des petits bouts qui ressemblent à des feuilles !',
            2: 'Je me balance doucement quand le vent souffle sur ma branche.',
            3: 'Je porte parfois des petites taches brunes comme une feuille abîmée.',
            4: 'Mes lobes fémoraux et tibiaux cassent la silhouette et imitent une foliole grignotée.',
          },
          {
            1: 'Je ne vole pas : je marche doucement pour manger des feuilles.',
            2: 'En élevage, j’aime croquer les feuilles de ronce ou de chêne.',
            3: 'Contrairement au mâle de mon espèce, je suis grande, large et sans ailes de vol.',
            4: 'Je suis l’adulte femelle de l’espèce de référence Phyllium philippinicum.',
          },
        ],
        revealNote: {
          1: 'C’est la femelle du phasme feuille ! Elle imite la feuille à la perfection.',
          2: 'La femelle Phyllium philippinicum a 6 pattes lobées, 2 courtes antennes et un large abdomen.',
          3: 'Parfaite homotypie foliaire : forme plate, couleur verte, fausses nervures et immobilité.',
          4: 'Femelle adulte de Phyllium philippinicum (famille des Phylliidae) : aptère pour le vol, strictement phytophage.',
        },
      },
      {
        id: 'phyllium-male',
        label: 'Phasme feuille mâle',
        mediaId: 'phyllium-male',
        clues: [
          {
            1: 'Je ressemble au phasme feuille, mais je suis beaucoup plus mince !',
            2: 'Je suis un phasme feuille vert très fin, posé sur des ronces.',
            3: 'Chez Phyllium philippinicum, je suis plus petit et beaucoup plus étroit que la femelle.',
            4: 'Individu adulte mince de Phyllium philippinicum adapté à la recherche active de partenaire.',
          },
          {
            1: 'J’ai deux très longues antennes devant ma tête.',
            2: 'Contrairement à la femelle, j’ai deux longues antennes fines et de vraies ailes !',
            3: 'Mes longues antennes détectent les signaux chimiques à distance.',
            4: 'Je possède de longues antennes filiformes multi-articulées et des ailes postérieures membraneuses.',
          },
          {
            1: 'Je sais même voleter d’une branche à l’autre.',
            2: 'Je peux ouvrir mes ailes transparentes pour faire de petits vols.',
            3: 'Je reste herbivore et me nourris de feuilles de ronce comme la femelle.',
            4: 'Contrairement à la femelle sédentaire, mes ailes fonctionnelles autorisent de courts vols en canopée.',
          },
        ],
        revealNote: {
          1: 'Oui ! C’est le mâle du phasme feuille avec ses grandes antennes !',
          2: 'Chez Phyllium philippinicum, le mâle est fin, porte de longues antennes et vole.',
          3: 'Un bel exemple de dimorphisme sexuel chez Phyllium philippinicum.',
          4: 'Mâle adulte de Phyllium philippinicum (les critères varient toutefois selon les espèces de phasmes).',
        },
      },
      {
        id: 'papillon-machaon',
        label: 'Papillon Machaon',
        mediaId: 'animal-papillon',
        clues: [
          {
            1: 'J’ai de grandes ailes jaunes et noires pour butiner les fleurs.',
            2: 'Je suis un insecte qui vole de fleur en fleur grâce à deux paires d’ailes colorées.',
            3: 'Avant d’avoir des ailes, j’étais une chenille qui a formé une chrysalide.',
            4: 'Insecte lépidoptère à métamorphose complète passant par un stade nymphal (chrysalide).',
          },
          {
            1: 'J’ai deux antennes fines au sommet de la tête et 6 pattes.',
            2: 'Contrairement au phasme, je bois le nectar avec une trompe enroulée.',
            3: 'Mes ailes portent deux petites pointes arrière et une tache bleue et rouge.',
            4: 'Adulte nectarivore muni d’une trompe (spiritrompe) et de quatre grandes ailes couvertes d’écailles.',
          },
          {
            1: 'Je m’appelle le Machaon !',
            2: 'Je suis un grand papillon jaune rayé de noir.',
            3: 'Papilio machaon possède bien 6 pattes thoraciques et 2 antennes comme tous les insectes.',
            4: 'Il s’agit du Machaon (Papilio machaon), insecte diurne des prairies.',
          },
        ],
        revealNote: {
          1: 'Bravo, c’est le papillon Machaon !',
          2: 'Comme le phasme, le papillon est un insecte (6 pattes, 2 antennes), mais il forme une chrysalide.',
          3: 'Contrairement au papillon à métamorphose complète, le jeune phasme ressemble déjà à l’adulte.',
          4: 'Papilio machaon : lépidoptère holométabole (œuf → chenille → chrysalide → adulte).',
        },
      },
      {
        id: 'fourmi-rousse',
        label: 'Fourmi rousse',
        mediaId: 'animal-fourmi',
        clues: [
          {
            1: 'Je suis toute petite, rouge et noire, et je vis avec plein d’amies dans un grand nid.',
            2: 'Je marche très vite sur mes 6 pattes au sol de la forêt.',
            3: 'On distingue très nettement ma tête, mon thorax et mon abdomen séparés par une taille fine.',
            4: 'Insecte social (Formica rufa) formant de vastes colonies forestières.',
          },
          {
            1: 'Mes deux antennes forment comme un petit coude pour sentir la piste.',
            2: 'Je porte des brins de brindilles avec mes mâchoires pour bâtir mon nid.',
            3: 'Mes deux antennes coudées me servent à communiquer chimiquement avec la fourmilière.',
            4: 'Ses antennes coudées et ses mandibules robustes permettent l’orientation phéromonale.',
          },
          {
            1: 'Mon nid s’appelle une fourmilière !',
            2: 'Je suis ouvrière dans les bois de conifères.',
            3: 'Formica rufa joue un rôle précieux dans l’équilibre écologique de la forêt.',
            4: 'Hyménoptère terricole essentiel au recyclage forestier et au contrôle naturel des ravageurs.',
          },
        ],
        revealNote: {
          1: 'Gagné ! C’est la petite fourmi rousse avec ses 6 pattes !',
          2: 'Chez la fourmi rousse (Formica rufa), on voit très bien tête, thorax et abdomen.',
          3: 'Comme le phasme, la fourmi possède 6 pattes articulées sur le thorax et 2 antennes.',
          4: 'Formica rufa : insecte hyménoptère social typique des forêts tempérées.',
        },
      },
      {
        id: 'coccinelle',
        label: 'Coccinelle à 7 points',
        mediaId: 'animal-coccinelle',
        clues: [
          {
            1: 'Mon dos est tout rond et rouge brillant avec des points noirs.',
            2: 'Je porte une carapace rouge à 7 points noirs qui cache mes fines ailes.',
            3: 'Coléoptère utile au jardin : j’adore manger les pucerons des plantes.',
            4: 'Petit insecte coléoptère prédateur de pucerons reconnaissable à ses 7 macules noires.',
          },
          {
            1: 'Je cache mes petites ailes souples sous ma carapace rouge.',
            2: 'Mes 6 petites pattes s’accrochent sur la mousse et les feuilles.',
            3: 'Mes deux élytres durs protègent les ailes membraneuses de vol.',
            4: 'Ses élytres rouges forment un étui rigide au repos au-dessus des ailes postérieures.',
          },
          {
            1: 'Je suis l’amie des jardiniers !',
            2: 'Compte mes 7 jolis points noirs !',
            3: 'Coccinella septempunctata compte 6 pattes et 2 courtes antennes.',
            4: 'Coccinella septempunctata : insecte coléoptère auxiliaire précieux de la biodiversité.',
          },
        ],
        revealNote: {
          1: 'C’est la coccinelle toute rouge !',
          2: 'La coccinelle est un insecte (6 pattes et 2 antennes) avec une carapace rouge à 7 points.',
          3: 'Ses élytres rigides protègent ses vraies ailes transparentes.',
          4: 'Coccinella septempunctata : auxiliaire naturel des jardins et prairies.',
        },
      },
      {
        id: 'abeille',
        label: 'Abeille domestique',
        mediaId: 'animal-abeille',
        clues: [
          {
            1: 'Je vole près des fleurs bleues de lavande et je fais du miel.',
            2: 'Je suis un insecte couvert de petits poils dorés qui récolte le pollen des fleurs.',
            3: 'En passant de fleur en fleur, je transportes le pollen et j’aide les plantes à faire des fruits.',
            4: 'Insecte hyménoptère pollinisateur essentiel à la reproduction de nombreuses plantes à fleurs.',
          },
          {
            1: 'Mon corps porte des rayures brunes et dorées, et 4 petites ailes transparentes.',
            2: 'Sur mes pattes arrière, j’ai même des petites corbeilles pour ranger le pollen jaune !',
            3: 'Comme tous les insectes, je possède 6 pattes, 2 antennes et 3 parties du corps.',
            4: 'Mes 2 paires d’ailes membraneuses battent rapidement durant le butinage.',
          },
          {
            1: 'Je rentre ensuite à la ruche !',
            2: 'Je suis une travailleuse douce qu’il faut respecter sans l’écraser.',
            3: 'Apis mellifera vit en colonie organisée dans une ruche.',
            4: 'Apis mellifera est une espèce pollinisatrice sociale majeure.',
          },
        ],
        revealNote: {
          1: 'Oui ! C’est la petite abeille qui aide les fleurs !',
          2: 'L’abeille est un insecte pollinisateur à 6 pattes et 2 antennes.',
          3: 'Protéger les fleurs sauvages aide directement les abeilles et toute la biodiversité.',
          4: 'Apis mellifera : pollinisateur indispensable aux écosystèmes et aux cultures fruitières.',
        },
      },
      {
        id: 'libellule',
        label: 'Libellule sympétrum',
        mediaId: 'animal-libellule',
        clues: [
          {
            1: 'J’ai quatre grandes ailes transparentes comme du verre et de très gros yeux !',
            2: 'Je vole au-dessus des mares et je me pose au bout des tiges pour guetter.',
            3: 'Mon abdomen très long est fin comme une baguette rouge-brun.',
            4: 'Insecte odonate agile doté de deux paires d’ailes nervurées non repliables.',
          },
          {
            1: 'Je ne sais presque pas marcher loin, mais je suis une championne du vol !',
            2: 'Mes deux yeux énormes voient presque tout autour de ma tête.',
            3: 'J’ai 6 pattes dirigées vers l’avant pour attraper de petits moustiques en plein vol.',
            4: 'Ses six pattes thoraciques forment une corbeille de capture aérienne.',
          },
          {
            1: 'Mon jeune âge se passe sous l’eau avant de devenir adulte volant.',
            2: 'Ma larve vit dans l’étang puis grimpe sur un roseau pour muer une dernière fois.',
            3: 'Sympetrum striolatum possède deux minuscules antennes, 6 pattes et 4 ailes transparentes.',
            4: 'Sympetrum striolatum : odonate des zones humides à larve aquatique.',
          },
        ],
        revealNote: {
          1: 'Bien vu ! C’est la libellule aux 4 grandes ailes transparentes !',
          2: 'Avec ses 6 pattes, ses 2 courtes antennes et son corps en 3 parties, la libellule est un insecte.',
          3: 'Ses gros yeux composés et ses ailes indépendantes en font une excellente chasseuse d’air.',
          4: 'Sympetrum striolatum : insecte indicateur de la bonne qualité écologique des milieux humides.',
        },
      },
      {
        id: 'araignee',
        label: 'Araignée épeire',
        mediaId: 'animal-araignee',
        clues: [
          {
            1: 'Attention au piège : je tisse de jolis fils en roue, mais je ne suis PAS un insecte !',
            2: 'Compte bien mes pattes : j’en ai 8 au lieu de 6, et aucune antenne !',
            3: 'Mon corps n’est divisé qu’en deux parties (et non trois comme chez le phasme).',
            4: 'Arachnide tisseur reconnaissable à ses 4 paires de pattes et son corps en 2 tagmes.',
          },
          {
            1: 'J’ai un gros ventre rond décoré d’une petite croix blanche sur le dos.',
            2: 'Je n’ai ni ailes ni antennes ; j’attends patiemment sur ma toile.',
            3: 'Les arachnides comme moi capturent beaucoup de mouches et moustiques au jardin.',
            4: 'Araneus diadematus produit une soie résistante grâce à ses filières abdominales.',
          },
          {
            1: 'Je suis l’araignée épeire porte-croix !',
            2: 'Ne me confonds pas avec les insectes : 8 pattes = arachnide.',
            3: 'Comme les insectes, je mérite qu’on observe ma toile sans la détruire !',
            4: 'Araneus diadematus (classe des Arachnida, 8 pattes, 0 antenne).',
          },
        ],
        revealNote: {
          1: 'Exact ! C’est l’araignée — elle a 8 pattes, pas 6 !',
          2: 'L’araignée épeire est un arachnide (8 pattes, 0 antenne), jamais un insecte.',
          3: 'Compter les pattes (8 vs 6) permet toujours de distinguer araignée et insecte !',
          4: 'Araneus diadematus : arachnide précieux qui régule naturellement les populations de moustiques.',
        },
      },
      {
        id: 'escargot',
        label: 'Escargot Petit-gris',
        mediaId: 'animal-escargot',
        clues: [
          {
            1: 'Je porte ma maison en spirale sur le dos et je glisse tout doucement !',
            2: 'Je n’ai aucune patte : je me déplace avec un grand pied mou.',
            3: 'Je sors surtout quand il a plu, sinon je me rentre au frais dans ma coquille.',
            4: 'Mollusque gastéropode terrestre muni d’une coquille calcaire spiralée et dépourvu de pattes.',
          },
          {
            1: 'Mes deux yeux sont tout en haut de deux petits bâtonnets qui rentrent quand on les touche.',
            2: 'On voit mes 4 tentacules souples sur ma tête, mais je ne suis pas un insecte !',
            3: 'J’ai 0 patte et un corps mou sans carapace articulée.',
            4: 'Ses 4 tentacules rétractiles portent yeux et capteurs olfactifs.',
          },
          {
            1: 'J’aime beaucoup l’herbe humide après la pluie !',
            2: 'C’est moi l’escargot tout doux !',
            3: 'Cornu aspersum appartient à la famille des mollusques gastéropodes.',
            4: 'Cornu aspersum : mollusque dépourvu d’exosquelette articulé et de pattes.',
          },
        ],
        revealNote: {
          1: 'Bravo, c’est l’escargot dans sa jolie coquille !',
          2: 'Avec 0 patte et une coquille, l’escargot est un mollusque (et non un insecte).',
          3: 'Seuls les insectes ont 6 pattes et un squelette externe articulé !',
          4: 'Cornu aspersum : mollusque gastéropode commun des jardins humides.',
        },
      },
      {
        id: 'cloporte',
        label: 'Cloporte commun',
        mediaId: 'animal-cloporte',
        clues: [
          {
            1: 'Je vis sous les pierres et les feuilles mortes, et je sais me rouler en boule !',
            2: 'Mon dos porte plein de petites plaques grises articulées comme une armure.',
            3: 'Regarde bien sous mon ventre : j’ai 14 pattes (7 paires), bien plus que les insectes !',
            4: 'Animal détritivore humicole muni d’une carapace segmentée et de 14 pattes marcheuses.',
          },
          {
            1: 'Je ne suis pas un insecte ! Je suis de la famille des crabes mais j’habite sur terre !',
            2: 'En mangeant les vieilles feuilles mortes, je fabrique de la bonne terre pour les plantes.',
            3: 'Je respire grâce à de minuscules organes humides et suis en réalité un crustacé terrestre.',
            4: 'Armadillidium vulgare appartient à l’ordre des Isopodes (classe des Crustacés).',
          },
          {
            1: 'On m’appelle le cloporte !',
            2: 'Sous une bûche humide, si tu me touches doucement, je fais la petite bille grise.',
            3: 'Avec mes 14 pattes, je suis un crustacé, jamais un insecte !',
            4: 'Armadillidium vulgare : crustacé terrestre essentiel au recyclage de la litière végétale.',
          },
        ],
        revealNote: {
          1: 'Oui ! C’est le cloporte avec sa jolie armure grise !',
          2: 'Le cloporte a 14 pattes et fait partie de la famille des crustacés (comme les crabes) !',
          3: 'Attention : même petit dans le jardin, un cloporte (14 pattes) n’est pas un insecte !',
          4: 'Armadillidium vulgare : isopode détritivore très utile pour décomposer le bois et les feuilles mortes.',
        },
      },
    ],
    perLevel: {
      1: { roundCount: 3, choiceCount: 3, initialCluesVisible: 2 },
      2: { roundCount: 4, choiceCount: 3, initialCluesVisible: 1 },
      3: { roundCount: 5, choiceCount: 4, initialCluesVisible: 1 },
      4: { roundCount: 6, choiceCount: 4, initialCluesVisible: 1 },
    },
  },
});
