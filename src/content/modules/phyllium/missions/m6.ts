import { defineMission } from '@/core/content/define';

export const MISSION_6 = defineMission({
  id: 'm6-camouflage',
  number: 6,
  title: 'Le champion du camouflage',
  mediaId: 'milieu-feuillage-vert',
  introAudioId: 'm6-intro',
  conclusionAudioId: 'm6-conclusion',
  discoveries: ['disc-champion-camouflage'],
  shortGoal: {
    1: 'Choisis où le phasme vert se cache le mieux.',
    2: 'Découvre sa forme, sa couleur, ses nervures et trouve sa meilleure cachette.',
    3: 'Comprends comment son corps et ses mouvements imitant le vent trompent les prédateurs.',
    4: 'Analyse l’homotypie foliaire et l’adaptation à un habitat végétal précis.',
  },
  intro: {
    1: 'Le phasme est tout vert comme une feuille ! Découvre ses astuces puis aide-le à choisir la bonne cachette.',
    2: 'Comment le phasme feuille devient-il presque invisible ? Observe ses secrets puis place-le dans le meilleur décor.',
    3: 'Forme plate, couleur verte, nervures et balancement comme le vent : explore les secrets du mimétisme avant de tester plusieurs environnements.',
    4: 'Le mimétisme du phasme feuille associe morphologie (homotypie foliaire) et comportement adaptatif face à la prédation. Teste ses chances de passer inaperçu dans différents milieux !',
  },
  conclusion: {
    1: 'Bravo ! Dans les feuilles vertes, on ne voit presque plus le phasme !',
    2: 'Super ! Grâce à sa couleur, sa forme et ses nervures, le phasme se cache très bien dans les feuilles.',
    3: 'Bien joué ! En imitant une vraie feuille immobile ou bercée par le vent, le phasme échappe aux prédateurs.',
    4: 'Parfait ! Tu as compris que ce camouflage spécialisé fonctionne uniquement dans un milieu adapté à sa forme de feuille.',
  },
  engine: 'choice',
  config: {
    overlayInsect: true,
    ruleAudioId: 'm6-rule',
    ruleReminder: {
      1: 'Un phasme feuille vert se cache sur des feuilles vertes !',
      2: 'Le phasme se confond là où les couleurs et les formes ressemblent à des feuilles.',
      3: 'Pour tromper les prédateurs, un animal camouflé choisit un milieu assorti à sa couleur et à sa silhouette.',
      4: 'L’adaptation au milieu explique le mimétisme : un phasme feuille vert reste camouflé dans le feuillage, jamais sur de la roche ou de l’écorce nue.',
    },
    explorer: {
      instructionAudioId: 'm6-explore-instruction',
      instruction: {
        1: 'Touche les cartes pour découvrir les secrets du phasme feuille, puis appuie sur le coup de vent !',
        2: 'Observe comment le phasme imite une feuille et teste son mouvement dans le vent avant de chercher ses cachettes.',
        3: 'Explore les quatre clés du camouflage chez Phyllium philippinicum puis choisis ses meilleures cachettes.',
        4: 'Analyse les mécanismes morphologiques et comportementaux de l’homotypie foliaire avant la mise en situation.',
      },
      swayButtonLabel: 'Simuler un coup de vent',
      swayAudioId: 'm6-sway',
      swayCaption: {
        1: 'Quand le vent souffle, le phasme se balance doucement comme une vraie feuille !',
        2: 'Pour avancer sans se faire repérer, le phasme se balance doucement d’avant en arrière comme une feuille dans la brise.',
        3: 'En marchant ou au moindre souffle d’air, le phasme oscille doucement : ce mouvement mime le balancement naturel des feuilles dans le vent.',
        4: 'Le balancement saccadé (mouvement mimant le vent) brouille sa silhouette pour l’œil d’un prédateur qui repère surtout les déplacements continus.',
      },
      startButtonLabel: 'Tester les cachettes →',
      secretIdsPerLevel: {
        1: ['secret-forme', 'secret-couleur'],
        2: ['secret-forme', 'secret-couleur', 'secret-vent'],
        3: ['secret-forme', 'secret-couleur', 'secret-vent', 'secret-predateur'],
        4: ['secret-forme', 'secret-couleur', 'secret-vent', 'secret-predateur'],
      },
      secrets: [
        {
          id: 'secret-forme',
          title: 'Une forme plate de feuille',
          badge: 'Forme',
          audioId: 'm6-secret-forme',
          summary: {
            1: 'Son corps est tout plat comme une vraie feuille d’arbre.',
            2: 'Son corps large et plat imite le limbe d’une feuille, même ses pattes ont de petits lobes plats.',
            3: 'L’abdomen très aplati et les pattes élargies en folioles cassent la silhouette habituelle d’un insecte.',
            4: 'L’aplatissement dorso-ventral et les expansions foliaires des pattes créent une parfaite homotypie avec une feuille.',
          },
        },
        {
          id: 'secret-couleur',
          title: 'Vert et dessiné de nervures',
          badge: 'Couleur & nervures',
          audioId: 'm6-secret-couleur',
          summary: {
            1: 'Il est vert et porte des traits qui ressemblent à des veines de feuille.',
            2: 'Son vert tendre et les fines lignes de son dos imitent exactement les nervures d’une feuille.',
            3: 'Les nervures apparentes sur les élytres et de discrètes taches brunes imitent parfois une feuille légèrement abîmée.',
            4: 'La coloration cryptique et les fausses nervures (nervation alaire et tégumentaire) reproduisent la texture même du feuillage.',
          },
        },
        {
          id: 'secret-vent',
          title: 'Imiter le vent dans les feuilles',
          badge: 'Mouvement',
          audioId: 'm6-secret-vent',
          summary: {
            2: 'Quand il bouge, il se balance doucement comme une feuille poussée par le vent.',
            3: 'Il reste immobile le jour et adopte un balancement lent imitant les feuilles agitées par le vent.',
            4: 'Ce balancement mimant le vent camoufle ses rares déplacements dans la canopée en reproduisant l’oscillation du feuillage.',
          },
        },
        {
          id: 'secret-predateur',
          title: 'Échapper aux prédateurs',
          badge: 'Adaptation',
          audioId: 'm6-secret-predateur',
          summary: {
            3: 'Les oiseaux et lézards cherchent des insectes : si le phasme se confond avec le décor, il survit mieux !',
            4: 'Ce mimétisme est le fruit d’une adaptation évolutive à la prédation diurne : l’individu le mieux caché échappe aux prédateurs visuels.',
          },
        },
      ],
    },
    rounds: [
      {
        id: 'env-ronce',
        promptAudioId: 'm6-env-ronce',
        prompt: {
          1: 'Où le phasme feuille est-il le mieux caché ?',
          2: 'Choisis le décor où le phasme disparaît le mieux aux yeux d’un oiseau.',
          3: 'Dans quel environnement la forme plate et la couleur verte du phasme le cachent-elles le mieux ?',
          4: 'Quel milieu offre la meilleure protection contre la prédation pour Phyllium philippinicum ?',
        },
        hint: {
          1: 'Regarde où il y a des feuilles vertes comme lui !',
          2: 'Sur la neige toute blanche, on le verrait tout de suite. Cherche les feuilles vertes !',
          3: 'Compare le feuillage de ronce à la neige hivernale : où ses nervures vertes passent-elles inaperçues ?',
          4: 'Le camouflage exige une correspondance chromatique et morphologique avec la strate végétale.',
        },
        scientificNote: {
          1: 'Sur les ronces vertes, le phasme feuille ressemble aux vraies feuilles autour de lui.',
          2: 'Sur une branche de ronce verte, un oiseau confond très souvent le phasme avec une feuille !',
          3: 'Dans les feuilles de ronce, l’homotypie fonctionne : même forme, même couleur verte, mêmes nervures.',
          4: 'Sur un rameau feuillu, la ressemblance foliaire (couleur + contour + nervures) réduit fortement le repérage par les prédateurs.',
        },
        optionIdsPerLevel: {
          1: ['opt-env-ronce', 'opt-env-neige'],
          2: ['opt-env-ronce', 'opt-env-neige', 'opt-env-rocher'],
          3: ['opt-env-ronce', 'opt-env-neige', 'opt-env-rocher'],
          4: ['opt-env-ronce', 'opt-env-neige', 'opt-env-rocher', 'opt-env-sable'],
        },
        options: [
          {
            id: 'opt-env-ronce',
            label: 'Rameau de ronce vert',
            mediaId: 'rameau-ronce',
            isCorrect: true,
            feedback: {
              1: 'Parfait ! Sur les feuilles vertes de ronce, on ne le voit presque plus !',
              2: 'Bravo ! Vert sur vert, le phasme se confond complètement avec le rameau.',
              3: 'Exact ! Sur les ronces, sa silhouette plate et ses nervures se fondent dans le feuillage.',
              4: 'Juste ! Ce milieu foliaire vert correspond exactement au camouflage cryptique et à sa plante hôte.',
            },
          },
          {
            id: 'opt-env-neige',
            label: 'Champ de neige blanc',
            mediaId: 'milieu-neige',
            isCorrect: false,
            feedback: {
              1: 'Oh ! Tout vert sur la neige blanche, on le voit très vite !',
              2: 'Sur la neige blanche et froide, un insecte vert ressort tout de suite — et il fait trop froid pour lui.',
              3: 'Le contraste entre le vert du phasme et le blanc de la neige le rend immédiatement repérable.',
              4: 'Milieu totalement inadapté : aucun camouflage visuel ni conditions climatiques favorables.',
            },
          },
          {
            id: 'opt-env-rocher',
            label: 'Rocher gris nu',
            mediaId: 'milieu-rocher',
            isCorrect: false,
            feedback: {
              2: 'Sur la pierre grise, une grande feuille verte se voit tout de suite !',
              3: 'Un rocher gris ne porte pas de feuilles : un phasme feuille vert y attirerait l’attention.',
              4: 'Sur une surface minérale grise dépourvue de limbe végétal, l’homotypie foliaire ne protège plus l’animal.',
            },
          },
          {
            id: 'opt-env-sable',
            label: 'Sable doré',
            mediaId: 'milieu-sable',
            isCorrect: false,
            feedback: {
              4: 'Sur une dune de sable uniforme et claire, une silhouette foliaire verte devient très visible.',
            },
          },
        ],
      },
      {
        id: 'env-chene',
        promptAudioId: 'm6-env-chene',
        prompt: {
          1: 'Aide Mimo à retrouver une autre bonne cachette verte !',
          2: 'Quel est le meilleur endroit pour se reposer à l’abri des regards ?',
          3: 'Choisis un autre feuillage où le phasme peut se nourrir et rester discret.',
          4: 'Sélectionne le milieu permettant à la fois nutrition et dissimulation efficace.',
        },
        hint: {
          1: 'Évite le sable jaune : cherche le bel arbre vert !',
          2: 'Les dunes et la neige n’ont pas de feuilles vertes.',
          3: 'Cherche le rameau de chêne avec ses feuilles vertes lobées.',
          4: 'Associer camouflage vert et plante nourricière diminue les déplacements exposés.',
        },
        scientificNote: {
          1: 'Dans le chêne vert, le phasme feuille est bien caché.',
          2: 'Se cacher directement sur la plante que l’on mange évite d’avoir à traverser des endroits découverts !',
          3: 'Rester immobile sur sa plante hôte (comme le chêne) évite les déplacements dangereux face aux oiseaux.',
          4: 'Chez les phasmes feuilles, le choix du substrat vert combine alimentation phytophage et camouflage diurne maximal.',
        },
        optionIdsPerLevel: {
          1: ['opt-env-chene', 'opt-env-sable'],
          2: ['opt-env-chene', 'opt-env-sable', 'opt-env-neige'],
          3: ['opt-env-chene', 'opt-env-sable', 'opt-env-ecorce', 'opt-env-neige'],
          4: ['opt-env-chene', 'opt-env-sable', 'opt-env-ecorce', 'opt-env-rocher'],
        },
        options: [
          {
            id: 'opt-env-chene',
            label: 'Feuilles de chêne vertes',
            mediaId: 'rameau-chene',
            isCorrect: true,
            feedback: {
              1: 'Oui ! Dans ces feuilles vertes, il est bien caché !',
              2: 'Super ! Les feuilles vertes de chêne cachent sa couleur et sa forme plate.',
              3: 'Bravo ! Il se fond au milieu des feuilles de chêne sans même changer de branche.',
              4: 'Exact ! Ce rameau feuillu assure une excellente homotypie chromatique et morphologique.',
            },
          },
          {
            id: 'opt-env-sable',
            label: 'Dune de sable',
            mediaId: 'milieu-sable',
            isCorrect: false,
            feedback: {
              1: 'Sur le sable jaune, le phasme vert se voit tout de suite !',
              2: 'Pas de feuilles ici ! Un oiseau repérerait facilement une tache verte sur le sable.',
              3: 'Le sable sec n’offre ni feuilles à manger ni couleur verte pour se cacher.',
              4: 'Le désert sableux offre un contraste fort entre la cuticule verte et le substrat clair.',
            },
          },
          {
            id: 'opt-env-neige',
            label: 'Sol enneigé',
            mediaId: 'milieu-neige',
            isCorrect: false,
            feedback: {
              2: 'Tout blanc ! On repère le vert du phasme au premier coup d’œil.',
              3: 'Sur la neige, l’homotypie avec une feuille verte ne protège pas du tout.',
            },
          },
          {
            id: 'opt-env-ecorce',
            label: 'Écorce d’arbre brune',
            mediaId: 'milieu-ecorce',
            isCorrect: false,
            feedback: {
              3: 'L’écorce est brune et épaisse : c’est une cachette pour phasme bâton brun, pas pour un phasme feuille vert !',
              4: 'Sur une écorce brune nue, un phasme en forme de feuille verte attire le regard d’un prédateur.',
            },
          },
          {
            id: 'opt-env-rocher',
            label: 'Rocher gris',
            mediaId: 'milieu-rocher',
            isCorrect: false,
            feedback: {
              4: 'Le granite gris met en évidence le contour d’une feuille verte posée dessus.',
            },
          },
        ],
      },
      {
        id: 'env-sousbois',
        promptAudioId: 'm6-env-sousbois',
        prompt: {
          2: 'Où ce grand phasme vert est-il adapté à son milieu ?',
          3: 'Choisis le milieu naturel le plus proche de la forêt tropicale humide d’où vient Phyllium philippinicum.',
          4: 'Quel habitat permet au balancement foliaire de confondre l’insecte avec la végétation ambiante ?',
        },
        hint: {
          2: 'Cherche un vrai sous-bois rempli de larges feuilles vertes !',
          3: 'Compare un sous-bois plein de feuilles vertes à de la roche nue ou à du sable.',
          4: 'Un sous-bois dense et ombragé multiplie les formes de feuilles ovales identiques à son abdomen.',
        },
        scientificNote: {
          2: 'Dans un sous-bois très feuillu, il devient quasiment impossible de le retrouver du premier coup !',
          3: 'L’adaptation au milieu explique pourquoi le phasme feuille vit dans les buissons et forêts tropicales riches en larges feuilles.',
          4: 'La densité des feuilles aux nervures parallèles rend la détection visuelle par les oiseaux insectivores extrêmement difficile.',
        },
        optionIdsPerLevel: {
          1: ['opt-env-sousbois', 'opt-env-rocher'],
          2: ['opt-env-sousbois', 'opt-env-rocher', 'opt-env-sable'],
          3: ['opt-env-sousbois', 'opt-env-rocher', 'opt-env-sable', 'opt-env-neige'],
          4: ['opt-env-sousbois', 'opt-env-rocher', 'opt-env-sable', 'opt-env-ecorce'],
        },
        options: [
          {
            id: 'opt-env-sousbois',
            label: 'Sous-bois feuillu dense',
            mediaId: 'milieu-feuillage-vert',
            isCorrect: true,
            feedback: {
              2: 'Exact ! Au milieu de toutes ces feuilles vertes nervurées, il est roi du camouflage !',
              3: 'Parfait ! C’est au cœur d’une végétation dense de feuilles vertes que son mimétisme est le plus efficace.',
              4: 'Remarquable ! Forme, teinte verte, nervures et léger balancement se fondent totalement dans ce sous-bois.',
            },
          },
          {
            id: 'opt-env-rocher',
            label: 'Rocher minéral gris',
            mediaId: 'milieu-rocher',
            isCorrect: false,
            feedback: {
              2: 'Sur cette pierre grise, tout le monde le repère vite !',
              3: 'Pas de feuilles sur cette roche grise : son camouflage ne fonctionne pas ici.',
              4: 'Sur substrat minéral nu, l’homotypie foliaire devient contre-productive.',
            },
          },
          {
            id: 'opt-env-sable',
            label: 'Sable dunaire',
            mediaId: 'milieu-sable',
            isCorrect: false,
            feedback: {
              2: 'Il fait sec et tout est jaune sur le sable : pas de cachette verte ici.',
              3: 'Le sable jaune n’a ni feuillage ni abri pour un phasme feuille.',
              4: 'Le désert ne réunit ni l’humidité, ni la végétation hôte, ni la couleur de camouflage.',
            },
          },
          {
            id: 'opt-env-neige',
            label: 'Sol enneigé',
            mediaId: 'milieu-neige',
            isCorrect: false,
            feedback: {
              3: 'Trop blanc et trop froid : le phasme vert y serait immédiatement repéré.',
            },
          },
          {
            id: 'opt-env-ecorce',
            label: 'Écorce d’arbre brune',
            mediaId: 'milieu-ecorce',
            isCorrect: false,
            feedback: {
              4: 'Un tronc sans feuilles n’offre pas d’arrière-plan foliaire vert adapté au genre Phyllium.',
            },
          },
        ],
      },
      {
        id: 'env-ecorce',
        promptAudioId: 'm6-env-ecorce',
        prompt: {
          3: 'Attention : sur le tronc nu, le phasme feuille vert est très visible. Où doit-il se poser ?',
          4: 'Défis final : distingue le bon substrat foliaire nervuré d’une écorce, d’un rocher ou d’une dune.',
        },
        hint: {
          3: 'Un phasme bâton brun aime l’écorce, mais un phasme feuille vert cherche des feuilles nervurées !',
          4: 'Choisis les feuilles à nervures marquées (charme et hêtre) qui reproduisent exactement le motif du dos de P. philippinicum.',
        },
        scientificNote: {
          3: 'Chaque espèce s’adapte à sa cachette : les phasmes bâtons imitent des brindilles sur l’écorce, alors que les phasmes feuilles imitent les feuilles.',
          4: 'Dans la nature, certains phasmes miment les écorces ou les lichens, mais la famille des Phylliidae est spécialisée dans l’homotypie foliaire sur feuilles nervurées.',
        },
        optionIdsPerLevel: {
          1: ['opt-env-botanique', 'opt-env-ecorce'],
          2: ['opt-env-botanique', 'opt-env-ecorce', 'opt-env-rocher'],
          3: ['opt-env-botanique', 'opt-env-ecorce', 'opt-env-rocher', 'opt-env-neige'],
          4: ['opt-env-botanique', 'opt-env-ecorce', 'opt-env-rocher', 'opt-env-sable'],
        },
        options: [
          {
            id: 'opt-env-botanique',
            label: 'Feuillages nervurés verts',
            mediaId: 'rameau-botanique',
            isCorrect: true,
            feedback: {
              3: 'Bravo ! Regarde ces nervures : le phasme feuille porte le même dessin naturel !',
              4: 'Excellent ! Sur ces limbes verts à nervures obliques prononcées, l’homotypie atteint sa perfection.',
            },
          },
          {
            id: 'opt-env-ecorce',
            label: 'Écorce brune',
            mediaId: 'milieu-ecorce',
            isCorrect: false,
            feedback: {
              3: 'Sur l’écorce brune, un phasme bâton serait caché… mais notre phasme feuille vert reste bien visible !',
              4: 'L’écorce brune convient à des phasmes brindilles ou corticoles, pas à une feuille verte Phyllium.',
            },
          },
          {
            id: 'opt-env-rocher',
            label: 'Rocher gris',
            mediaId: 'milieu-rocher',
            isCorrect: false,
            feedback: {
              3: 'Une feuille verte posée toute seule sur un rocher gris se remarque tout de suite.',
              4: 'Sur la pierre granitique grise, le contraste de forme et de couleur trahit sa présence.',
            },
          },
          {
            id: 'opt-env-neige',
            label: 'Sol enneigé',
            mediaId: 'milieu-neige',
            isCorrect: false,
            feedback: {
              3: 'Sur la neige, la couleur verte ressort immédiatement.',
            },
          },
          {
            id: 'opt-env-sable',
            label: 'Sable doré',
            mediaId: 'milieu-sable',
            isCorrect: false,
            feedback: {
              4: 'Le sable clair uniforme expose immédiatement la silhouette verte d’un Phyllium.',
            },
          },
        ],
      },
    ],
    perLevel: {
      1: { roundIds: ['env-ronce', 'env-chene'] },
      2: { roundIds: ['env-ronce', 'env-chene', 'env-sousbois'] },
      3: { roundIds: ['env-ronce', 'env-chene', 'env-sousbois', 'env-ecorce'] },
      4: { roundIds: ['env-ronce', 'env-chene', 'env-sousbois', 'env-ecorce'] },
    },
  },
});
