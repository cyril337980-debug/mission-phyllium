import { defineMission } from '@/core/content/define';

export const MISSION_7 = defineMission({
  id: 'm7-male-femelle',
  number: 7,
  title: 'Mâle ou femelle ?',
  mediaId: 'phyllium-male',
  introAudioId: 'm7-intro',
  conclusionAudioId: 'm7-conclusion',
  discoveries: ['disc-male-femelle'],
  shortGoal: {
    1: 'Regarde les deux photos de phasme feuille et compare-les avec Mimo.',
    2: 'Observe la forme, les antennes et les ailes de la femelle et du mâle.',
    3: 'Compare les quatre différences entre mâle et femelle de Phyllium philippinicum.',
    4: 'Analyse le dimorphisme sexuel chez Phyllium philippinicum et sa variabilité selon les espèces.',
  },
  intro: {
    1: 'Chez les phasmes feuilles, le papa et la maman ne se ressemblent pas tout à fait ! Regarde bien les deux photos avec Mimo.',
    2: 'Observe côte à côte la femelle et le mâle de Phyllium philippinicum : forme, antennes et ailes, puis relève le défi d’observation !',
    3: 'Chez Phyllium philippinicum, mâle et femelle ont chacun leur silhouette, leur taille, leurs antennes et leurs ailes. Compare les deux photographies puis réponds aux questions.',
    4: 'Étudie le dimorphisme sexuel chez Phyllium philippinicum à partir de spécimens photographiés (silhouette, taille, antennes et ailes), en gardant en tête que ces traits varient selon les espèces.',
  },
  conclusion: {
    1: 'Bravo ! Tu as l’œil pour reconnaître la grande femelle et le mâle tout fin !',
    2: 'Super observation ! Tu sais reconnaître la femelle large et le mâle aux longues antennes.',
    3: 'Parfait ! Tu sais comparer la silhouette, la taille, les antennes et les ailes chez Phyllium philippinicum.',
    4: 'Excellent travail de naturaliste ! Tu maîtrises les critères du dimorphisme sexuel de cette espèce et sais qu’ils diffèrent d’une espèce à l’autre.',
  },
  engine: 'compare',
  config: {
    femaleLabel: 'Femelle adulte (Phyllium philippinicum)',
    femaleMediaId: 'phyllium-reference',
    maleLabel: 'Mâle adulte (Phyllium philippinicum)',
    maleMediaId: 'phyllium-male',
    exploreInstructionAudioId: 'm7-explore-instruction',
    exploreInstruction: {
      1: 'Regarde bien les deux photos, puis touche chaque étiquette pour voir la différence !',
      2: 'Touche un critère d’observation pour comparer la femelle et le mâle côte à côte.',
      3: 'Explore les quatre critères morphologiques ci-dessous avant de jouer au jeu des différences.',
      4: 'Inspecte les quatre critères comparatifs entre les deux sexes de Phyllium philippinicum avant d’entamer l’observation.',
    },
    speciesVariationAudioId: 'm7-variation',
    speciesVariationNote: {
      1: 'Attention : d’autres espèces de phasmes peuvent être différentes.',
      2: 'À retenir : cette comparaison concerne le phasme feuille Phyllium philippinicum. Chez d’autres espèces, cela peut changer !',
      3: 'Rigueur scientifique : ces critères décrivent Phyllium philippinicum (et beaucoup de phasmes feuilles), mais la taille, la forme et les ailes varient selon les espèces.',
      4: 'Précision taxonomique : ce dimorphisme sexuel caractérise Phyllium philippinicum et de nombreux Phylliidae, mais varie fortement selon les espèces de Phasmatodea (certaines espèces étant totalement aptères dans les deux sexes).',
    },
    traits: [
      {
        id: 'silhouette',
        label: 'La silhouette',
        audioId: 'm7-trait-silhouette',
        summary: {
          1: 'La femelle a un dos très large comme une grande feuille ; le mâle est plus fin.',
          2: 'La femelle est large et bien ronde comme une feuille ; le mâle a un corps plus étroit et allongé.',
          3: 'La femelle présente un abdomen très large en forme de feuille ; le mâle est beaucoup plus mince et élancé.',
          4: 'Dimorphisme de silhouette : l’abdomen de la femelle est largement foliacé, tandis que celui du mâle est nettement plus étroit et fuselé.',
        },
        femaleDetail: {
          1: 'Corps large comme une grande feuille.',
          2: 'Très large abdomen plat en forme de feuille.',
          3: 'Abdomen large et plat, silhouette massive de feuille.',
          4: 'Abdomen très élargi dorso-ventralement, bordé de larges lobes.',
        },
        maleDetail: {
          1: 'Corps mince et allongé.',
          2: 'Corps plus étroit, fin et léger.',
          3: 'Abdomen plus mince et plus allongé sur la branche.',
          4: 'Morphologie plus étroite et élancée, adaptée à une plus grande mobilité.',
        },
      },
      {
        id: 'taille',
        label: 'La taille générale',
        audioId: 'm7-trait-taille',
        summary: {
          2: 'La femelle adulte est nettement plus grande et plus lourde que le mâle.',
          3: 'À l’âge adulte, la femelle est visiblement plus grande et plus volumineuse que le mâle.',
          4: 'Différence de gabarit marquée : la femelle adulte atteint une taille nettement supérieure à celle du mâle adulte.',
        },
        femaleDetail: {
          2: 'Plus grande et plus imposante.',
          3: 'Plus grande que le mâle une fois adulte.',
          4: 'Plus grand gabarit général (abdomen portant les œufs).',
        },
        maleDetail: {
          2: 'Plus petit et beaucoup plus fin.',
          3: 'Plus petit et plus léger que la femelle.',
          4: 'Gabarit plus réduit et beaucoup plus léger.',
        },
      },
      {
        id: 'antennes',
        label: 'Les antennes',
        audioId: 'm7-trait-antennes',
        summary: {
          1: 'Le mâle a deux très longues antennes ; la femelle a de toutes petites antennes !',
          2: 'Observe la tête : le mâle porte deux longues antennes fines, la femelle en a de très courtes.',
          3: 'Les antennes du mâle sont très longues et souples pour détecter les phéromones, alors que celles de la femelle sont très courtes.',
          4: 'Net contraste antennaire : courtes et discrètes chez la femelle, longues et filiformes chez le mâle (rôle sensoriel accru pour localiser les femelles).',
        },
        femaleDetail: {
          1: 'Toutes petites antennes courtes.',
          2: 'Deux petites antennes très courtes devant la tête.',
          3: 'Antennes très courtes, discrètes entre les yeux.',
          4: 'Antennes courtes à peu d’articles, discrètes sur la capsule céphalique.',
        },
        maleDetail: {
          1: 'Deux grandes et longues antennes !',
          2: 'Deux très longues antennes fines devant sa tête.',
          3: 'Longues antennes allongées bien visibles devant la tête.',
          4: 'Longues antennes multi-articulées dirigées vers l’avant pour l’olfaction.',
        },
      },
      {
        id: 'ailes',
        label: 'Les ailes et le vol',
        audioId: 'm7-trait-ailes',
        summary: {
          1: 'Le mâle a de vraies ailes transparentes pour voler un peu ; la femelle ne vole pas.',
          2: 'La femelle a des ailes-feuilles courtes qui ne volent pas ; le mâle possède de longues ailes pour voleter.',
          3: 'Chez P. philippinicum, le mâle porte de longues ailes postérieures fonctionnelles et peut voleter, tandis que la femelle, lourde et sans ailes de vol, reste dans les branches.',
          4: 'Chez P. philippinicum, la femelle possède des élytres foliaires mais aucune aile postérieure de vol, alors que le mâle dispose d’ailes postérieures membraneuses lui permettant de voler.',
        },
        femaleDetail: {
          1: 'Ses ailes ressemblent à une feuille : elle ne vole pas.',
          2: 'Ses élytres imitent la feuille ; elle marche sur les branches.',
          3: 'Élytres foliacés protecteurs, sans ailes postérieures de vol.',
          4: 'Élytres imitant les nervures d’une feuille ; absence d’ailes de vol fonctionnelles.',
        },
        maleDetail: {
          1: 'Grandes ailes le long du dos pour faire de petits vols !',
          2: 'Longues ailes repliées sur le dos qui lui permettent de voler.',
          3: 'Ailes postérieures longues et translucides capables d’un vol léger.',
          4: 'Longues ailes postérieures translucides recouvrant l’abdomen, autorisant le vol.',
        },
      },
    ],
    challenges: [
      {
        id: 'q-silhouette',
        traitId: 'silhouette',
        promptAudioId: 'm7-q-silhouette',
        prompt: {
          1: 'Qui a le corps le plus large, comme une grande feuille ?',
          2: 'Lequel des deux a la silhouette la plus large et la plus plate ?',
          3: 'Chez Phyllium philippinicum, quel individu possède l’abdomen le plus large et arrondi ?',
          4: 'Quel individu présente une silhouette largement foliacée plutôt qu’élancée ?',
        },
        hint: {
          1: 'Regarde la photo de gauche : un grand corps bien large en forme de feuille.',
          2: 'Compare la largeur des deux corps sur les photos au-dessus.',
          3: 'Regarde la largeur de l’abdomen entre les deux photographies de référence.',
          4: 'L’abdomen large contient aussi le futur espace de formation des œufs : compare les silhouettes.',
        },
        choices: [
          {
            id: 'femelle',
            label: 'La femelle',
            isCorrect: true,
            feedback: {
              1: 'Bravo ! La femelle ressemble à une grande feuille bien large.',
              2: 'Exact ! La femelle possède un abdomen très large qui imite une feuille entière.',
              3: 'Bien vu ! La silhouette large en feuille caractérise la femelle adulte.',
              4: 'Tout juste ! La femelle adulte se distingue immédiatement par sa large silhouette foliacée.',
            },
          },
          {
            id: 'male',
            label: 'Le mâle',
            isCorrect: false,
            feedback: {
              1: 'Regarde à nouveau : le mâle est beaucoup plus mince !',
              2: 'Non, le mâle a une silhouette plus fine et étroite.',
              3: 'Observe bien la photo du mâle : son abdomen est beaucoup plus fin et allongé.',
              4: 'Le mâle adulte est nettement plus étroit et fuselé que la femelle.',
            },
          },
        ],
      },
      {
        id: 'q-antennes',
        traitId: 'antennes',
        promptAudioId: 'm7-q-antennes',
        prompt: {
          1: 'Qui porte deux très longues antennes devant la tête ?',
          2: 'Qui possède les antennes les plus longues ?',
          3: 'Quel sexe porte deux longues antennes fines pour repérer un partenaire ?',
          4: 'Quel adulte possède les antennes les plus allongées ?',
        },
        hint: {
          1: 'Regarde devant la tête sur les deux photos : on voit deux grands fils sur l’une d’elles !',
          2: 'Observe la tête du mâle posé sur la branche de ronce.',
          3: 'La femelle a des antennes minuscules ; regarde attentivement celles du mâle.',
          4: 'Compare le rapport entre la taille des antennes et la tête sur les deux clichés.',
        },
        choices: [
          {
            id: 'femelle',
            label: 'La femelle',
            isCorrect: false,
            feedback: {
              1: 'Non, les antennes de la femelle sont toutes courtes !',
              2: 'Regarde bien la tête de la femelle : ses antennes sont minuscules.',
              3: 'Chez la femelle de cette espèce, les antennes restent très courtes.',
              4: 'La femelle présente des antennes très courtes ; c’est le mâle qui porte de longues antennes sensorielles.',
            },
          },
          {
            id: 'male',
            label: 'Le mâle',
            isCorrect: true,
            feedback: {
              1: 'Oui ! Le mâle a deux très longues antennes bien visibles !',
              2: 'Exact ! Le mâle porte deux grandes antennes fines.',
              3: 'Bravo ! Les longues antennes du mâle l’aident à repérer les odeurs (phéromones) des femelles.',
              4: 'Exact ! Le mâle adulte présente de longues antennes sensorielles très développées.',
            },
          },
        ],
      },
      {
        id: 'q-ailes',
        traitId: 'ailes',
        promptAudioId: 'm7-q-ailes',
        prompt: {
          1: 'Qui peut s’envoler un peu grâce à ses longues ailes ?',
          2: 'Lequel des deux adultes possède des ailes capables de voler ?',
          3: 'Chez Phyllium philippinicum, qui possède de longues ailes postérieures fonctionnelles ?',
          4: 'Quel individu est pourvu d’ailes postérieures membraneuses autorisant le vol ?',
        },
        hint: {
          1: 'Celui qui est plus léger et mince porte de grandes ailes sur le dos.',
          2: 'La femelle est trop large et lourde pour voler : cherche celui qui a de fines ailes allongées.',
          3: 'Observe le dos du mâle adulte le long de son abdomen fin.',
          4: 'Chez P. philippinicum, seule la morphologie plus légère du mâle s’accompagne d’ailes postérieures de vol.',
        },
        choices: [
          {
            id: 'femelle',
            label: 'La femelle',
            isCorrect: false,
            feedback: {
              1: 'La femelle porte des feuilles sur son dos mais ne vole pas !',
              2: 'Non : chez cette espèce, les élytres de la femelle ne lui permettent pas de voler.',
              3: 'La femelle n’a pas d’ailes postérieures de vol : elle reste bien camouflée sur ses branches.',
              4: 'La femelle est lourde et aptère pour le vol actif ; ses élytres ne servent qu’au camouflage.',
            },
          },
          {
            id: 'male',
            label: 'Le mâle',
            isCorrect: true,
            feedback: {
              1: 'Bien vu ! Le mâle est tout léger et peut faire de petits vols.',
              2: 'Exact ! Le mâle possède de longues ailes qui l’aident à se déplacer d’arbre en arbre.',
              3: 'Parfait ! Le mâle adulte utilise ses longues ailes postérieures pour voler à la recherche d’une femelle.',
              4: 'Tout juste ! Les longues ailes postérieures translucides rendent le mâle capable de voler.',
            },
          },
        ],
      },
      {
        id: 'q-taille',
        traitId: 'taille',
        promptAudioId: 'm7-q-taille',
        prompt: {
          2: 'Qui est le plus grand et le plus massif à l’âge adulte ?',
          3: 'Chez Phyllium philippinicum, qui a la plus grande taille à l’âge adulte ?',
          4: 'En comparant les deux sexes adultes, lequel présente le gabarit le plus imposant ?',
        },
        hint: {
          2: 'Celle qui pondra les œufs a besoin d’un grand corps solide.',
          3: 'Compare le gabarit massif de la femelle à la finesse du mâle.',
          4: 'Chez la plupart des phasmes, la femelle porteuse d’œufs surpasse nettement le mâle en volume.',
        },
        choices: [
          {
            id: 'femelle',
            label: 'La femelle',
            isCorrect: true,
            feedback: {
              2: 'Oui ! La femelle adulte est nettement plus grande et plus large que le mâle.',
              3: 'Exact ! Comme chez presque tous les phasmes, la femelle adulte est plus grande que le mâle.',
              4: 'Parfait ! Ce fort écart de gabarit participe au dimorphisme sexuel de l’espèce.',
            },
          },
          {
            id: 'male',
            label: 'Le mâle',
            isCorrect: false,
            feedback: {
              2: 'Regarde encore : le mâle est plus petit et beaucoup plus menu.',
              3: 'Non, le mâle est nettement plus petit et plus léger que la femelle.',
              4: 'Le mâle reste plus petit et plus svelte afin de pouvoir voler plus aisément.',
            },
          },
        ],
      },
      {
        id: 'q-portrait-male',
        traitId: 'silhouette',
        promptAudioId: 'm7-q-portrait',
        prompt: {
          3: 'Tu observes un phasme de cette espèce qui est fin, avec de longues antennes et de grandes ailes : qui est-ce ?',
          4: 'Diagnostic rapide : corps élancé, longues antennes filiformes et ailes postérieures développées désignent…',
        },
        hint: {
          3: 'Relis trois indices : mince + longues antennes + ailes de vol.',
          4: 'Additionne les critères observés sur la fiche de droite.',
        },
        choices: [
          {
            id: 'femelle',
            label: 'La femelle adulte',
            isCorrect: false,
            feedback: {
              3: 'Attention : la femelle a des antennes courtes, un corps large et ne vole pas !',
              4: 'Non : la femelle cumule grande largeur foliaire, courtes antennes et absence d’ailes de vol.',
            },
          },
          {
            id: 'male',
            label: 'Le mâle adulte',
            isCorrect: true,
            feedback: {
              3: 'Bravo ! Tous ces indices décrivent exactement le mâle adulte de Phyllium philippinicum.',
              4: 'Exactement ! La combinaison de ces trois caractères identifie sans erreur le mâle adulte.',
            },
          },
        ],
      },
      {
        id: 'q-variabilite-especes',
        traitId: 'ailes',
        promptAudioId: 'm7-q-variabilite',
        prompt: {
          4: 'Ces quatre différences sont-elles toujours identiques chez TOUTES les espèces de phasmes du monde ?',
        },
        hint: {
          4: 'Relis l’encart de rigueur scientifique sous le comparateur : toutes les espèces se ressemblent-elles ?',
        },
        choices: [
          {
            id: 'oui-partout',
            label: 'Oui, tous les phasmes du monde ont exactement cette forme et ces ailes.',
            isCorrect: false,
            feedback: {
              4: 'Attention : l’ordre des Phasmatodea est très varié ! La présence d’ailes, la forme en feuille ou en brindille et les proportions changent selon les espèces.',
            },
          },
          {
            id: 'varie-selon-espece',
            label: 'Non : cela décrit Phyllium philippinicum (et de nombreux phasmes feuilles), mais varie selon les espèces.',
            isCorrect: true,
            feedback: {
              4: 'Parfaite rigueur scientifique ! Chez d’autres espèces de phasmes (bâtons, épineux…), mâles et femelles peuvent être tous deux sans ailes ou présenter d’autres tailles et silhouettes.',
            },
          },
          {
            id: 'aucune-difference',
            label: 'Il n’existe jamais aucune différence entre mâles et femelles chez les insectes.',
            isCorrect: false,
            feedback: {
              4: 'Au contraire : chez de nombreux insectes (papillons, phasmes, coléoptères), il existe un dimorphisme sexuel, mais ses caractéristiques varient d’une espèce à l’autre.',
            },
          },
        ],
      },
    ],
    perLevel: {
      1: {
        traitIds: ['silhouette', 'antennes'],
        challengeIds: ['q-silhouette', 'q-antennes', 'q-ailes'],
      },
      2: {
        traitIds: ['silhouette', 'antennes', 'ailes'],
        challengeIds: ['q-silhouette', 'q-antennes', 'q-ailes', 'q-taille'],
      },
      3: {
        traitIds: ['silhouette', 'taille', 'antennes', 'ailes'],
        challengeIds: ['q-silhouette', 'q-antennes', 'q-ailes', 'q-taille', 'q-portrait-male'],
      },
      4: {
        traitIds: ['silhouette', 'taille', 'antennes', 'ailes'],
        challengeIds: [
          'q-silhouette',
          'q-antennes',
          'q-ailes',
          'q-taille',
          'q-portrait-male',
          'q-variabilite-especes',
        ],
      },
    },
  },
});
