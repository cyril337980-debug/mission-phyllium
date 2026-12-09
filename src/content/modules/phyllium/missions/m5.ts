import { defineMission } from '@/core/content/define';

export const MISSION_5 = defineMission({
  id: 'm5-alimentation',
  number: 5,
  title: 'Que mange le phasme ?',
  mediaId: 'rameau-ronce',
  introAudioId: 'm5-intro',
  conclusionAudioId: 'm5-conclusion',
  discoveries: ['disc-regime-herbivore'],
  shortGoal: {
    1: 'Trouve les feuilles vertes que mange le phasme.',
    2: 'Découvre que le phasme est herbivore et choisit ses feuilles.',
    3: 'Identifie des végétaux adaptés (ronce, chêne, framboisier, goyavier) selon les espèces.',
    4: 'Distingue un régime phytophage sélectif et la notion de plantes hôtes selon les espèces.',
  },
  intro: {
    1: 'Miam ! Qu’est-ce que le phasme feuille aime manger ? Aide Mimo à choisir les bonnes feuilles !',
    2: 'Le phasme feuille ne mange jamais d’autres insectes : il est herbivore. Choisis les végétaux qu’il peut croquer !',
    3: 'Comme tous les phasmes, Phyllium philippinicum est herbivore. En élevage, il mange notamment de la ronce et du chêne, mais chaque espèce a ses plantes préférées !',
    4: 'Les phasmes sont exclusivement phytophages (herbivores). Si certaines espèces en élevage consomment de la ronce ou du chêne, leur régime dans la nature dépend strictement de l’espèce et du milieu.',
  },
  conclusion: {
    1: 'Miam ! Les feuilles bien vertes sont le repas préféré du phasme !',
    2: 'Bravo ! Tu sais maintenant que le phasme est un insecte herbivore.',
    3: 'Super travail ! Tu connais plusieurs feuilles adaptées et tu sais que l’alimentation dépend de chaque espèce.',
    4: 'Excellent ! Tu maîtrises le régime herbivore (phytophage) des phasmes et l’importance des plantes nourricières propres à chaque espèce.',
  },
  engine: 'choice',
  config: {
    ruleAudioId: 'm5-rule',
    ruleReminder: {
      1: 'Le phasme mange des feuilles vertes.',
      2: 'Le phasme est herbivore : il mange des feuilles adaptées (par exemple la ronce ou le chêne).',
      3: 'Tous les phasmes sont herbivores, mais chaque espèce consomme ses propres plantes (ronce ou chêne pour certaines espèces élevées en captivité).',
      4: 'Régime phytophage : ronce et chêne nourrissent certaines espèces comme Phyllium philippinicum en élevage, mais l’alimentation varie toujours selon l’espèce.',
    },
    rounds: [
      {
        id: 'round-ronce',
        promptAudioId: 'm5-round-ronce',
        prompt: {
          1: 'Que choisit le phasme pour son repas ?',
          2: 'Quelle nourriture convient à notre phasme feuille ?',
          3: 'Parmi ces images, quel végétal certaines espèces de phasmes d’élevage croquent-elles volontiers ?',
          4: 'Identifie une plante hôte classique utilisée en élevage pour Phyllium philippinicum.',
        },
        hint: {
          1: 'Cherche la branche avec de belles feuilles vertes dentelées.',
          2: 'Le phasme ne mange pas de pierres ni d’autres animaux : observe le rameau de ronce.',
          3: 'Observe les feuilles vertes dentelées de la ronce : elles ressemblent aussi au phasme !',
          4: 'Cherche Rubus fruticosus (la ronce), riche en limbe tendre sur lequel il se nourrit en captivité.',
        },
        scientificNote: {
          1: 'Les feuilles de ronce sont un repas apprécié de beaucoup de phasmes élevés.',
          2: 'En élevage, les feuilles de ronce restent vertes toute l’année pour nourrir les phasmes.',
          3: 'La ronce et le chêne sont de bons exemples pour certaines espèces élevées en captivité, mais toutes les espèces ne mangent pas la même plante.',
          4: 'Dans la nature aux Philippines, Phyllium philippinicum se nourrit de plantes forestières tropicales ; en captivité, il s’adapte très bien aux ronces et aux feuilles de chêne.',
        },
        optionIdsPerLevel: {
          1: ['opt-ronce', 'opt-galets'],
          2: ['opt-ronce', 'opt-galets', 'opt-pain'],
          3: ['opt-ronce', 'opt-galets', 'opt-fourmi'],
          4: ['opt-ronce', 'opt-galets', 'opt-fourmi', 'opt-pain'],
        },
        options: [
          {
            id: 'opt-ronce',
            label: 'Feuilles de ronce',
            mediaId: 'rameau-ronce',
            isCorrect: true,
            feedback: {
              1: 'Oui ! Le phasme grignote le bord des feuilles de ronce.',
              2: 'Exact ! Les feuilles de ronce sont parfaites pour nourrir un phasme herbivore.',
              3: 'Bravo ! La ronce (Rubus) nourrit de nombreux phasmes élevés en captivité.',
              4: 'Exact ! Rubus fruticosus est l’une des plantes nourricières de référence en élevage pour P. philippinicum.',
            },
          },
          {
            id: 'opt-galets',
            label: 'Des galets',
            mediaId: 'aliment-galets',
            isCorrect: false,
            feedback: {
              1: 'Oh non ! Les cailloux sont trop durs pour croquer.',
              2: 'Les galets sont des minéraux, pas des végétaux : un insecte herbivore ne peut pas les manger.',
              3: 'Les pierres ne nourrissent aucun phasme : cherche une plante feuillue !',
              4: 'Les galets minéraux ne contiennent aucune matière végétale consommable par un insecte phytophage.',
            },
          },
          {
            id: 'opt-pain',
            label: 'Du pain',
            mediaId: 'aliment-pain',
            isCorrect: false,
            feedback: {
              1: 'Non, le pain est pour nous, pas pour le phasme !',
              2: 'Le pain est un aliment cuit pour les humains, le phasme préfère les feuilles fraîches.',
              3: 'Les insectes herbivores ont besoin de feuilles vivantes et fraîches, jamais de pain.',
              4: 'Le pain transformé ne correspond pas au régime phytophage des phasmes.',
            },
          },
          {
            id: 'opt-fourmi',
            label: 'Une fourmi',
            mediaId: 'animal-fourmi',
            isCorrect: false,
            feedback: {
              2: 'Non ! Le phasme n’est pas carnivore : il ne mange pas d’autres insectes.',
              3: 'Le phasme est herbivore : il mange uniquement des plantes, jamais d’autres insectes comme les fourmis.',
              4: 'Les phasmes ne sont pas prédateurs : ils sont strictement phytophages et ne chassent pas d’autres insectes.',
            },
          },
        ],
      },
      {
        id: 'round-chene',
        promptAudioId: 'm5-round-chene',
        prompt: {
          1: 'Quel autre repas plaît au phasme ?',
          2: 'Choisis une autre feuille adaptée au phasme feuille.',
          3: 'Quel arbre propose des feuilles appréciées par Phyllium philippinicum en élevage ?',
          4: 'Parmi ces éléments de la forêt, lequel constitue une plante hôte adaptée ?',
        },
        hint: {
          1: 'Regarde les grandes feuilles vertes d’un arbre de la forêt.',
          2: 'Le phasme mange des feuilles, pas de champignons ni de pain.',
          3: 'Cherche les feuilles lobées du chêne ! Attention, le pin a des aiguilles très différentes.',
          4: 'Le chêne pédonculé (Quercus robur) possède des feuilles tendres consommées en élevage, contrairement aux conifères résineux.',
        },
        scientificNote: {
          1: 'Les jeunes feuilles de chêne plaisent beaucoup au printemps et en été.',
          2: 'Le chêne donne de belles feuilles vertes que le phasme grignote avec ses pièces buccales.',
          3: 'Les phasmes d’élevage comme Phyllium philippinicum mangent du chêne au printemps, mais le pin ou les champignons ne leur conviennent pas.',
          4: 'Tous les végétaux ne sont pas comestibles pour un phasme : la plupart des espèces refusent les résineux (comme le pin) et ne consomment pas de champignons.',
        },
        optionIdsPerLevel: {
          1: ['opt-chene', 'opt-pain'],
          2: ['opt-chene', 'opt-champignon', 'opt-pain'],
          3: ['opt-chene', 'opt-champignon', 'opt-pin'],
          4: ['opt-chene', 'opt-champignon', 'opt-pin', 'opt-galets'],
        },
        options: [
          {
            id: 'opt-chene',
            label: 'Feuilles de chêne',
            mediaId: 'rameau-chene',
            isCorrect: true,
            feedback: {
              1: 'Bravo ! Les feuilles de chêne font un très bon repas !',
              2: 'Super ! Les feuilles de chêne nourrissent très bien certaines espèces de phasmes.',
              3: 'Exact ! Les feuilles de chêne (Quercus) sont souvent données aux phasmes feuilles en élevage.',
              4: 'Tout juste ! Les feuilles de Quercus robur font partie des plantes hôtes appréciées en captivité.',
            },
          },
          {
            id: 'opt-champignon',
            label: 'Un champignon',
            mediaId: 'aliment-champignon',
            isCorrect: false,
            feedback: {
              2: 'Un champignon n’est pas une plante verte ! Le phasme cherche des feuilles.',
              3: 'Les champignons appartiennent à un autre règne du vivant : les phasmes ne les mangent pas.',
              4: 'Le phasme est phytophage (il broute des feuilles de plantes) et non mycophage.',
            },
          },
          {
            id: 'opt-pin',
            label: 'Des aiguilles de pin',
            mediaId: 'aliment-pin',
            isCorrect: false,
            feedback: {
              3: 'Les aiguilles de pin ont de la résine : ce phasme préfère de larges feuilles comme le chêne.',
              4: 'Attention : toutes les plantes ne conviennent pas ! Les feuilles résineuses du pin ne sont pas adaptées à Phyllium philippinicum.',
            },
          },
          {
            id: 'opt-pain',
            label: 'Du pain',
            mediaId: 'aliment-pain',
            isCorrect: false,
            feedback: {
              1: 'Non, cherche des feuilles d’arbre vertes !',
              2: 'Le pain est fabriqué pour les humains : le phasme veut de vraies feuilles fraîches.',
              4: 'Le pain ne fait pas partie du régime d’un insecte herbivore.',
            },
          },
          {
            id: 'opt-galets',
            label: 'Des galets',
            mediaId: 'aliment-galets',
            isCorrect: false,
            feedback: {
              4: 'Les galets sont des pierres minérales : aucune nourriture pour un herbivore.',
            },
          },
        ],
      },
      {
        id: 'round-framboisier',
        promptAudioId: 'm5-round-framboisier',
        prompt: {
          2: 'Le framboisier est de la même famille que la ronce ! Choisis ses feuilles vertes.',
          3: 'Quelle plante cousine de la ronce peut aussi nourrir un phasme feuille ?',
          4: 'Dans le groupe des Rosacées, sélectionne la plante cousine de la ronce utilisable comme substitut.',
        },
        hint: {
          2: 'Cherche les feuilles dentelées du framboisier avec ses fruits rouges.',
          3: 'Le framboisier (Rubus idaeus) porte des feuilles très proches de celles de la ronce.',
          4: 'Rubus idaeus (le framboisier) appartient au même genre que la ronce (Rubus fruticosus).',
        },
        scientificNote: {
          2: 'Le framboisier et le rosier non traité sont cousins de la ronce : leurs feuilles conviennent souvent aussi.',
          3: 'Selon les espèces de phasmes, les plantes nourricières varient ; le genre Rubus (ronce, framboisier) regroupe des espèces proches.',
          4: 'Connaître les familles botaniques aide les naturalistes à proposer des feuilles non traitées adaptées tout en respectant les besoins de chaque espèce.',
        },
        optionIdsPerLevel: {
          1: ['opt-framboisier', 'opt-pain'],
          2: ['opt-framboisier', 'opt-champignon', 'opt-galets'],
          3: ['opt-framboisier', 'opt-araignee', 'opt-pin', 'opt-galets'],
          4: ['opt-framboisier', 'opt-araignee', 'opt-pin', 'opt-champignon'],
        },
        options: [
          {
            id: 'opt-framboisier',
            label: 'Feuilles de framboisier',
            mediaId: 'plante-framboisier',
            isCorrect: true,
            feedback: {
              2: 'Oui ! Le phasme mange les feuilles du framboisier (et pas le fruit !).',
              3: 'Bien vu ! Le framboisier (Rubus idaeus) est très proche de la ronce.',
              4: 'Exact ! Les feuilles saines et non traitées de Rubus idaeus conviennent comme plante de substitution.',
            },
          },
          {
            id: 'opt-champignon',
            label: 'Un champignon',
            mediaId: 'aliment-champignon',
            isCorrect: false,
            feedback: {
              2: 'Ce n’est pas une feuille ! Cherche le buisson avec des feuilles vertes.',
              4: 'Les champignons ne sont pas des feuilles de plantes vasculaires.',
            },
          },
          {
            id: 'opt-galets',
            label: 'Des galets',
            mediaId: 'aliment-galets',
            isCorrect: false,
            feedback: {
              2: 'Les galets ne se mangent pas : cherche les feuilles vertes !',
              3: 'Rien de végétal ici : cherche la plante cousine de la ronce.',
            },
          },
          {
            id: 'opt-araignee',
            label: 'Une araignée',
            mediaId: 'animal-araignee',
            isCorrect: false,
            feedback: {
              3: 'Le phasme est herbivore : il ne mange jamais d’araignées ni d’autres animaux.',
              4: 'Un insecte phytophage ne consomme pas d’autres arthropodes.',
            },
          },
          {
            id: 'opt-pin',
            label: 'Des aiguilles de pin',
            mediaId: 'aliment-pin',
            isCorrect: false,
            feedback: {
              3: 'Les aiguilles de pin ne ressemblent pas à la ronce ! Cherche des feuilles dentelées.',
              4: 'Le pin est un conifère résineux inadapté, contrairement aux Rosacées comme Rubus idaeus.',
            },
          },
          {
            id: 'opt-pain',
            label: 'Du pain',
            mediaId: 'aliment-pain',
            isCorrect: false,
            feedback: {
              1: 'Non, le phasme mange des feuilles !',
            },
          },
        ],
      },
      {
        id: 'round-goyavier',
        promptAudioId: 'm5-round-goyavier',
        prompt: {
          3: 'Dans son milieu d’origine tropical, quel feuillage de goyavier convient aux phasmes feuilles ?',
          4: 'En zone tropicale, identifie une plante nourricière naturelle des Phylliidae : le goyavier.',
        },
        hint: {
          3: 'Observe ces belles feuilles vertes bien nervurées sur une branche lisse.',
          4: 'Cherche Psidium guajava : ses grandes feuilles ovales à nervures marquées rappellent même la forme du phasme feuille.',
        },
        scientificNote: {
          3: 'L’alimentation dépend toujours de l’espèce et du climat : certaines espèces mangent du goyavier, d’autres de la ronce ou du chêne.',
          4: 'Le régime alimentaire varie selon les espèces : aux Philippines, les Phyllium fréquentent les arbres feuillus tropicaux (dont Psidium guajava), alors qu’en Europe on utilise surtout ronce et chêne en captivité.',
        },
        optionIdsPerLevel: {
          1: ['opt-goyavier', 'opt-galets'],
          2: ['opt-goyavier', 'opt-pain', 'opt-galets'],
          3: ['opt-goyavier', 'opt-pin', 'opt-champignon', 'opt-pain'],
          4: ['opt-goyavier', 'opt-pin', 'opt-champignon', 'opt-fourmi'],
        },
        options: [
          {
            id: 'opt-goyavier',
            label: 'Feuilles de goyavier',
            mediaId: 'plante-goyavier',
            isCorrect: true,
            feedback: {
              3: 'Exact ! Les feuilles de goyavier (Psidium guajava) sont très appréciées dans les régions tropicales.',
              4: 'Parfait ! Psidium guajava illustre l’alimentation naturelle de nombreuses espèces de Phylliidae.',
            },
          },
          {
            id: 'opt-pin',
            label: 'Des aiguilles de pin',
            mediaId: 'aliment-pin',
            isCorrect: false,
            feedback: {
              3: 'Le pin est un arbre résineux inadapté aux phasmes feuilles tropicaux.',
              4: 'Le goyavier possède de larges feuilles nervurées, à l’opposé des aiguilles du pin.',
            },
          },
          {
            id: 'opt-champignon',
            label: 'Un champignon',
            mediaId: 'aliment-champignon',
            isCorrect: false,
            feedback: {
              3: 'Le phasme cherche des feuilles d’arbre fruitier tropical, pas un champignon.',
              4: 'Un champignon ne fournit pas les feuilles vertes nécessaires aux insectes herbivores.',
            },
          },
          {
            id: 'opt-pain',
            label: 'Du pain',
            mediaId: 'aliment-pain',
            isCorrect: false,
            feedback: {
              3: 'Le pain ne pousse pas dans la forêt tropicale : cherche le goyavier !',
            },
          },
          {
            id: 'opt-fourmi',
            label: 'Une fourmi',
            mediaId: 'animal-fourmi',
            isCorrect: false,
            feedback: {
              4: 'Un phasme est strictement herbivore : il ne mange aucun autre insecte.',
            },
          },
          {
            id: 'opt-galets',
            label: 'Des galets',
            mediaId: 'aliment-galets',
            isCorrect: false,
            feedback: {
              1: 'Ce sont des cailloux !',
              2: 'Les galets sont minéraux.',
            },
          },
        ],
      },
    ],
    perLevel: {
      1: { roundIds: ['round-ronce', 'round-chene'] },
      2: { roundIds: ['round-ronce', 'round-chene', 'round-framboisier'] },
      3: { roundIds: ['round-ronce', 'round-chene', 'round-framboisier', 'round-goyavier'] },
      4: { roundIds: ['round-ronce', 'round-chene', 'round-framboisier', 'round-goyavier'] },
    },
  },
});
