import { defineMission } from '@/core/content/define';

export const MISSION_8 = defineMission({
  id: 'm8-protection',
  number: 8,
  title: 'Je protège les insectes',
  mediaId: 'milieu-prairie',
  introAudioId: 'm8-intro',
  conclusionAudioId: 'm8-conclusion',
  discoveries: ['disc-proteger-insectes'],
  shortGoal: {
    1: 'Choisis les gestes doux pour respecter les petites bêtes.',
    2: 'Apprends comment observer, respecter et protéger les phasmes et les insectes.',
    3: 'Résous six situations concrètes pour devenir protecteur des insectes et de leurs habitats.',
    4: 'Prends les bonnes décisions éthiques et écologiques face aux insectes d’élevage et sauvages.',
  },
  intro: {
    1: 'Les phasmes et les insectes sont des êtres vivants fragiles ! Choisis avec Mimo les gestes gentils qui les protègent.',
    2: 'Comment agir en vrai ami de la nature quand on croise un phasme ou un insecte ? Choisis la meilleure réaction dans chaque situation !',
    3: 'Un bon naturaliste respecte toujours le vivant. À travers six situations concrètes, découvre comment observer, manipuler prudemment et préserver les insectes et leurs milieux.',
    4: 'La démarche scientifique s’accompagne d’éthique et de respect de la biodiversité. Analyse six cas pratiques : manipulation, mue, préservation des habitats et gestion responsable d’espèces d’élevage.',
  },
  conclusion: {
    1: 'Bravo ! Tu sais prendre soin des petites bêtes avec douceur et respect !',
    2: 'Merveilleux ! Tu connais les bons gestes pour protéger les phasmes et tous les insectes.',
    3: 'Félicitations ! Tu sais observer sans abîmer, protéger les habitats et agir de manière responsable.',
    4: 'Bravo ! Tu maîtrises toutes les règles de respect du vivant et de préservation de la biodiversité locale.',
  },
  engine: 'scenario',
  config: {
    ruleAudioId: 'm8-rule',
    ruleReminder: {
      1: 'On regarde avec les yeux et on reste doux avec toutes les petites bêtes.',
      2: 'Un naturaliste observe calmement, demande à un adulte avant de toucher et protège la nature.',
      3: 'Règle d’or : ne jamais blesser ni déranger, protéger les habitats et ne jamais relâcher un animal d’élevage.',
      4: 'Éthique du naturaliste : prudence et accord d’un adulte lors des observations, respect des phases de mue, défense des habitats et interdiction de relâcher des espèces exotiques.',
    },
    situations: [
      {
        id: 'sit-observer',
        title: 'Observer sans déranger',
        badge: 'Geste 1 · Observation',
        mediaId: 'phyllium-reference',
        promptAudioId: 'm8-sit-observer',
        situation: {
          1: 'Tu vois un phasme tranquille sur sa feuille. Que fais-tu ?',
          2: 'Un phasme feuille se repose tranquillement sur son rameau. Comment l’observer ?',
          3: 'Pendant la journée, un phasme reste parfaitement immobile pour économiser son énergie et se camoufler. Quel comportement adopter ?',
          4: 'Lors d’une séance d’observation en classe ou au jardin, tu repères un insecte calme et immobile. Quelle attitude scientifique choisir ?',
        },
        hint: {
          1: 'Les yeux voient très bien sans secouer ni faire de bruit !',
          2: 'Secouer la branche effraierait l’insecte qui essaie de rester calme.',
          3: 'Un vrai observateur regarde doucement sans secouer le feuillage ni crier près de lui.',
          4: 'Éviter toute vibration inutile du support permet d’observer un comportement naturel sans stress.',
        },
        takeaway: {
          1: 'Je regarde calmement avec les yeux sans secouer la feuille.',
          2: 'On observe le vivant dans le calme, sans faire de bruit et sans secouer la plante.',
          3: 'Observer sans déranger permet à l’insecte de garder ses habitudes naturelles.',
          4: 'L’observation silencieuse et sans contact respecte le rythme biologique de l’animal.',
        },
        optionIdsPerLevel: {
          1: ['obs-calme', 'obs-secouer'],
          2: ['obs-calme', 'obs-secouer', 'obs-taper'],
          3: ['obs-calme', 'obs-secouer', 'obs-taper'],
          4: ['obs-calme', 'obs-secouer', 'obs-taper'],
        },
        options: [
          {
            id: 'obs-calme',
            label: 'Je m’approche doucement et je l’observe avec les yeux sans bouger sa branche.',
            isRespectful: true,
            feedback: {
              1: 'Oui ! Comme ça il n’a pas peur et tu peux bien admirer ses six pattes.',
              2: 'Bravo ! En restant calme sans secouer la branche, tu le laisses tranquille et tu vois tout.',
              3: 'Parfait ! C’est l’attitude d’un véritable naturaliste patient et attentif.',
              4: 'Exact ! L’immobilité et le silence évitent de déclencher une réaction de fuite ou de stress.',
            },
          },
          {
            id: 'obs-secouer',
            label: 'Je secoue très fort la branche pour qu’il se mette à bouger.',
            isRespectful: false,
            feedback: {
              1: 'Oh non ! Si on secoue fort, le phasme a peur et risque de tomber.',
              2: 'Secouer sa branche le stresse inutilement et pourrait le faire chuter ou se blesser.',
              3: 'À éviter : secouer le support perturbe l’animal et peut endommager ses fines pattes.',
              4: 'Une perturbation mécanique brutale met l’insecte en état d’alerte ou provoque une chute dangereuse.',
            },
          },
          {
            id: 'obs-taper',
            label: 'Je tapote sur la paroi ou les feuilles pour le réveiller.',
            isRespectful: false,
            feedback: {
              2: 'Tapoter fait beaucoup de bruit et de vibrations : les insectes préfèrent la tranquillité.',
              3: 'Les insectes ressentent fort les vibrations ! Il vaut mieux observer patiemment.',
              4: 'Les vibrations répétées désorientent les organes sensoriels des insectes sans aucun bénéfice pédagogique.',
            },
          },
        ],
      },
      {
        id: 'sit-manipuler',
        title: 'Prendre soin lors de l’observation en classe',
        badge: 'Geste 2 · Prudence',
        mediaId: 'phyllium-jeune',
        promptAudioId: 'm8-sit-manipuler',
        situation: {
          1: 'Un joli petit phasme est posé sur la table d’atelier. Que dois-tu faire ?',
          2: 'Lors d’un atelier nature, tu aimerais voir un phasme de plus près dans ta main. Que fais-tu d’abord ?',
          3: 'Un enseignant te montre un phasme d’atelier. Comment savoir si et comment on peut le manipuler sans danger ?',
          4: 'Lors d’une animation pédagogique avec spécimens d’élevage, quelle règle encadre la manipulation ?',
        },
        hint: {
          1: 'Demande d’abord la permission à l’adulte !',
          2: 'Il faut toujours l’accord d’un adulte et poser sa main bien à plat sans serrer.',
          3: 'On ne saisit jamais un insecte tout seul : l’adulte donne son accord et montre comment le laisser marcher sur une main plate.',
          4: 'Seul l’adulte responsable juge si l’animal peut être manipulé (jamais de préhension entre les doigts).',
        },
        takeaway: {
          1: 'Je demande toujours à un adulte avant de toucher et je garde la main ouverte.',
          2: 'On ne prend jamais un phasme tout seul : uniquement avec l’accord d’un adulte et une grande douceur.',
          3: 'Manipulation uniquement avec autorisation d’un adulte : laisser l’insecte marcher sur une main ouverte, sans jamais le serrer.',
          4: 'Toute manipulation exceptionnelle requiert l’autorisation explicite d’un adulte et des gestes doux sans compression ni hauteur excessive.',
        },
        optionIdsPerLevel: {
          1: ['man-adulte', 'man-seul'],
          2: ['man-adulte', 'man-seul', 'man-serrer'],
          3: ['man-adulte', 'man-seul', 'man-serrer'],
          4: ['man-adulte', 'man-seul', 'man-serrer'],
        },
        options: [
          {
            id: 'man-adulte',
            label: 'Je demande l’autorisation à l’adulte ; s’il dit oui, je tends ma main ouverte et immobile avec douceur.',
            isRespectful: true,
            feedback: {
              1: 'Super ! Demander à un adulte et garder la main douce protège le petit phasme.',
              2: 'Parfait ! Avec l’aide de l’adulte et la main ouverte à plat, le phasme est en sécurité.',
              3: 'Exact ! On le laisse monter doucement de lui-même sur la main sans jamais l’attraper par le corps.',
              4: 'Tout juste ! La supervision de l’adulte et l’absence de contrainte physique assurent la sécurité du spécimen.',
            },
          },
          {
            id: 'man-seul',
            label: 'Je l’attrape vite tout seul pendant que personne ne regarde.',
            isRespectful: false,
            feedback: {
              1: 'Attention ! Il vaut toujours mieux demander d’abord à un adulte qui sait comment faire.',
              2: 'Attraper un animal sans autorisation risque de le blesser ou de le faire tomber.',
              3: 'Jamais seul ! Les phasmes sont très fragiles : demande toujours l’accord d’un adulte présent.',
              4: 'Une manipulation non encadrée expose l’animal à des chutes ou à une pression involontaire.',
            },
          },
          {
            id: 'man-serrer',
            label: 'Je le pince entre deux doigts pour qu’il ne parte pas.',
            isRespectful: false,
            feedback: {
              2: 'Aïe ! Pincer un si petit corps peut le blesser gravement.',
              3: 'Ne pince jamais un insecte : sa carapace est fine et ses pattes peuvent se casser.',
              4: 'Pincer ou retenir le thorax ou l’abdomen entre les doigts risque d’écraser les organes ou de briser l’exosquelette.',
            },
          },
        ],
      },
      {
        id: 'sit-pattes-mue',
        title: 'Respecter sa fragilité et ses mues',
        badge: 'Geste 3 · Délicatesse',
        mediaId: 'phyllium-mue',
        promptAudioId: 'm8-sit-pattes',
        situation: {
          2: 'Le phasme est accroché très fort par ses pattes à une feuille, ou est en train de changer de peau (mue). Que faut-il faire ?',
          3: 'Un phasme s’accroche fermement avec les griffes de ses pattes, ou commence à sortir de son ancienne carapace. Comment agir ?',
          4: 'Un juvénile reste immobile, suspendu sous sa cuticule fendue pendant une mue, ou s’agrippe à une tige. Que dois-tu éviter absolument ?',
        },
        hint: {
          2: 'Ses pattes et ses ailes sont très fragiles : il ne faut jamais tirer dessus !',
          3: 'On ne tire jamais sur les pattes ni sur les ailes, et on laisse le phasme tranquille pendant la mue.',
          4: 'Tirer sur un insecte agrippé peut arracher ses pattes ou briser ses ailes ; pendant la mue, sa nouvelle cuticule est encore molle.',
        },
        takeaway: {
          2: 'Je ne tire jamais sur ses pattes ou ses ailes, et je le laisse au calme quand il mue.',
          3: 'Ne jamais tirer ni arracher pattes ou ailes : s’il est accroché ou en train de muer, on attend calmement.',
          4: 'Interdiction formelle de tirer sur les pattes ou les ailes ; pendant la mue, aucun contact car l’animal est extrêmement vulnérable.',
        },
        optionIdsPerLevel: {
          1: ['pat-respect', 'pat-tirer'],
          2: ['pat-respect', 'pat-tirer', 'pat-aider-mue'],
          3: ['pat-respect', 'pat-tirer', 'pat-aider-mue'],
          4: ['pat-respect', 'pat-tirer', 'pat-aider-mue'],
        },
        options: [
          {
            id: 'pat-respect',
            label: 'Je ne tire jamais sur ses pattes ni sur ses ailes, et je le laisse finir sa mue sans le toucher.',
            isRespectful: true,
            feedback: {
              2: 'Bravo ! En lui laissant du temps et du calme, il garde toutes ses pattes en pleine forme.',
              3: 'Parfait ! C’est exactement comme ça qu’il peut sortir de sa mue sans se blesser.',
              4: 'Exact ! Sa cuticule fraîchement exuviée durcira sans malformation et ses appendices resteront intacts.',
            },
          },
          {
            id: 'pat-tirer',
            label: 'Je tire un petit coup sur ses pattes ou ses ailes pour le décrocher vite.',
            isRespectful: false,
            feedback: {
              2: 'Non ! Ses pattes et ses ailes sont si fines qu’elles pourraient s’arracher !',
              3: 'À éviter absolument : tirer sur une patte ou une aile arracherait ou briserait le membre.',
              4: 'Tirer sur les pattes ou les ailes provoque l’arrachement (autotomie ou fracture grave) du membre.',
            },
          },
          {
            id: 'pat-aider-mue',
            label: 'J’essaie d’arracher moi-même son ancienne peau pendant la mue.',
            isRespectful: false,
            feedback: {
              2: 'Surtout pas ! Sa nouvelle peau toute neuve dessous est molle : il sait le faire tout seul.',
              3: 'Il ne faut jamais toucher un phasme en pleine mue : son nouveau corps est encore mou et se blesserait.',
              4: 'Intervenir mécaniquement pendant l’exuviation déchire ou déforme la cuticule encore molle et humide.',
            },
          },
        ],
      },
      {
        id: 'sit-habitats',
        title: 'Préserver les habitats naturels',
        badge: 'Geste 4 · Habitat',
        mediaId: 'milieu-prairie',
        promptAudioId: 'm8-sit-habitats',
        situation: {
          2: 'Au jardin ou dans le parc, où vivent et mangent les insectes sauvages ? Que faire pour les aider ?',
          3: 'Les insectes ont besoin de fleurs, de haies et de feuilles au sol pour vivre. Quel geste protège le mieux leur habitat ?',
          4: 'La disparition des insectes est liée à la perte de leurs milieux et aux produits chimiques. Quelle action concrète favorise leur habitat ?',
        },
        hint: {
          2: 'Les insectes aiment les coins sauvages avec des fleurs, des arbustes et sans produits dangereux.',
          3: 'Préserver des herbes sauvages, des haies et ne pas mettre de produits chimiques aide tous les insectes.',
          4: 'Conserver des bandes fleuries, des haies diversifiées et bannir les pesticides permet aux chaînes alimentaires de se maintenir.',
        },
        takeaway: {
          2: 'Je laisse des coins de fleurs, de feuilles et de haies sans produits chimiques pour abriter les insectes.',
          3: 'Protéger les haies, les prairies fleuries et éviter les pesticides préserve la maison de milliers d’insectes.',
          4: 'Préserver les habitats naturels (haies, litière, flore locale, zéro pesticide) est indispensable au maintien de la biodiversité.',
        },
        optionIdsPerLevel: {
          1: ['hab-preserver', 'hab-raser'],
          2: ['hab-preserver', 'hab-raser', 'hab-pesticide'],
          3: ['hab-preserver', 'hab-raser', 'hab-pesticide'],
          4: ['hab-preserver', 'hab-raser', 'hab-pesticide'],
        },
        options: [
          {
            id: 'hab-preserver',
            label: 'Garder des haies, des fleurs sauvages et des feuilles au sol, sans aucun produit chimique.',
            isRespectful: true,
            feedback: {
              2: 'Oui ! Dans les fleurs et sous les feuilles, plein d’insectes trouvent de quoi manger et s’abriter.',
              3: 'Bravo ! Haies, fleurs et feuilles mortes sont de vrais refuges et garde-manger pour la petite faune.',
              4: 'Parfait ! Un jardin ou un paysage riche en micro-habitats non traités soutient toute la biodiversité locale.',
            },
          },
          {
            id: 'hab-raser',
            label: 'Tout couper à ras et enlever chaque fleur sauvage et chaque tas de feuilles.',
            isRespectful: false,
            feedback: {
              2: 'Si on enlève toutes les fleurs et les buissons, les insectes n’ont plus de maison !',
              3: 'Sans plantes variées ni abris, les insectes herbivores et pollinisateurs ne peuvent plus se nourrir ni se cacher.',
              4: 'L’uniformisation des espaces verts supprime les plantes hôtes, les sites de ponte et les zones d’hivernage.',
            },
          },
          {
            id: 'hab-pesticide',
            label: 'Pulvériser des produits chimiques insecticides sur toutes les plantes du jardin.',
            isRespectful: false,
            feedback: {
              2: 'Les produits chimiques empoisonnent aussi les gentils insectes comme les abeilles et coccinelles.',
              3: 'Les insecticides tuent sans distinction les abeilles, papillons, coccinelles et leurs prédateurs oiseaux.',
              4: 'Les pesticides perturbent gravement les populations d’insectes non cibles et contaminent toute la chaîne écologique.',
            },
          },
        ],
      },
      {
        id: 'sit-ne-pas-relacher',
        title: 'Ne jamais relâcher un phasme d’élevage dans la nature',
        badge: 'Geste 5 · Espèces d’élevage',
        mediaId: 'milieu-foret-temperee',
        promptAudioId: 'm8-sit-relacher',
        situation: {
          3: 'Des élèves ont élevé des phasmes feuilles tropicaux en classe. À la fin de l’année, peut-on les déposer en liberté dans la forêt voisine ?',
          4: 'À l’issue d’un élevage pédagogique de Phyllium philippinicum (espèce des Philippines), quelqu’un propose de « libérer » les phasmes dans une forêt européenne. Quelle est la bonne décision ?',
        },
        hint: {
          3: 'Phyllium philippinicum vient des forêts tropicales des Philippines : jamais dans notre nature !',
          4: 'Une espèce élevée en captivité (et d’origine tropicale) ne doit jamais être introduite dans un milieu naturel extérieur.',
        },
        takeaway: {
          3: 'On ne relâche jamais des phasmes d’élevage dans la nature : on s’en occupe en terrarium ou on les confie à un autre élevage autorisé.',
          4: 'Ne jamais relâcher d’espèces d’élevage dans la nature : risque de souffrance due au climat inadapté ou de déséquilibre écologique en cas d’acclimatation d’espèces exotiques.',
        },
        optionIdsPerLevel: {
          1: ['rel-garder', 'rel-foret'],
          2: ['rel-garder', 'rel-foret', 'rel-parc'],
          3: ['rel-garder', 'rel-foret', 'rel-parc'],
          4: ['rel-garder', 'rel-foret', 'rel-parc'],
        },
        options: [
          {
            id: 'rel-garder',
            label: 'Jamais dans la nature ! On les garde avec soin dans l’élevage ou on les confie à une école ou un passionné.',
            isRespectful: true,
            feedback: {
              3: 'Exact ! Les phasmes d’élevage des Philippines doivent rester en élevage adapté et ne jamais être relâchés dehors.',
              4: 'Décision exemplaire ! Respecter la frontière entre élevage pédagogique et écosystèmes naturels protège autant ces animaux que la biodiversité locale.',
            },
          },
          {
            id: 'rel-foret',
            label: 'Oui, on peut les poser dans la forêt pour qu’ils soient libres comme nos insectes locaux.',
            isRespectful: false,
            feedback: {
              3: 'Attention : cette espèce vient des Philippines tropicales ! Chez nous, le froid les tuerait ou, pour d’autres espèces, elles pourraient perturber la faune locale.',
              4: 'Erreur écologique : relâcher des insectes d’élevage ou exotiques est interdit et risqué (inadaptation climatique fatale ou introduction potentiellement invasive selon l’espèce).',
            },
          },
          {
            id: 'rel-parc',
            label: 'On les lâche discrètement dans un parc public ou un buisson du jardin.',
            isRespectful: false,
            feedback: {
              3: 'Même dans un jardin, ce n’est pas son milieu d’origine ! Il ne faut jamais relâcher d’animaux d’élevage.',
              4: 'Un parc ou jardin reste un écosystème ouvert : tout spécimen d’élevage doit impérativement demeurer en enceinte d’élevage sécurisée.',
            },
          },
        ],
      },
      {
        id: 'sit-impressionnants',
        title: 'Respecter même ceux qui impressionnent',
        badge: 'Geste 6 · Respect de tous',
        mediaId: 'animal-araignee',
        promptAudioId: 'm8-sit-impressionnants',
        situation: {
          1: 'Tu vois dans la maison une grosse araignée ou un scarabée qui impressionne un peu. Que fais-tu ?',
          2: 'Une grande araignée ou un insecte impressionnant se promène sur le mur. Comment réagir avec respect ?',
          3: 'Même si une grosse araignée, un scarabée cornu ou un mille-pattes impressionne, il est utile à l’équilibre du jardin. Que faire s’il est entré à l’intérieur ?',
          4: 'Chaque arthropode (insectes, araignées, myriapodes) joue un rôle écologique clé. Face à un animal qui impressionne ou fait un peu peur, quelle réaction privilégier ?',
        },
        hint: {
          1: 'Même quand une petite bête fait un peu peur, on ne lui fait pas mal : appelle un adulte !',
          2: 'On peut la laisser tranquille ou demander à un adulte de la sortir dehors dans un verre avec un carton.',
          3: 'La technique douce du verre et d’une feuille glissée dessous (avec un adulte) remet l’animal dehors sans le blesser.',
          4: 'Écraser supprime un maillon utile (prédateur de moustiques ou décomposeur) : remettre à l’extérieur avec douceur ou observer à distance respecte sa vie.',
        },
        takeaway: {
          1: 'Même si une petite bête m’impressionne, je ne l’écrase pas !',
          2: 'Les insectes et araignées sont utiles : s’ils nous impressionnent, un adulte les raccompagne doucement dehors.',
          3: 'Respecter tous les insectes et petites bêtes, même impressionnants : chacun a un rôle précieux dans la nature.',
          4: 'Le respect du vivant vaut pour toutes les espèces, qu’elles paraissent mignonnes ou impressionnantes, car chacune participe aux équilibres naturels.',
        },
        optionIdsPerLevel: {
          1: ['imp-raccompagner', 'imp-ecraser'],
          2: ['imp-raccompagner', 'imp-ecraser', 'imp-crier'],
          3: ['imp-raccompagner', 'imp-ecraser', 'imp-attraper-mains'],
          4: ['imp-raccompagner', 'imp-ecraser', 'imp-attraper-mains'],
        },
        options: [
          {
            id: 'imp-raccompagner',
            label: 'Je reste calme, je ne l’écrase pas et un adulte peut la remettre doucement dehors avec un verre.',
            isRespectful: true,
            feedback: {
              1: 'Bravo ! Tu as du cœur et tu respectes toutes les petites bêtes, même les plus grandes.',
              2: 'Super réflexe ! Dehors dans le jardin, cette araignée mangera plein de petits moustiques.',
              3: 'Parfait ! C’est un geste courageux et respectueux de la biodiversité.',
              4: 'Exemplaire ! La remise en extérieur douce protège un prédateur auxiliaire essentiel et enseigne le calme.',
            },
          },
          {
            id: 'imp-ecraser',
            label: 'Je prends une chaussure pour l’écraser aussitôt.',
            isRespectful: false,
            feedback: {
              1: 'Oh non, elle n’est pas méchante : on ne fait pas mal aux animaux juste parce qu’ils impressionnent.',
              2: 'Écraser une petite bête parce qu’elle fait peur supprime un animal très utile dans le jardin.',
              3: 'À éviter : même si un insecte ou une araignée impressionne, il a sa place dans la nature.',
              4: 'Détruire un arthropode par crainte prive l’écosystème d’un pollinisateur, prédateur auxiliaire ou décomposeur précieux.',
            },
          },
          {
            id: 'imp-crier',
            label: 'Je lui lance un jouet dessus pour qu’elle s’en aille.',
            isRespectful: false,
            feedback: {
              2: 'Lancer quelque chose pourrait blesser l’animal : mieux vaut demander à un adulte de la guider dehors sans mal.',
            },
          },
          {
            id: 'imp-attraper-mains',
            label: 'J’essaie de la prendre brusquement à mains nues alors que je ne la connais pas.',
            isRespectful: false,
            feedback: {
              3: 'Mieux vaut appeler un adulte et utiliser un verre et un morceau de carton : ni toi ni l’animal ne risquez rien !',
              4: 'Saisir brutalement un spécimen inconnu peut blesser l’animal (et occasionnellement provoquer une morsure défensive) : l’utilisation d’un récipient avec un adulte est la méthode sûre.',
            },
          },
        ],
      },
    ],
    perLevel: {
      1: { situationIds: ['sit-observer', 'sit-manipuler', 'sit-impressionnants'] },
      2: {
        situationIds: [
          'sit-observer',
          'sit-manipuler',
          'sit-pattes-mue',
          'sit-habitats',
          'sit-impressionnants',
        ],
      },
      3: {
        situationIds: [
          'sit-observer',
          'sit-manipuler',
          'sit-pattes-mue',
          'sit-habitats',
          'sit-ne-pas-relacher',
          'sit-impressionnants',
        ],
      },
      4: {
        situationIds: [
          'sit-observer',
          'sit-manipuler',
          'sit-pattes-mue',
          'sit-habitats',
          'sit-ne-pas-relacher',
          'sit-impressionnants',
        ],
      },
    },
  },
});
