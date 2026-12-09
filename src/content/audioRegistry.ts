import { defineAudioRegistry } from '@/core/content/define';
import type { Level } from '@/core/content/types';

/**
 * Registre central des consignes audio et répliques de Mimo.
 *
 * Exécutez `npm run generate:audio` après tout ajout ou modification de texte
 * pour régénérer automatiquement les fichiers `.mp3` français dans `public/media/audio/`.
 *
 * Priorité automatique à l'exécution :
 * 1. Lecture du fichier `.mp3` local pré-généré (ou remplacé par une vraie voix humaine), 100 % hors-ligne.
 * 2. Bascule transparente vers la synthèse vocale `fr-FR` uniquement si le fichier manque.
 */
export const AUDIO_REGISTRY = defineAudioRegistry({
  'home-headline': {
    file: 'home-headline.mp3',
    speaker: 'narrateur',
    note: 'Titre principal de la scène d’accueil',
    text: 'Mission Phyllium – Sauras-tu découvrir les secrets du phasme feuille ?',
  },
  'home-intro-1': {
    file: 'home-intro-1.mp3',
    speaker: 'narrateur',
    text: 'Regarde bien les feuilles du jardin. Un petit phasme s’y cache. Touche-le quand tu le vois !',
  },
  'home-intro-2': {
    file: 'home-intro-2.mp3',
    speaker: 'narrateur',
    text: 'Observe doucement les feuilles : un phasme feuille est caché juste devant toi. Choisis ton niveau pour explorer son carnet.',
  },
  'home-intro-3': {
    file: 'home-intro-3.mp3',
    speaker: 'narrateur',
    text: 'Ce carnet naturaliste t’invite à observer Phyllium philippinicum, un insecte champion du camouflage.',
  },
  'home-intro-4': {
    file: 'home-intro-4.mp3',
    speaker: 'narrateur',
    text: 'Explore la biologie et le mimétisme foliaire du phasme feuille (Phyllium philippinicum). Repère d’abord le spécimen camouflé.',
  },
  'mimo-accueil-1': {
    file: 'mimo-accueil-1.mp3',
    speaker: 'mimo',
    text: 'Coucou ! Je suis Mimo, un phasme feuille. Cherche mon amie cachée sur la branche verte !',
  },
  'mimo-accueil-2': {
    file: 'mimo-accueil-2.mp3',
    speaker: 'mimo',
    text: 'Bonjour ! Je m’appelle Mimo. Mon corps ressemble à une vraie feuille. Peux-tu repérer le phasme camouflé sur l’image ?',
  },
  'mimo-accueil-3': {
    file: 'mimo-accueil-3.mp3',
    speaker: 'mimo',
    text: 'Bienvenue dans mon herbier ! Comme une feuille de ronce, j’ai des nervures et même de petites taches brunes. Trouveras-tu le phasme caché ?',
  },
  'mimo-accueil-4': {
    file: 'mimo-accueil-4.mp3',
    speaker: 'mimo',
    text: 'Bonjour jeune entomologiste ! Observe les nervures et le contour des feuilles : un Phyllium philippinicum se fond dans ce rameau.',
  },
  'mimo-trouve-1': {
    file: 'mimo-trouve-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu as l’œil ouvert ! C’est un vrai phasme feuille.',
  },
  'mimo-trouve-2': {
    file: 'mimo-trouve-2.mp3',
    speaker: 'mimo',
    text: 'Bien vu ! Regarde ses six pattes posées sur le rameau et ses deux petites antennes.',
  },
  'mimo-trouve-3': {
    file: 'mimo-trouve-3.mp3',
    speaker: 'mimo',
    text: 'Excellente observation ! En se balançant doucement comme une feuille au vent, le phasme trompe les prédateurs.',
  },
  'mimo-trouve-4': {
    file: 'mimo-trouve-4.mp3',
    speaker: 'mimo',
    text: 'Magnifique repérage ! Ce mimétisme, appelé homotypie, protège ces insectes herbivores dans la canopée.',
  },
  'mimo-indice-1': {
    file: 'mimo-indice-1.mp3',
    speaker: 'mimo',
    text: 'Regarde où la feuille brille un peu : elle a six petites pattes !',
  },
  'mimo-indice-2': {
    file: 'mimo-indice-2.mp3',
    speaker: 'mimo',
    text: 'Cherche une feuille avec deux antennes et six pattes accrochées à la tige.',
  },
  'mimo-indice-3': {
    file: 'mimo-indice-3.mp3',
    speaker: 'mimo',
    text: 'Observe bien les nervures et cherche un corps aplati posé entre deux feuilles.',
  },
  'mimo-indice-4': {
    file: 'mimo-indice-4.mp3',
    speaker: 'mimo',
    text: 'Repère la symétrie des six pattes thoraciques et le contour lobé de l’abdomen.',
  },
  'missions-intro': {
    file: 'missions-intro.mp3',
    speaker: 'narrateur',
    text: 'Choisis l’une des missions pour observer le phasme feuille avec Mimo.',
  },
  'missions-intro-1': {
    file: 'missions-intro-1.mp3',
    speaker: 'narrateur',
    text: 'Choisis une mission pour observer le phasme feuille avec Mimo !',
  },
  'missions-intro-2': {
    file: 'missions-intro-2.mp3',
    speaker: 'narrateur',
    text: 'Explore les 8 missions guidées pour découvrir le camouflage, les 6 pattes, l’alimentation et la vie du phasme.',
  },
  'missions-intro-3': {
    file: 'missions-intro-3.mp3',
    speaker: 'narrateur',
    text: 'Suis le parcours scientifique en 8 missions actives : camouflage, insectes, anatomie, cycle de vie, repas, mimétisme, mâle et femelle, et protection.',
  },
  'missions-intro-4': {
    file: 'missions-intro-4.mp3',
    speaker: 'narrateur',
    text: 'Parcours complet en 8 étapes adapté à ton niveau : homotypie, critères des insectes, morphologie, mues, plantes hôtes, dimorphisme sexuel et préservation.',
  },
  'm1-intro': {
    file: 'm1-intro.mp3',
    speaker: 'mimo',
    text: 'Observe bien les feuilles ! Touche chaque phasme feuille caché sur le rameau.',
  },
  'm1-intro-1': {
    file: 'm1-intro-1.mp3',
    speaker: 'mimo',
    text: 'Dans le jardin, le phasme feuille porte le même costume vert que les feuilles ! Touche ceux que tu vois.',
  },
  'm1-intro-2': {
    file: 'm1-intro-2.mp3',
    speaker: 'mimo',
    text: 'Le phasme feuille se pose sur les branches et reste immobile. Regarde ses six pattes et ses nervures pour le trouver !',
  },
  'm1-intro-3': {
    file: 'm1-intro-3.mp3',
    speaker: 'mimo',
    text: 'Le phasme feuille Phyllium philippinicum imite la forme, la couleur et même les nervures des feuilles. Explore chaque scène pour repérer les spécimens cachés.',
  },
  'm1-intro-4': {
    file: 'm1-intro-4.mp3',
    speaker: 'mimo',
    text: 'Chez les Phylliidae, le camouflage repose sur l’homotypie : corps aplati, fausses nervures et lobes sur les pattes. Repère chaque individu dans des feuillages variés.',
  },
  'm1-conclusion': {
    file: 'm1-conclusion.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu as repéré les champions du camouflage !',
  },
  'm1-conclusion-1': {
    file: 'm1-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu as de très bons yeux de naturaliste !',
  },
  'm1-conclusion-2': {
    file: 'm1-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Super ! Même quand il ressemble beaucoup aux feuilles, on reconnaît le phasme grâce à son corps d’insecte.',
  },
  'm1-conclusion-3': {
    file: 'm1-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Bien joué ! En restant immobile le jour dans les feuilles, le phasme passe inaperçu aux yeux des oiseaux et autres prédateurs.',
  },
  'm1-conclusion-4': {
    file: 'm1-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Mission accomplie ! Tu sais désormais distinguer les contours et les pattes d’un Phyllium dissimulé dans la végétation.',
  },
  'm2-intro': {
    file: 'm2-intro.mp3',
    speaker: 'mimo',
    text: 'Un insecte a six pattes et deux antennes. Trie chaque animal avec moi !',
  },
  'm2-intro-1': {
    file: 'm2-intro-1.mp3',
    speaker: 'mimo',
    text: 'Attention, toutes les petites bêtes ne sont pas des insectes ! Un insecte a six pattes. Observons-les ensemble !',
  },
  'm2-intro-2': {
    file: 'm2-intro-2.mp3',
    speaker: 'mimo',
    text: 'Pour reconnaître un insecte, compte bien : il a 6 pattes, 2 antennes et un corps en 3 parties. À toi de trier ces animaux !',
  },
  'm2-intro-3': {
    file: 'm2-intro-3.mp3',
    speaker: 'mimo',
    text: 'Tous les petits animaux du jardin ne sont pas des insectes. Un insecte possède 6 pattes sur le thorax, 2 antennes sur la tête et un corps divisé en tête, thorax et abdomen.',
  },
  'm2-intro-4': {
    file: 'm2-intro-4.mp3',
    speaker: 'mimo',
    text: 'Les zoologistes classent les animaux selon leur anatomie. Un insecte de la classe Insecta présente 3 tagmes, tête, thorax et abdomen, 6 pattes thoraciques et 2 antennes. Classe ces 7 spécimens !',
  },
  'm2-conclusion': {
    file: 'm2-conclusion.mp3',
    speaker: 'mimo',
    text: 'Super tri ! Tu sais reconnaître les vrais insectes !',
  },
  'm2-conclusion-1': {
    file: 'm2-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais compter les six pattes des insectes !',
  },
  'm2-conclusion-2': {
    file: 'm2-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Le phasme, le papillon, la fourmi et la coccinelle ont tous 6 pattes et 2 antennes : ce sont des insectes.',
  },
  'm2-conclusion-3': {
    file: 'm2-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Excellent tri ! L’araignée a 8 pattes, l’escargot n’a pas de pattes et le mille-pattes a de très nombreuses pattes : ils appartiennent à d’autres groupes d’animaux.',
  },
  'm2-conclusion-4': {
    file: 'm2-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Très rigoureux ! Tu distingues désormais les insectes à 6 pattes des arachnides, mollusques et myriapodes.',
  },
  'm2-rule-1': {
    file: 'm2-rule-1.mp3',
    speaker: 'narrateur',
    text: 'Rappel : un insecte a 6 pattes !',
  },
  'm2-rule-2': {
    file: 'm2-rule-2.mp3',
    speaker: 'narrateur',
    text: 'Rappel : un insecte a 6 pattes et 2 antennes.',
  },
  'm2-rule-3': {
    file: 'm2-rule-3.mp3',
    speaker: 'narrateur',
    text: 'Rappel : un insecte a 6 pattes, 2 antennes et 3 parties : tête, thorax, abdomen.',
  },
  'm2-rule-4': {
    file: 'm2-rule-4.mp3',
    speaker: 'narrateur',
    text: 'Critères d’identification : 6 pattes thoraciques, 2 antennes, corps en 3 parties : tête, thorax et abdomen.',
  },
  'm3-intro': {
    file: 'm3-intro.mp3',
    speaker: 'mimo',
    text: 'Découvre toutes les parties de mon corps, puis replace chaque étiquette au bon endroit.',
  },
  'm3-intro-1': {
    file: 'm3-intro-1.mp3',
    speaker: 'mimo',
    text: 'Regarde le corps du phasme feuille ! Touche chaque endroit pour savoir comment il s’appelle, puis amuse-toi à placer les étiquettes.',
  },
  'm3-intro-2': {
    file: 'm3-intro-2.mp3',
    speaker: 'mimo',
    text: 'Comme tous les insectes, le phasme feuille a une tête, un thorax avec 6 pattes et un abdomen en forme de feuille. Explore le schéma puis reconstitue-le !',
  },
  'm3-intro-3': {
    file: 'm3-intro-3.mp3',
    speaker: 'mimo',
    text: 'Observe d’abord le schéma anatomique de Phyllium philippinicum : tête, yeux, antennes, thorax, 6 pattes et abdomen. Place ensuite chaque nom au bon endroit.',
  },
  'm3-intro-4': {
    file: 'm3-intro-4.mp3',
    speaker: 'mimo',
    text: 'Examine la morphologie précise du phasme feuille : capsule céphalique, thorax divisé portant 3 paires de pattes lobées, abdomen foliacé et ailes lorsqu’elles sont présentes chez l’adulte.',
  },
  'm3-conclusion': {
    file: 'm3-conclusion.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu connais maintenant l’anatomie du phasme feuille !',
  },
  'm3-conclusion-1': {
    file: 'm3-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Super ! Tu connais maintenant la tête, les pattes et le corps-feuille !',
  },
  'm3-conclusion-2': {
    file: 'm3-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais repérer toutes les grandes parties du corps du phasme feuille.',
  },
  'm3-conclusion-3': {
    file: 'm3-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Bien joué ! Les 6 pattes sont toujours attachées au thorax, et les 2 antennes sur la tête.',
  },
  'm3-conclusion-4': {
    file: 'm3-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Excellent ! Tu sais désormais décrire l’anatomie complète d’un insecte phylliidé avec précision.',
  },
  'm3-explore-instruction': {
    file: 'm3-explore-instruction.mp3',
    speaker: 'narrateur',
    text: 'Touche chaque partie du corps du phasme feuille sur le schéma pour l’observer.',
  },
  'm3-drag-instruction': {
    file: 'm3-drag-instruction.mp3',
    speaker: 'narrateur',
    text: 'Glisse chaque étiquette sur le schéma, ou touche d’abord une étiquette puis la case point d’interrogation correspondante.',
  },
  'm4-intro': {
    file: 'm4-intro.mp3',
    speaker: 'mimo',
    text: 'Découvre comment naît et grandit le phasme feuille, puis remets les étapes dans l’ordre.',
  },
  'm4-intro-1': {
    file: 'm4-intro-1.mp3',
    speaker: 'mimo',
    text: 'Comment naît un phasme feuille ? Regarde l’œuf qui ressemble à une graine, le bébé phasme et le grand phasme, puis remets-les dans l’ordre !',
  },
  'm4-intro-2': {
    file: 'm4-intro-2.mp3',
    speaker: 'mimo',
    text: 'Le phasme feuille commence sa vie dans un œuf tout brun. Découvre chaque étape de sa vie puis replace les cartes du début à la fin.',
  },
  'm4-intro-3': {
    file: 'm4-intro-3.mp3',
    speaker: 'mimo',
    text: 'Contrairement au papillon, le phasme ne fait pas de chrysalide ! Il éclot en tout petit phasme qui grandit par mues successives. Observe la frise puis remets les étapes dans l’ordre.',
  },
  'm4-intro-4': {
    file: 'm4-intro-4.mp3',
    speaker: 'mimo',
    text: 'Chez les Phasmatodea, le développement est dit hémimétabole : le juvénile ressemble déjà à l’adulte sans ailes et grandit en changeant plusieurs fois d’exosquelette, c’est la mue.',
  },
  'm4-conclusion': {
    file: 'm4-conclusion.mp3',
    speaker: 'mimo',
    text: 'Magnifique ! Tu connais le secret de la croissance et de la mue !',
  },
  'm4-conclusion-1': {
    file: 'm4-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! L’œuf donne un jeune phasme qui devient grand !',
  },
  'm4-conclusion-2': {
    file: 'm4-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Tu connais maintenant comment grandit le phasme feuille.',
  },
  'm4-conclusion-3': {
    file: 'm4-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Bien joué ! À chaque mue, le phasme sort de son ancienne enveloppe devenue trop petite pour grandir.',
  },
  'm4-conclusion-4': {
    file: 'm4-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Excellent travail scientifique ! Tu maîtrises les étapes de vie et le rôle de la mue chez les phasmes.',
  },
  'm4-molt-1': {
    file: 'm4-molt-1.mp3',
    speaker: 'narrateur',
    text: 'Pour grandir, le phasme enlève son ancien habit trop petit : c’est la mue !',
  },
  'm4-molt-2': {
    file: 'm4-molt-2.mp3',
    speaker: 'narrateur',
    text: 'La peau extérieure du phasme ne s’étire pas. Pour grandir, il en sort comme d’un vêtement trop étroit : c’est la mue !',
  },
  'm4-molt-3': {
    file: 'm4-molt-3.mp3',
    speaker: 'narrateur',
    text: 'Le phasme possède un squelette à l’extérieur du corps, appelé exosquelette. Quand il grandit, il se suspend à une branche et sort de son ancienne carapace, l’exuvie : c’est la mue.',
  },
  'm4-molt-4': {
    file: 'm4-molt-4.mp3',
    speaker: 'narrateur',
    text: 'L’exosquelette rigide des insectes ne grandit pas en continu. Lors de chaque mue, le phasme s’extrait de son exuvie, se gonfle puis laisse durcir sa nouvelle cuticule plus grande.',
  },
  'm4-seq-instruction-1': {
    file: 'm4-seq-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Place les 3 images dans l’ordre : d’abord l’œuf, puis le petit, puis le grand phasme.',
  },
  'm4-seq-instruction-2': {
    file: 'm4-seq-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Remets les étapes du début à la fin : touche une carte puis touche sa case.',
  },
  'm4-seq-instruction-3': {
    file: 'm4-seq-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Reconstitue dans l’ordre les 5 étapes du cycle de vie, de l’œuf à l’adulte.',
  },
  'm4-seq-instruction-4': {
    file: 'm4-seq-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Ordonne les 5 stades de développement hémimétabole, puis explique le rôle de la mue.',
  },
  'm5-intro': {
    file: 'm5-intro.mp3',
    speaker: 'mimo',
    text: 'Découvre ce que mange le phasme feuille : il est herbivore !',
  },
  'm5-intro-1': {
    file: 'm5-intro-1.mp3',
    speaker: 'mimo',
    text: 'Miam ! Qu’est-ce que le phasme feuille aime manger ? Aide Mimo à choisir les bonnes feuilles !',
  },
  'm5-intro-2': {
    file: 'm5-intro-2.mp3',
    speaker: 'mimo',
    text: 'Le phasme feuille ne mange jamais d’autres insectes : il est herbivore. Choisis les végétaux qu’il peut croquer !',
  },
  'm5-intro-3': {
    file: 'm5-intro-3.mp3',
    speaker: 'mimo',
    text: 'Comme tous les phasmes, Phyllium philippinicum est herbivore. En élevage, il mange notamment de la ronce et du chêne, mais chaque espèce a ses plantes préférées !',
  },
  'm5-intro-4': {
    file: 'm5-intro-4.mp3',
    speaker: 'mimo',
    text: 'Les phasmes sont exclusivement phytophages. Si certaines espèces en élevage consomment de la ronce ou du chêne, leur régime dans la nature dépend strictement de l’espèce et du milieu.',
  },
  'm5-conclusion': {
    file: 'm5-conclusion.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais maintenant ce que mange un phasme feuille !',
  },
  'm5-conclusion-1': {
    file: 'm5-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Miam ! Les feuilles bien vertes sont le repas préféré du phasme !',
  },
  'm5-conclusion-2': {
    file: 'm5-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais maintenant que le phasme est un insecte herbivore.',
  },
  'm5-conclusion-3': {
    file: 'm5-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Super travail ! Tu connais plusieurs feuilles adaptées et tu sais que l’alimentation dépend de chaque espèce.',
  },
  'm5-conclusion-4': {
    file: 'm5-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Excellent ! Tu maîtrises le régime herbivore des phasmes et l’importance des plantes nourricières propres à chaque espèce.',
  },
  'm5-rule-1': {
    file: 'm5-rule-1.mp3',
    speaker: 'narrateur',
    text: 'Le phasme mange des feuilles vertes.',
  },
  'm5-rule-2': {
    file: 'm5-rule-2.mp3',
    speaker: 'narrateur',
    text: 'Le phasme est herbivore : il mange des feuilles adaptées, par exemple la ronce ou le chêne.',
  },
  'm5-rule-3': {
    file: 'm5-rule-3.mp3',
    speaker: 'narrateur',
    text: 'Tous les phasmes sont herbivores, mais chaque espèce consomme ses propres plantes, comme la ronce ou le chêne en élevage.',
  },
  'm5-rule-4': {
    file: 'm5-rule-4.mp3',
    speaker: 'narrateur',
    text: 'Régime phytophage : ronce et chêne nourrissent certaines espèces comme Phyllium philippinicum en élevage, mais l’alimentation varie toujours selon l’espèce.',
  },
  'm5-round-ronce-1': {
    file: 'm5-round-ronce-1.mp3',
    speaker: 'narrateur',
    text: 'Que choisit le phasme pour son repas ?',
  },
  'm5-round-ronce-2': {
    file: 'm5-round-ronce-2.mp3',
    speaker: 'narrateur',
    text: 'Quelle nourriture convient à notre phasme feuille ?',
  },
  'm5-round-ronce-3': {
    file: 'm5-round-ronce-3.mp3',
    speaker: 'narrateur',
    text: 'Parmi ces images, quel végétal certaines espèces de phasmes d’élevage croquent-elles volontiers ?',
  },
  'm5-round-ronce-4': {
    file: 'm5-round-ronce-4.mp3',
    speaker: 'narrateur',
    text: 'Identifie une plante hôte classique utilisée en élevage pour Phyllium philippinicum.',
  },
  'm5-round-chene-1': {
    file: 'm5-round-chene-1.mp3',
    speaker: 'narrateur',
    text: 'Quel autre repas plaît au phasme ?',
  },
  'm5-round-chene-2': {
    file: 'm5-round-chene-2.mp3',
    speaker: 'narrateur',
    text: 'Choisis une autre feuille adaptée au phasme feuille.',
  },
  'm5-round-chene-3': {
    file: 'm5-round-chene-3.mp3',
    speaker: 'narrateur',
    text: 'Quel arbre propose des feuilles appréciées par Phyllium philippinicum en élevage ?',
  },
  'm5-round-chene-4': {
    file: 'm5-round-chene-4.mp3',
    speaker: 'narrateur',
    text: 'Parmi ces éléments de la forêt, lequel constitue une plante hôte adaptée ?',
  },
  'm5-round-framboisier-2': {
    file: 'm5-round-framboisier-2.mp3',
    speaker: 'narrateur',
    text: 'Le framboisier est de la même famille que la ronce ! Choisis ses feuilles vertes.',
  },
  'm5-round-framboisier-3': {
    file: 'm5-round-framboisier-3.mp3',
    speaker: 'narrateur',
    text: 'Quelle plante cousine de la ronce peut aussi nourrir un phasme feuille ?',
  },
  'm5-round-framboisier-4': {
    file: 'm5-round-framboisier-4.mp3',
    speaker: 'narrateur',
    text: 'Dans le groupe des Rosacées, sélectionne la plante cousine de la ronce utilisable comme substitut.',
  },
  'm5-round-goyavier-3': {
    file: 'm5-round-goyavier-3.mp3',
    speaker: 'narrateur',
    text: 'Dans son milieu d’origine tropical, quel feuillage de goyavier convient aux phasmes feuilles ?',
  },
  'm5-round-goyavier-4': {
    file: 'm5-round-goyavier-4.mp3',
    speaker: 'narrateur',
    text: 'En zone tropicale, identifie une plante nourricière naturelle des Phylliidae : le goyavier.',
  },
  'm6-intro': {
    file: 'm6-intro.mp3',
    speaker: 'mimo',
    text: 'Découvre tous les secrets du camouflage du phasme feuille !',
  },
  'm6-intro-1': {
    file: 'm6-intro-1.mp3',
    speaker: 'mimo',
    text: 'Le phasme est tout vert comme une feuille ! Découvre ses astuces puis aide-le à choisir la bonne cachette.',
  },
  'm6-intro-2': {
    file: 'm6-intro-2.mp3',
    speaker: 'mimo',
    text: 'Comment le phasme feuille devient-il presque invisible ? Observe ses secrets puis place-le dans le meilleur décor.',
  },
  'm6-intro-3': {
    file: 'm6-intro-3.mp3',
    speaker: 'mimo',
    text: 'Forme plate, couleur verte, nervures et balancement comme le vent : explore les secrets du mimétisme avant de tester plusieurs environnements.',
  },
  'm6-intro-4': {
    file: 'm6-intro-4.mp3',
    speaker: 'mimo',
    text: 'Le mimétisme du phasme feuille associe morphologie et comportement adaptatif face à la prédation. Teste ses chances de passer inaperçu dans différents milieux !',
  },
  'm6-conclusion': {
    file: 'm6-conclusion.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu connais maintenant tous les secrets du champion du camouflage !',
  },
  'm6-conclusion-1': {
    file: 'm6-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Dans les feuilles vertes, on ne voit presque plus le phasme !',
  },
  'm6-conclusion-2': {
    file: 'm6-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Super ! Grâce à sa couleur, sa forme et ses nervures, le phasme se cache très bien dans les feuilles.',
  },
  'm6-conclusion-3': {
    file: 'm6-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Bien joué ! En imitant une vraie feuille immobile ou bercée par le vent, le phasme échappe aux prédateurs.',
  },
  'm6-conclusion-4': {
    file: 'm6-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Tu as compris que ce camouflage spécialisé fonctionne uniquement dans un milieu adapté à sa forme de feuille.',
  },
  'm6-explore-instruction-1': {
    file: 'm6-explore-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Touche les cartes pour découvrir les secrets du phasme feuille, puis appuie sur le coup de vent !',
  },
  'm6-explore-instruction-2': {
    file: 'm6-explore-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Observe comment le phasme imite une feuille et teste son mouvement dans le vent avant de chercher ses cachettes.',
  },
  'm6-explore-instruction-3': {
    file: 'm6-explore-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Explore les quatre clés du camouflage chez Phyllium philippinicum puis choisis ses meilleures cachettes.',
  },
  'm6-explore-instruction-4': {
    file: 'm6-explore-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Analyse les mécanismes morphologiques et comportementaux de l’homotypie foliaire avant la mise en situation.',
  },
  'm6-sway-1': {
    file: 'm6-sway-1.mp3',
    speaker: 'narrateur',
    text: 'Quand le vent souffle, le phasme se balance doucement comme une vraie feuille !',
  },
  'm6-sway-2': {
    file: 'm6-sway-2.mp3',
    speaker: 'narrateur',
    text: 'Pour avancer sans se faire repérer, le phasme se balance doucement d’avant en arrière comme une feuille dans la brise.',
  },
  'm6-sway-3': {
    file: 'm6-sway-3.mp3',
    speaker: 'narrateur',
    text: 'En marchant ou au moindre souffle d’air, le phasme oscille doucement : ce mouvement mime le balancement naturel des feuilles dans le vent.',
  },
  'm6-sway-4': {
    file: 'm6-sway-4.mp3',
    speaker: 'narrateur',
    text: 'Le balancement saccadé mimant le vent brouille sa silhouette pour l’œil d’un prédateur qui repère surtout les déplacements continus.',
  },
  'm6-secret-forme-1': {
    file: 'm6-secret-forme-1.mp3',
    speaker: 'mimo',
    text: 'Son corps est tout plat comme une vraie feuille d’arbre.',
  },
  'm6-secret-forme-2': {
    file: 'm6-secret-forme-2.mp3',
    speaker: 'mimo',
    text: 'Son corps large et plat imite le limbe d’une feuille, même ses pattes ont de petits lobes plats.',
  },
  'm6-secret-forme-3': {
    file: 'm6-secret-forme-3.mp3',
    speaker: 'mimo',
    text: 'L’abdomen très aplati et les pattes élargies en folioles cassent la silhouette habituelle d’un insecte.',
  },
  'm6-secret-forme-4': {
    file: 'm6-secret-forme-4.mp3',
    speaker: 'mimo',
    text: 'L’aplatissement dorso-ventral et les expansions foliaires des pattes créent une parfaite homotypie avec une feuille.',
  },
  'm6-secret-couleur-1': {
    file: 'm6-secret-couleur-1.mp3',
    speaker: 'mimo',
    text: 'Il est vert et porte des traits qui ressemblent à des veines de feuille.',
  },
  'm6-secret-couleur-2': {
    file: 'm6-secret-couleur-2.mp3',
    speaker: 'mimo',
    text: 'Son vert tendre et les fines lignes de son dos imitent exactement les nervures d’une feuille.',
  },
  'm6-secret-couleur-3': {
    file: 'm6-secret-couleur-3.mp3',
    speaker: 'mimo',
    text: 'Les nervures apparentes sur les élytres et de discrètes taches brunes imitent parfois une feuille légèrement abîmée.',
  },
  'm6-secret-couleur-4': {
    file: 'm6-secret-couleur-4.mp3',
    speaker: 'mimo',
    text: 'La coloration cryptique et les fausses nervures reproduisent la texture même du feuillage.',
  },
  'm6-secret-vent-2': {
    file: 'm6-secret-vent-2.mp3',
    speaker: 'mimo',
    text: 'Quand il bouge, il se balance doucement comme une feuille poussée par le vent.',
  },
  'm6-secret-vent-3': {
    file: 'm6-secret-vent-3.mp3',
    speaker: 'mimo',
    text: 'Il reste immobile le jour et adopte un balancement lent imitant les feuilles agitées par le vent.',
  },
  'm6-secret-vent-4': {
    file: 'm6-secret-vent-4.mp3',
    speaker: 'mimo',
    text: 'Ce balancement mimant le vent camoufle ses rares déplacements dans la canopée en reproduisant l’oscillation du feuillage.',
  },
  'm6-secret-predateur-3': {
    file: 'm6-secret-predateur-3.mp3',
    speaker: 'mimo',
    text: 'Les oiseaux et lézards cherchent des insectes : si le phasme se confond avec le décor, il survit mieux !',
  },
  'm6-secret-predateur-4': {
    file: 'm6-secret-predateur-4.mp3',
    speaker: 'mimo',
    text: 'Ce mimétisme est le fruit d’une adaptation évolutive à la prédation diurne : l’individu le mieux caché échappe aux prédateurs visuels.',
  },
  'm6-rule-1': {
    file: 'm6-rule-1.mp3',
    speaker: 'narrateur',
    text: 'Un phasme feuille vert se cache sur des feuilles vertes !',
  },
  'm6-rule-2': {
    file: 'm6-rule-2.mp3',
    speaker: 'narrateur',
    text: 'Le phasme se confond là où les couleurs et les formes ressemblent à des feuilles.',
  },
  'm6-rule-3': {
    file: 'm6-rule-3.mp3',
    speaker: 'narrateur',
    text: 'Pour tromper les prédateurs, un animal camouflé choisit un milieu assorti à sa couleur et à sa silhouette.',
  },
  'm6-rule-4': {
    file: 'm6-rule-4.mp3',
    speaker: 'narrateur',
    text: 'L’adaptation au milieu explique le mimétisme : un phasme feuille vert reste camouflé dans le feuillage, jamais sur de la roche ou de l’écorce nue.',
  },
  'm6-env-ronce-1': {
    file: 'm6-env-ronce-1.mp3',
    speaker: 'narrateur',
    text: 'Où le phasme feuille est-il le mieux caché ?',
  },
  'm6-env-ronce-2': {
    file: 'm6-env-ronce-2.mp3',
    speaker: 'narrateur',
    text: 'Choisis le décor où le phasme disparaît le mieux aux yeux d’un oiseau.',
  },
  'm6-env-ronce-3': {
    file: 'm6-env-ronce-3.mp3',
    speaker: 'narrateur',
    text: 'Dans quel environnement la forme plate et la couleur verte du phasme le cachent-elles le mieux ?',
  },
  'm6-env-ronce-4': {
    file: 'm6-env-ronce-4.mp3',
    speaker: 'narrateur',
    text: 'Quel milieu offre la meilleure protection contre la prédation pour Phyllium philippinicum ?',
  },
  'm6-env-chene-1': {
    file: 'm6-env-chene-1.mp3',
    speaker: 'narrateur',
    text: 'Aide Mimo à retrouver une autre bonne cachette verte !',
  },
  'm6-env-chene-2': {
    file: 'm6-env-chene-2.mp3',
    speaker: 'narrateur',
    text: 'Quel est le meilleur endroit pour se reposer à l’abri des regards ?',
  },
  'm6-env-chene-3': {
    file: 'm6-env-chene-3.mp3',
    speaker: 'narrateur',
    text: 'Choisis un autre feuillage où le phasme peut se nourrir et rester discret.',
  },
  'm6-env-chene-4': {
    file: 'm6-env-chene-4.mp3',
    speaker: 'narrateur',
    text: 'Sélectionne le milieu permettant à la fois nutrition et dissimulation efficace.',
  },
  'm6-env-sousbois-2': {
    file: 'm6-env-sousbois-2.mp3',
    speaker: 'narrateur',
    text: 'Où ce grand phasme vert est-il adapté à son milieu ?',
  },
  'm6-env-sousbois-3': {
    file: 'm6-env-sousbois-3.mp3',
    speaker: 'narrateur',
    text: 'Choisis le milieu naturel le plus proche de la forêt tropicale humide d’où vient Phyllium philippinicum.',
  },
  'm6-env-sousbois-4': {
    file: 'm6-env-sousbois-4.mp3',
    speaker: 'narrateur',
    text: 'Quel habitat permet au balancement foliaire de confondre l’insecte avec la végétation ambiante ?',
  },
  'm6-env-ecorce-3': {
    file: 'm6-env-ecorce-3.mp3',
    speaker: 'narrateur',
    text: 'Attention : sur le tronc nu, le phasme feuille vert est très visible. Où doit-il se poser ?',
  },
  'm6-env-ecorce-4': {
    file: 'm6-env-ecorce-4.mp3',
    speaker: 'narrateur',
    text: 'Défi final : distingue le bon substrat foliaire nervuré d’une écorce, d’un rocher ou d’une dune.',
  },
  'm7-intro': {
    file: 'm7-intro.mp3',
    speaker: 'mimo',
    text: 'Compare la femelle et le mâle de Phyllium philippinicum !',
  },
  'm7-intro-1': {
    file: 'm7-intro-1.mp3',
    speaker: 'mimo',
    text: 'Chez les phasmes feuilles, le papa et la maman ne se ressemblent pas tout à fait ! Regarde bien les deux photos avec Mimo.',
  },
  'm7-intro-2': {
    file: 'm7-intro-2.mp3',
    speaker: 'mimo',
    text: 'Observe côte à côte la femelle et le mâle de Phyllium philippinicum : forme, antennes et ailes, puis relève le défi d’observation !',
  },
  'm7-intro-3': {
    file: 'm7-intro-3.mp3',
    speaker: 'mimo',
    text: 'Chez Phyllium philippinicum, mâle et femelle ont chacun leur silhouette, leur taille, leurs antennes et leurs ailes. Compare les deux photographies puis réponds aux questions.',
  },
  'm7-intro-4': {
    file: 'm7-intro-4.mp3',
    speaker: 'mimo',
    text: 'Étudie le dimorphisme sexuel chez Phyllium philippinicum à partir de spécimens photographiés, en gardant en tête que ces traits varient selon les espèces.',
  },
  'm7-conclusion': {
    file: 'm7-conclusion.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais distinguer le mâle et la femelle de Phyllium philippinicum !',
  },
  'm7-conclusion-1': {
    file: 'm7-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu as l’œil pour reconnaître la grande femelle et le mâle tout fin !',
  },
  'm7-conclusion-2': {
    file: 'm7-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Super observation ! Tu sais reconnaître la femelle large et le mâle aux longues antennes.',
  },
  'm7-conclusion-3': {
    file: 'm7-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Tu sais comparer la silhouette, la taille, les antennes et les ailes chez Phyllium philippinicum.',
  },
  'm7-conclusion-4': {
    file: 'm7-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Excellent travail de naturaliste ! Tu maîtrises les critères du dimorphisme sexuel de cette espèce et sais qu’ils diffèrent d’une espèce à l’autre.',
  },
  'm7-explore-instruction-1': {
    file: 'm7-explore-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Regarde bien les deux photos, puis touche chaque étiquette pour voir la différence !',
  },
  'm7-explore-instruction-2': {
    file: 'm7-explore-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Touche un critère d’observation pour comparer la femelle et le mâle côte à côte.',
  },
  'm7-explore-instruction-3': {
    file: 'm7-explore-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Explore les quatre critères morphologiques ci-dessous avant de jouer au jeu des différences.',
  },
  'm7-explore-instruction-4': {
    file: 'm7-explore-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Inspecte les quatre critères comparatifs entre les deux sexes de Phyllium philippinicum avant d’entamer l’observation.',
  },
  'm7-variation-1': {
    file: 'm7-variation-1.mp3',
    speaker: 'narrateur',
    text: 'Attention : d’autres espèces de phasmes peuvent être différentes.',
  },
  'm7-variation-2': {
    file: 'm7-variation-2.mp3',
    speaker: 'narrateur',
    text: 'À retenir : cette comparaison concerne le phasme feuille Phyllium philippinicum. Chez d’autres espèces, cela peut changer !',
  },
  'm7-variation-3': {
    file: 'm7-variation-3.mp3',
    speaker: 'narrateur',
    text: 'Rigueur scientifique : ces critères décrivent Phyllium philippinicum et beaucoup de phasmes feuilles, mais la taille, la forme et les ailes varient selon les espèces.',
  },
  'm7-variation-4': {
    file: 'm7-variation-4.mp3',
    speaker: 'narrateur',
    text: 'Précision taxonomique : ce dimorphisme sexuel caractérise Phyllium philippinicum et de nombreux Phylliidae, mais varie fortement selon les espèces de phasmes.',
  },
  'm7-trait-silhouette-1': {
    file: 'm7-trait-silhouette-1.mp3',
    speaker: 'mimo',
    text: 'La femelle a un dos très large comme une grande feuille ; le mâle est plus fin.',
  },
  'm7-trait-silhouette-2': {
    file: 'm7-trait-silhouette-2.mp3',
    speaker: 'mimo',
    text: 'La femelle est large et bien ronde comme une feuille ; le mâle a un corps plus étroit et allongé.',
  },
  'm7-trait-silhouette-3': {
    file: 'm7-trait-silhouette-3.mp3',
    speaker: 'mimo',
    text: 'La femelle présente un abdomen très large en forme de feuille ; le mâle est beaucoup plus mince et élancé.',
  },
  'm7-trait-silhouette-4': {
    file: 'm7-trait-silhouette-4.mp3',
    speaker: 'mimo',
    text: 'Dimorphisme de silhouette : l’abdomen de la femelle est largement foliacé, tandis que celui du mâle est nettement plus étroit et fuselé.',
  },
  'm7-trait-taille-2': {
    file: 'm7-trait-taille-2.mp3',
    speaker: 'mimo',
    text: 'La femelle adulte est nettement plus grande et plus lourde que le mâle.',
  },
  'm7-trait-taille-3': {
    file: 'm7-trait-taille-3.mp3',
    speaker: 'mimo',
    text: 'À l’âge adulte, la femelle est visiblement plus grande et plus volumineuse que le mâle.',
  },
  'm7-trait-taille-4': {
    file: 'm7-trait-taille-4.mp3',
    speaker: 'mimo',
    text: 'Différence de gabarit marquée : la femelle adulte atteint une taille nettement supérieure à celle du mâle adulte.',
  },
  'm7-trait-antennes-1': {
    file: 'm7-trait-antennes-1.mp3',
    speaker: 'mimo',
    text: 'Le mâle a deux très longues antennes ; la femelle a de toutes petites antennes !',
  },
  'm7-trait-antennes-2': {
    file: 'm7-trait-antennes-2.mp3',
    speaker: 'mimo',
    text: 'Observe la tête : le mâle porte deux longues antennes fines, la femelle en a de très courtes.',
  },
  'm7-trait-antennes-3': {
    file: 'm7-trait-antennes-3.mp3',
    speaker: 'mimo',
    text: 'Les antennes du mâle sont très longues et souples pour détecter les phéromones, alors que celles de la femelle sont très courtes.',
  },
  'm7-trait-antennes-4': {
    file: 'm7-trait-antennes-4.mp3',
    speaker: 'mimo',
    text: 'Net contraste antennaire : courtes et discrètes chez la femelle, longues et filiformes chez le mâle pour localiser les femelles.',
  },
  'm7-trait-ailes-1': {
    file: 'm7-trait-ailes-1.mp3',
    speaker: 'mimo',
    text: 'Le mâle a de vraies ailes transparentes pour voler un peu ; la femelle ne vole pas.',
  },
  'm7-trait-ailes-2': {
    file: 'm7-trait-ailes-2.mp3',
    speaker: 'mimo',
    text: 'La femelle a des ailes-feuilles courtes qui ne volent pas ; le mâle possède de longues ailes pour voleter.',
  },
  'm7-trait-ailes-3': {
    file: 'm7-trait-ailes-3.mp3',
    speaker: 'mimo',
    text: 'Chez Phyllium philippinicum, le mâle porte de longues ailes postérieures fonctionnelles et peut voleter, tandis que la femelle reste dans les branches.',
  },
  'm7-trait-ailes-4': {
    file: 'm7-trait-ailes-4.mp3',
    speaker: 'mimo',
    text: 'Chez Phyllium philippinicum, la femelle possède des élytres foliaires sans aile de vol, alors que le mâle dispose d’ailes postérieures membraneuses lui permettant de voler.',
  },
  'm7-q-silhouette-1': {
    file: 'm7-q-silhouette-1.mp3',
    speaker: 'narrateur',
    text: 'Qui a le corps le plus large, comme une grande feuille ?',
  },
  'm7-q-silhouette-2': {
    file: 'm7-q-silhouette-2.mp3',
    speaker: 'narrateur',
    text: 'Lequel des deux a la silhouette la plus large et la plus plate ?',
  },
  'm7-q-silhouette-3': {
    file: 'm7-q-silhouette-3.mp3',
    speaker: 'narrateur',
    text: 'Chez Phyllium philippinicum, quel individu possède l’abdomen le plus large et arrondi ?',
  },
  'm7-q-silhouette-4': {
    file: 'm7-q-silhouette-4.mp3',
    speaker: 'narrateur',
    text: 'Quel individu présente une silhouette largement foliacée plutôt qu’élancée ?',
  },
  'm7-q-antennes-1': {
    file: 'm7-q-antennes-1.mp3',
    speaker: 'narrateur',
    text: 'Qui porte deux très longues antennes devant la tête ?',
  },
  'm7-q-antennes-2': {
    file: 'm7-q-antennes-2.mp3',
    speaker: 'narrateur',
    text: 'Qui possède les antennes les plus longues ?',
  },
  'm7-q-antennes-3': {
    file: 'm7-q-antennes-3.mp3',
    speaker: 'narrateur',
    text: 'Quel sexe porte deux longues antennes fines pour repérer un partenaire ?',
  },
  'm7-q-antennes-4': {
    file: 'm7-q-antennes-4.mp3',
    speaker: 'narrateur',
    text: 'Quel adulte possède les antennes les plus allongées ?',
  },
  'm7-q-ailes-1': {
    file: 'm7-q-ailes-1.mp3',
    speaker: 'narrateur',
    text: 'Qui peut s’envoler un peu grâce à ses longues ailes ?',
  },
  'm7-q-ailes-2': {
    file: 'm7-q-ailes-2.mp3',
    speaker: 'narrateur',
    text: 'Lequel des deux adultes possède des ailes capables de voler ?',
  },
  'm7-q-ailes-3': {
    file: 'm7-q-ailes-3.mp3',
    speaker: 'narrateur',
    text: 'Chez Phyllium philippinicum, qui possède de longues ailes postérieures fonctionnelles ?',
  },
  'm7-q-ailes-4': {
    file: 'm7-q-ailes-4.mp3',
    speaker: 'narrateur',
    text: 'Quel individu est pourvu d’ailes postérieures membraneuses autorisant le vol ?',
  },
  'm7-q-taille-2': {
    file: 'm7-q-taille-2.mp3',
    speaker: 'narrateur',
    text: 'Qui est le plus grand et le plus massif à l’âge adulte ?',
  },
  'm7-q-taille-3': {
    file: 'm7-q-taille-3.mp3',
    speaker: 'narrateur',
    text: 'Chez Phyllium philippinicum, qui a la plus grande taille à l’âge adulte ?',
  },
  'm7-q-taille-4': {
    file: 'm7-q-taille-4.mp3',
    speaker: 'narrateur',
    text: 'En comparant les deux sexes adultes, lequel présente le gabarit le plus imposant ?',
  },
  'm7-q-portrait-3': {
    file: 'm7-q-portrait-3.mp3',
    speaker: 'narrateur',
    text: 'Tu observes un phasme de cette espèce qui est fin, avec de longues antennes et de grandes ailes : qui est-ce ?',
  },
  'm7-q-portrait-4': {
    file: 'm7-q-portrait-4.mp3',
    speaker: 'narrateur',
    text: 'Diagnostic rapide : corps élancé, longues antennes filiformes et ailes postérieures développées désignent…',
  },
  'm7-q-variabilite-4': {
    file: 'm7-q-variabilite-4.mp3',
    speaker: 'narrateur',
    text: 'Ces quatre différences sont-elles toujours identiques chez toutes les espèces de phasmes du monde ?',
  },
  'm8-intro': {
    file: 'm8-intro.mp3',
    speaker: 'mimo',
    text: 'Découvre tous les bons gestes pour protéger les phasmes et les insectes.',
  },
  'm8-intro-1': {
    file: 'm8-intro-1.mp3',
    speaker: 'mimo',
    text: 'Les phasmes et les insectes sont des êtres vivants fragiles ! Choisis avec Mimo les gestes gentils qui les protègent.',
  },
  'm8-intro-2': {
    file: 'm8-intro-2.mp3',
    speaker: 'mimo',
    text: 'Comment agir en vrai ami de la nature quand on croise un phasme ou un insecte ? Choisis la meilleure réaction dans chaque situation !',
  },
  'm8-intro-3': {
    file: 'm8-intro-3.mp3',
    speaker: 'mimo',
    text: 'Un bon naturaliste respecte toujours le vivant. À travers six situations concrètes, découvre comment observer, manipuler prudemment et préserver les insectes et leurs milieux.',
  },
  'm8-intro-4': {
    file: 'm8-intro-4.mp3',
    speaker: 'mimo',
    text: 'La démarche scientifique s’accompagne d’éthique et de respect de la biodiversité. Analyse six cas pratiques : manipulation, mue, préservation des habitats et gestion responsable d’espèces d’élevage.',
  },
  'm8-conclusion': {
    file: 'm8-conclusion.mp3',
    speaker: 'mimo',
    text: 'Félicitations ! Tu es un vrai protecteur des insectes !',
  },
  'm8-conclusion-1': {
    file: 'm8-conclusion-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais prendre soin des petites bêtes avec douceur et respect !',
  },
  'm8-conclusion-2': {
    file: 'm8-conclusion-2.mp3',
    speaker: 'mimo',
    text: 'Merveilleux ! Tu connais les bons gestes pour protéger les phasmes et tous les insectes.',
  },
  'm8-conclusion-3': {
    file: 'm8-conclusion-3.mp3',
    speaker: 'mimo',
    text: 'Félicitations ! Tu sais observer sans abîmer, protéger les habitats et agir de manière responsable.',
  },
  'm8-conclusion-4': {
    file: 'm8-conclusion-4.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu maîtrises toutes les règles de respect du vivant et de préservation de la biodiversité locale.',
  },
  'm8-rule-1': {
    file: 'm8-rule-1.mp3',
    speaker: 'narrateur',
    text: 'On regarde avec les yeux et on reste doux avec toutes les petites bêtes.',
  },
  'm8-rule-2': {
    file: 'm8-rule-2.mp3',
    speaker: 'narrateur',
    text: 'Un naturaliste observe calmement, demande à un adulte avant de toucher et protège la nature.',
  },
  'm8-rule-3': {
    file: 'm8-rule-3.mp3',
    speaker: 'narrateur',
    text: 'Règle d’or : ne jamais blesser ni déranger, protéger les habitats et ne jamais relâcher un animal d’élevage.',
  },
  'm8-rule-4': {
    file: 'm8-rule-4.mp3',
    speaker: 'narrateur',
    text: 'Éthique du naturaliste : prudence et accord d’un adulte lors des observations, respect des phases de mue, défense des habitats et interdiction de relâcher des espèces exotiques.',
  },
  'm8-sit-observer-1': {
    file: 'm8-sit-observer-1.mp3',
    speaker: 'narrateur',
    text: 'Tu vois un phasme tranquille sur sa feuille. Que fais-tu ?',
  },
  'm8-sit-observer-2': {
    file: 'm8-sit-observer-2.mp3',
    speaker: 'narrateur',
    text: 'Un phasme feuille se repose tranquillement sur son rameau. Comment l’observer ?',
  },
  'm8-sit-observer-3': {
    file: 'm8-sit-observer-3.mp3',
    speaker: 'narrateur',
    text: 'Pendant la journée, un phasme reste parfaitement immobile pour économiser son énergie et se camoufler. Quel comportement adopter ?',
  },
  'm8-sit-observer-4': {
    file: 'm8-sit-observer-4.mp3',
    speaker: 'narrateur',
    text: 'Lors d’une séance d’observation en classe ou au jardin, tu repères un insecte calme et immobile. Quelle attitude scientifique choisir ?',
  },
  'm8-sit-manipuler-1': {
    file: 'm8-sit-manipuler-1.mp3',
    speaker: 'narrateur',
    text: 'Un joli petit phasme est posé sur la table d’atelier. Que dois-tu faire ?',
  },
  'm8-sit-manipuler-2': {
    file: 'm8-sit-manipuler-2.mp3',
    speaker: 'narrateur',
    text: 'Lors d’un atelier nature, tu aimerais voir un phasme de plus près dans ta main. Que fais-tu d’abord ?',
  },
  'm8-sit-manipuler-3': {
    file: 'm8-sit-manipuler-3.mp3',
    speaker: 'narrateur',
    text: 'Un enseignant te montre un phasme d’atelier. Comment savoir si et comment on peut le manipuler sans danger ?',
  },
  'm8-sit-manipuler-4': {
    file: 'm8-sit-manipuler-4.mp3',
    speaker: 'narrateur',
    text: 'Lors d’une animation pédagogique avec spécimens d’élevage, quelle règle encadre la manipulation ?',
  },
  'm8-sit-pattes-2': {
    file: 'm8-sit-pattes-2.mp3',
    speaker: 'narrateur',
    text: 'Le phasme est accroché très fort par ses pattes à une feuille, ou est en train de changer de peau pendant la mue. Que faut-il faire ?',
  },
  'm8-sit-pattes-3': {
    file: 'm8-sit-pattes-3.mp3',
    speaker: 'narrateur',
    text: 'Un phasme s’accroche fermement avec les griffes de ses pattes, ou commence à sortir de son ancienne carapace. Comment agir ?',
  },
  'm8-sit-pattes-4': {
    file: 'm8-sit-pattes-4.mp3',
    speaker: 'narrateur',
    text: 'Un juvénile reste immobile, suspendu sous sa cuticule fendue pendant une mue, ou s’agrippe à une tige. Que dois-tu éviter absolument ?',
  },
  'm8-sit-habitats-2': {
    file: 'm8-sit-habitats-2.mp3',
    speaker: 'narrateur',
    text: 'Au jardin ou dans le parc, où vivent et mangent les insectes sauvages ? Que faire pour les aider ?',
  },
  'm8-sit-habitats-3': {
    file: 'm8-sit-habitats-3.mp3',
    speaker: 'narrateur',
    text: 'Les insectes ont besoin de fleurs, de haies et de feuilles au sol pour vivre. Quel geste protège le mieux leur habitat ?',
  },
  'm8-sit-habitats-4': {
    file: 'm8-sit-habitats-4.mp3',
    speaker: 'narrateur',
    text: 'La disparition des insectes est liée à la perte de leurs milieux et aux produits chimiques. Quelle action concrète favorise leur habitat ?',
  },
  'm8-sit-relacher-3': {
    file: 'm8-sit-relacher-3.mp3',
    speaker: 'narrateur',
    text: 'Des élèves ont élevé des phasmes feuilles tropicaux en classe. À la fin de l’année, peut-on les déposer en liberté dans la forêt voisine ?',
  },
  'm8-sit-relacher-4': {
    file: 'm8-sit-relacher-4.mp3',
    speaker: 'narrateur',
    text: 'À l’issue d’un élevage pédagogique de Phyllium philippinicum, quelqu’un propose de libérer les phasmes dans une forêt européenne. Quelle est la bonne décision ?',
  },
  'm8-sit-impressionnants-1': {
    file: 'm8-sit-impressionnants-1.mp3',
    speaker: 'narrateur',
    text: 'Tu vois dans la maison une grosse araignée ou un scarabée qui impressionne un peu. Que fais-tu ?',
  },
  'm8-sit-impressionnants-2': {
    file: 'm8-sit-impressionnants-2.mp3',
    speaker: 'narrateur',
    text: 'Une grande araignée ou un insecte impressionnant se promène sur le mur. Comment réagir avec respect ?',
  },
  'm8-sit-impressionnants-3': {
    file: 'm8-sit-impressionnants-3.mp3',
    speaker: 'narrateur',
    text: 'Même si une grosse araignée, un scarabée cornu ou un mille-pattes impressionne, il est utile à l’équilibre du jardin. Que faire s’il est entré à l’intérieur ?',
  },
  'm8-sit-impressionnants-4': {
    file: 'm8-sit-impressionnants-4.mp3',
    speaker: 'narrateur',
    text: 'Chaque arthropode joue un rôle écologique clé. Face à un animal qui impressionne ou fait un peu peur, quelle réaction privilégier ?',
  },
  'games-intro': {
    file: 'games-intro.mp3',
    speaker: 'narrateur',
    text: 'Choisis un mini-jeu calme et rejouable avec Mimo, sans chronomètre ni pénalité.',
  },
  'games-intro-1': {
    file: 'games-intro-1.mp3',
    speaker: 'narrateur',
    text: 'Amuse-toi doucement avec les douze mini-jeux ! Touche celui que tu veux essayer.',
  },
  'games-intro-2': {
    file: 'games-intro-2.mp3',
    speaker: 'narrateur',
    text: 'Tous les douze mini-jeux sont ouverts sans chronomètre, du cherche et trouve jusqu’au laboratoire à la loupe.',
  },
  'games-intro-3': {
    file: 'games-intro-3.mp3',
    speaker: 'narrateur',
    text: 'Explore ces douze mini-jeux rejouables à la souris, au doigt ou au clavier : chaque partie tire de nouveaux éléments.',
  },
  'games-intro-4': {
    file: 'games-intro-4.mp3',
    speaker: 'narrateur',
    text: 'Douze mini-jeux scientifiques adaptatifs avec tirages aléatoires renouvelés et zéro chronomètre.',
  },
  'games-intro-advanced': {
    file: 'games-intro-advanced.mp3',
    speaker: 'narrateur',
    text: 'Tous les mini-jeux sont jouables à la souris, au doigt et au clavier, sans chronomètre ni pénalité, avec tirages variés et explications scientifiques.',
  },
  'g1-intro-1': {
    file: 'g1-intro-1.mp3',
    speaker: 'mimo',
    text: 'C’est l’heure de jouer à cache-cache ! Retrouve les phasmes cachés dans les feuilles.',
  },
  'g1-intro-2': {
    file: 'g1-intro-2.mp3',
    speaker: 'mimo',
    text: 'Nouveau tirage ! Les phasmes changent de cachette à chaque partie. Ouvre grand les yeux !',
  },
  'g1-intro-3': {
    file: 'g1-intro-3.mp3',
    speaker: 'mimo',
    text: 'Dans ce mini-jeu rejouable, les scènes et les positions des phasmes changent à chaque essai.',
  },
  'g1-intro-4': {
    file: 'g1-intro-4.mp3',
    speaker: 'mimo',
    text: 'Entraîne ton œil d’entomologiste à déceler l’homotypie foliaire sur des emplacements renouvelés.',
  },
  'g1-done-1': {
    file: 'g1-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu as trouvé tous les phasmes cachés dans cette partie !',
  },
  'g1-done-2': {
    file: 'g1-done-2.mp3',
    speaker: 'mimo',
    text: 'Super coup d’œil ! Tu peux lancer un nouveau tirage quand tu veux.',
  },
  'g1-done-3': {
    file: 'g1-done-3.mp3',
    speaker: 'mimo',
    text: 'Excellent repérage ! Chaque partie tire au sort de nouvelles cachettes.',
  },
  'g1-done-4': {
    file: 'g1-done-4.mp3',
    speaker: 'mimo',
    text: 'Magnifique précision d’observation ! Recommence avec un nouveau tirage pour varier les scènes.',
  },
  'g2-intro-1': {
    file: 'g2-intro-1.mp3',
    speaker: 'mimo',
    text: 'Retourne deux cartes pour trouver celles qui montrent la même image de nature !',
  },
  'g2-intro-2': {
    file: 'g2-intro-2.mp3',
    speaker: 'mimo',
    text: 'Exerce ta mémoire avec de vraies photographies de phasmes, de plantes et d’insectes !',
  },
  'g2-intro-3': {
    file: 'g2-intro-3.mp3',
    speaker: 'mimo',
    text: 'À chaque partie, de nouvelles paires sont tirées au sort dans l’herbier photographique.',
  },
  'g2-intro-4': {
    file: 'g2-intro-4.mp3',
    speaker: 'mimo',
    text: 'Associe chaque couple photographique sans limite de temps et découvre une anecdote scientifique à chaque paire.',
  },
  'g2-done-1': {
    file: 'g2-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu as retrouvé toutes les paires de photos !',
  },
  'g2-done-2': {
    file: 'g2-done-2.mp3',
    speaker: 'mimo',
    text: 'Magnifique mémoire ! Essaie un nouveau tirage pour voir d’autres photographies.',
  },
  'g2-done-3': {
    file: 'g2-done-3.mp3',
    speaker: 'mimo',
    text: 'Toutes les paires sont réunies ! Tu reconnais maintenant bien des espèces et plantes.',
  },
  'g2-done-4': {
    file: 'g2-done-4.mp3',
    speaker: 'mimo',
    text: 'Bravo jeune entomologiste ! Relance un nouveau tirage parmi les 14 planches de la banque.',
  },
  'g2-memory-instruction-1': {
    file: 'g2-memory-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Touche deux cartes pour les retourner et trouver celles qui vont par deux.',
  },
  'g2-memory-instruction-2': {
    file: 'g2-memory-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Trouve les paires de photos identiques : zéro chrono, prends ton temps !',
  },
  'g2-memory-instruction-3': {
    file: 'g2-memory-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Retourne deux cartes : si ce sont les mêmes photos, tu découvres une anecdote naturaliste.',
  },
  'g2-memory-instruction-4': {
    file: 'g2-memory-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Apparie chaque duo photographique à la souris, au doigt ou au clavier.',
  },
  'g3-intro-1': {
    file: 'g3-intro-1.mp3',
    speaker: 'mimo',
    text: 'Les morceaux de l’image sont mélangés ! Remets-les ensemble pour revoir le phasme feuille.',
  },
  'g3-intro-2': {
    file: 'g3-intro-2.mp3',
    speaker: 'mimo',
    text: 'Choisis ta photo préférée puis remets ses six morceaux en place !',
  },
  'g3-intro-3': {
    file: 'g3-intro-3.mp3',
    speaker: 'mimo',
    text: 'Observe bien les pattes, les feuilles et les nervures pour assembler ce puzzle à neuf pièces.',
  },
  'g3-intro-4': {
    file: 'g3-intro-4.mp3',
    speaker: 'mimo',
    text: 'Reconstitue à la souris, au doigt ou au clavier la photographie du phasme en douze pièces.',
  },
  'g3-done-1': {
    file: 'g3-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Le phasme feuille est tout entier sur ta belle photo !',
  },
  'g3-done-2': {
    file: 'g3-done-2.mp3',
    speaker: 'mimo',
    text: 'Super assemblage ! Tu peux maintenant essayer une autre photo de phasme.',
  },
  'g3-done-3': {
    file: 'g3-done-3.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Tu reconnais très bien chaque détail anatomique du phasme.',
  },
  'g3-done-4': {
    file: 'g3-done-4.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Essaie les autres stades pour comparer leurs morphologies.',
  },
  'g3-puzzle-instruction-1': {
    file: 'g3-puzzle-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Glisse chaque morceau dans la bonne case, ou touche d’abord un morceau puis sa case.',
  },
  'g3-puzzle-instruction-2': {
    file: 'g3-puzzle-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Assemble les six pièces sur le modèle, puis change de photo si tu veux rejouer.',
  },
  'g3-puzzle-instruction-3': {
    file: 'g3-puzzle-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Observe nervures et pattes pour placer les neuf pièces ; affiche le modèle si besoin.',
  },
  'g3-puzzle-instruction-4': {
    file: 'g3-puzzle-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Reconstitue les douze pièces du cliché naturaliste en observant l’orientation des pattes et folioles.',
  },
  'g4-intro-1': {
    file: 'g4-intro-1.mp3',
    speaker: 'mimo',
    text: 'Où vont la tête, les pattes et l’abdomen-feuille ? Replace les étiquettes avec Mimo !',
  },
  'g4-intro-2': {
    file: 'g4-intro-2.mp3',
    speaker: 'mimo',
    text: 'À toi de jouer ! Place chaque étiquette au bon endroit sur le schéma du phasme feuille.',
  },
  'g4-intro-3': {
    file: 'g4-intro-3.mp3',
    speaker: 'mimo',
    text: 'Entraîne-toi à replacer les parties du corps avec des étiquettes mélangées à chaque partie.',
  },
  'g4-intro-4': {
    file: 'g4-intro-4.mp3',
    speaker: 'mimo',
    text: 'Reconstitue intégralement l’anatomie externe de Phyllium philippinicum au glisser-déposer ou au clic.',
  },
  'g4-done-1': {
    file: 'g4-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu connais bien la tête, les pattes et le dos du phasme !',
  },
  'g4-done-2': {
    file: 'g4-done-2.mp3',
    speaker: 'mimo',
    text: 'Super ! Toutes les étiquettes sont à leur vraie place.',
  },
  'g4-done-3': {
    file: 'g4-done-3.mp3',
    speaker: 'mimo',
    text: 'Bien joué ! Les six pattes partent toujours du thorax, jamais de l’abdomen.',
  },
  'g4-done-4': {
    file: 'g4-done-4.mp3',
    speaker: 'mimo',
    text: 'Anatomie validée sans faute ! Essaie un nouveau tirage pour confirmer tes repères.',
  },
  'g5-intro-1': {
    file: 'g5-intro-1.mp3',
    speaker: 'mimo',
    text: 'De nouveaux petits animaux sont arrivés ! Compte leurs pattes pour savoir qui est un insecte.',
  },
  'g5-intro-2': {
    file: 'g5-intro-2.mp3',
    speaker: 'mimo',
    text: 'Attention aux pièges : un cloporte ou un ver de terre ne sont pas des insectes ! Trie cette nouvelle série.',
  },
  'g5-intro-3': {
    file: 'g5-intro-3.mp3',
    speaker: 'mimo',
    text: 'À chaque partie, de nouveaux animaux du jardin ou des champs sont tirés au sort. Compte les pattes et observe les antennes !',
  },
  'g5-intro-4': {
    file: 'g5-intro-4.mp3',
    speaker: 'mimo',
    text: 'Teste ta rigueur zoologique sur une banque élargie à onze animaux.',
  },
  'g5-done-1': {
    file: 'g5-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais compter les six pattes comme un vrai petit observateur !',
  },
  'g5-done-2': {
    file: 'g5-done-2.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Relance un nouveau tirage pour découvrir les autres animaux de la banque.',
  },
  'g5-done-3': {
    file: 'g5-done-3.mp3',
    speaker: 'mimo',
    text: 'Super tri ! Tu ne te laisses plus piéger par le cloporte, le mille-pattes ni l’araignée.',
  },
  'g5-done-4': {
    file: 'g5-done-4.mp3',
    speaker: 'mimo',
    text: 'Sans faute ! Tu maîtrises parfaitement les critères diagnostiques de la classe des Insectes.',
  },
  'g6-intro-1': {
    file: 'g6-intro-1.mp3',
    speaker: 'mimo',
    text: 'De l’œuf tout brun au grand phasme, remets les images du début à la fin !',
  },
  'g6-intro-2': {
    file: 'g6-intro-2.mp3',
    speaker: 'mimo',
    text: 'Les étapes sont mélangées ! Replace chaque photo au bon numéro.',
  },
  'g6-intro-3': {
    file: 'g6-intro-3.mp3',
    speaker: 'mimo',
    text: 'Retrouve l’ordre exact de la croissance sans chrysalide du phasme feuille.',
  },
  'g6-intro-4': {
    file: 'g6-intro-4.mp3',
    speaker: 'mimo',
    text: 'Reconstitue le développement hémimétabole de l’œuf à l’imago puis valide le mécanisme de la mue.',
  },
  'g6-done-1': {
    file: 'g6-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Du petit œuf au grand phasme feuille, tout est dans l’ordre !',
  },
  'g6-done-2': {
    file: 'g6-done-2.mp3',
    speaker: 'mimo',
    text: 'Super ! Tu te souviens parfaitement comment le phasme grandit.',
  },
  'g6-done-3': {
    file: 'g6-done-3.mp3',
    speaker: 'mimo',
    text: 'Parfait ! L’ordre chronologique et l’étape de la mue sont bien maîtrisés.',
  },
  'g6-done-4': {
    file: 'g6-done-4.mp3',
    speaker: 'mimo',
    text: 'Sans faute ! Le développement par mues successives n’a plus de secret pour toi.',
  },
  'g7-intro-1': {
    file: 'g7-intro-1.mp3',
    speaker: 'mimo',
    text: 'Je te donne des petits secrets sur un animal ! Sauras-tu trouver sa photo ?',
  },
  'g7-intro-2': {
    file: 'g7-intro-2.mp3',
    speaker: 'mimo',
    text: 'Lis bien le premier indice, puis demande d’autres indices si tu veux pour deviner quel animal se cache !',
  },
  'g7-intro-3': {
    file: 'g7-intro-3.mp3',
    speaker: 'mimo',
    text: 'Chaque série tire au sort de nouveaux animaux parmi dix espèces réelles. Observe bien chaque indice scientifique !',
  },
  'g7-intro-4': {
    file: 'g7-intro-4.mp3',
    speaker: 'mimo',
    text: 'Enquête naturaliste : exploite les indices morphologiques et écologiques progressifs pour identifier chaque animal.',
  },
  'g7-done-1': {
    file: 'g7-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu connais très bien les petits animaux de la nature !',
  },
  'g7-done-2': {
    file: 'g7-done-2.mp3',
    speaker: 'mimo',
    text: 'Super détective nature ! Lance un nouveau tirage pour découvrir d’autres devinettes.',
  },
  'g7-done-3': {
    file: 'g7-done-3.mp3',
    speaker: 'mimo',
    text: 'Félicitations ! Tu sais relier chaque indice à son animal grâce à la démarche d’observation.',
  },
  'g7-done-4': {
    file: 'g7-done-4.mp3',
    speaker: 'mimo',
    text: 'Magnifique enquête entomologique ! Tu as identifié chaque espèce avec rigueur.',
  },
  'g7-riddle-instruction-1': {
    file: 'g7-riddle-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Écoute les indices et touche la photo du bon animal !',
  },
  'g7-riddle-instruction-2': {
    file: 'g7-riddle-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Lis ou écoute l’indice, puis choisis la photographie correspondante.',
  },
  'g7-riddle-instruction-3': {
    file: 'g7-riddle-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Déduis l’animal grâce au premier indice : tu peux révéler d’autres indices gratuitement.',
  },
  'g7-riddle-instruction-4': {
    file: 'g7-riddle-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Identifie chaque espèce à partir des indices progressifs sans précipitation.',
  },
  'g8-intro-1': {
    file: 'g8-intro-1.mp3',
    speaker: 'mimo',
    text: 'Nouvelle assiette végétale ! Aide le phasme à trouver uniquement ses bonnes feuilles.',
  },
  'g8-intro-2': {
    file: 'g8-intro-2.mp3',
    speaker: 'mimo',
    text: 'Trouve à chaque tour quelle plante est un bon repas d’herbivore, sans tomber dans les pièges !',
  },
  'g8-intro-3': {
    file: 'g8-intro-3.mp3',
    speaker: 'mimo',
    text: 'À chaque partie, les questions changent d’ordre : identifie les plantes adaptées à certaines espèces de phasmes.',
  },
  'g8-intro-4': {
    file: 'g8-intro-4.mp3',
    speaker: 'mimo',
    text: 'Rappelle-toi : tous les phasmes sont phytophages, mais chaque espèce consomme ses plantes hôtes spécifiques.',
  },
  'g8-done-1': {
    file: 'g8-done-1.mp3',
    speaker: 'mimo',
    text: 'Miam ! Tu connais très bien le menu préféré du phasme feuille !',
  },
  'g8-done-2': {
    file: 'g8-done-2.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Le phasme est bien un insecte herbivore qui croque des feuilles adaptées.',
  },
  'g8-done-3': {
    file: 'g8-done-3.mp3',
    speaker: 'mimo',
    text: 'Super ! Tu sais qu’en élevage ronce ou chêne fonctionnent pour certaines espèces, tandis que le régime dépend toujours de l’espèce.',
  },
  'g8-done-4': {
    file: 'g8-done-4.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Tu maîtrises le régime phytophage et la diversité des plantes hôtes chez les Phasmatodea.',
  },
  'g8-rule-1': {
    file: 'g8-rule-1.mp3',
    speaker: 'narrateur',
    text: 'Le phasme mange uniquement des feuilles vertes adaptées.',
  },
  'g8-rule-2': {
    file: 'g8-rule-2.mp3',
    speaker: 'narrateur',
    text: 'Le phasme est herbivore : ronce et chêne servent souvent en élevage.',
  },
  'g8-rule-3': {
    file: 'g8-rule-3.mp3',
    speaker: 'narrateur',
    text: 'Attention : les phasmes sont phytophages, mais leurs plantes nourricières dépendent de chaque espèce.',
  },
  'g8-rule-4': {
    file: 'g8-rule-4.mp3',
    speaker: 'narrateur',
    text: 'Régime phytophage sélectif : ronce et chêne nourrissent plusieurs espèces en captivité, le goyavier correspond à des espèces tropicales.',
  },
  'g8-round-charme-1': {
    file: 'g8-round-charme-1.mp3',
    speaker: 'narrateur',
    text: 'Parmi ces images, quelles feuilles bien nervurées conviennent à certains phasmes ?',
  },
  'g8-round-charme-2': {
    file: 'g8-round-charme-2.mp3',
    speaker: 'narrateur',
    text: 'Quel bouquet de feuilles vertes d’arbre peut aussi nourrir des phasmes en élevage ?',
  },
  'g8-round-charme-3': {
    file: 'g8-round-charme-3.mp3',
    speaker: 'narrateur',
    text: 'Certaines espèces acceptent des arbres feuillus européens comme le charme ou le hêtre : lequel est-ce ?',
  },
  'g8-round-charme-4': {
    file: 'g8-round-charme-4.mp3',
    speaker: 'narrateur',
    text: 'Outre la ronce et le chêne, quel feuillage caduc nervuré sert en captivité selon les espèces ?',
  },
  'g9-intro-1': {
    file: 'g9-intro-1.mp3',
    speaker: 'mimo',
    text: 'Regarde bien nos deux photos ! Saura-tu reconnaître la femelle et le mâle ?',
  },
  'g9-intro-2': {
    file: 'g9-intro-2.mp3',
    speaker: 'mimo',
    text: 'Dans ce jeu rapide de comparaison, l’ordre des questions change à chaque nouvelle partie.',
  },
  'g9-intro-3': {
    file: 'g9-intro-3.mp3',
    speaker: 'mimo',
    text: 'Compare chaque critère morphologique chez Phyllium philippinicum sans chronomètre !',
  },
  'g9-intro-4': {
    file: 'g9-intro-4.mp3',
    speaker: 'mimo',
    text: 'Observe les spécimens photographiés et identifie précisément mâle et femelle, des caractères propres à cette espèce.',
  },
  'g9-done-1': {
    file: 'g9-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu sais très bien faire la différence entre les deux !',
  },
  'g9-done-2': {
    file: 'g9-done-2.mp3',
    speaker: 'mimo',
    text: 'Super coup d’œil ! Relance un nouveau tirage pour mélanger encore les questions.',
  },
  'g9-done-3': {
    file: 'g9-done-3.mp3',
    speaker: 'mimo',
    text: 'Parfait ! Tu reconnais silhouette, antennes, taille et ailes chez Phyllium philippinicum.',
  },
  'g9-done-4': {
    file: 'g9-done-4.mp3',
    speaker: 'mimo',
    text: 'Excellent ! Tu sais décrire ce dimorphisme sexuel tout en sachant qu’il varie selon les espèces.',
  },
  'g9-q-profil-1': {
    file: 'g9-q-profil-1.mp3',
    speaker: 'narrateur',
    text: 'Qui a un grand ventre tout arrondi qui dépasse sur les côtés, comme une feuille large ?',
  },
  'g9-q-profil-2': {
    file: 'g9-q-profil-2.mp3',
    speaker: 'narrateur',
    text: 'Regarde le dos des deux phasmes : chez qui voit-on de grandes feuilles très arrondies et courtes ?',
  },
  'g9-q-profil-3': {
    file: 'g9-q-profil-3.mp3',
    speaker: 'narrateur',
    text: 'Chez Phyllium philippinicum, quel individu possède des élytres foliaires très larges mais ne décolle jamais ?',
  },
  'g9-q-profil-4': {
    file: 'g9-q-profil-4.mp3',
    speaker: 'narrateur',
    text: 'Chez Phyllium philippinicum, qui combine élytres protecteurs courts et abdomen élargi sans ailes de vol ?',
  },
  'g10-intro-1': {
    file: 'g10-intro-1.mp3',
    speaker: 'mimo',
    text: 'Est-ce vrai ou est-ce faux ? Regarde bien la photo puis donne ton avis !',
  },
  'g10-intro-2': {
    file: 'g10-intro-2.mp3',
    speaker: 'mimo',
    text: 'Mimo te lance des affirmations sur les phasmes et les insectes : à toi de dire Vrai ou Faux !',
  },
  'g10-intro-3': {
    file: 'g10-intro-3.mp3',
    speaker: 'mimo',
    text: 'Chaque partie tire de nouvelles questions au hasard avec de vraies explications scientifiques.',
  },
  'g10-intro-4': {
    file: 'g10-intro-4.mp3',
    speaker: 'mimo',
    text: 'Valide ou corrige chaque affirmation scientifique : aucune pénalité en cas d’erreur, on apprend en essayant.',
  },
  'g10-done-1': {
    file: 'g10-done-1.mp3',
    speaker: 'mimo',
    text: 'Super ! Tu es très fort au Vrai ou Faux de la nature !',
  },
  'g10-done-2': {
    file: 'g10-done-2.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu connais plein de vrais secrets sur les phasmes feuilles !',
  },
  'g10-done-3': {
    file: 'g10-done-3.mp3',
    speaker: 'mimo',
    text: 'Excellent ! Tu évites même les pièges classiques sur les araignées et la mue !',
  },
  'g10-done-4': {
    file: 'g10-done-4.mp3',
    speaker: 'mimo',
    text: 'Félicitations jeune entomologiste ! Relance un nouveau tirage pour explorer toute la banque.',
  },
  'g10-tf-instruction-1': {
    file: 'g10-tf-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Écoute la phrase et choisis Vrai ou Faux.',
  },
  'g10-tf-instruction-2': {
    file: 'g10-tf-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Observe la photo, lis la phrase et choisis Vrai ou Faux.',
  },
  'g10-tf-instruction-3': {
    file: 'g10-tf-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Décide si chaque affirmation scientifique est vraie ou fausse.',
  },
  'g10-tf-instruction-4': {
    file: 'g10-tf-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Analyse chaque proposition scientifique : Vrai ou Faux ?',
  },
  'g11-intro-1': {
    file: 'g11-intro-1.mp3',
    speaker: 'mimo',
    text: 'Trois images se ressemblent, mais une image s’est trompée de groupe ! Laquelle ?',
  },
  'g11-intro-2': {
    file: 'g11-intro-2.mp3',
    speaker: 'mimo',
    text: 'Observe bien toutes les photographies et touche l’intrus !',
  },
  'g11-intro-3': {
    file: 'g11-intro-3.mp3',
    speaker: 'mimo',
    text: 'Un seul élément n’appartient pas à la même famille ou ne suit pas la même règle. À toi de jouer !',
  },
  'g11-intro-4': {
    file: 'g11-intro-4.mp3',
    speaker: 'mimo',
    text: 'Analyse le critère commun du groupe photographique et isole le spécimen intrus avec sa justification.',
  },
  'g11-done-1': {
    file: 'g11-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu as trouvé tous les intrus sans te tromper !',
  },
  'g11-done-2': {
    file: 'g11-done-2.mp3',
    speaker: 'mimo',
    text: 'Quel œil ! Tu sais très bien classer les animaux, les plantes et les décors !',
  },
  'g11-done-3': {
    file: 'g11-done-3.mp3',
    speaker: 'mimo',
    text: 'Super ! Chaque intrus a trouvé son explication scientifique grâce à tes observations.',
  },
  'g11-done-4': {
    file: 'g11-done-4.mp3',
    speaker: 'mimo',
    text: 'Excellent esprit de classification naturaliste ! Relance un tirage pour varier les groupes.',
  },
  'g11-odd-instruction-1': {
    file: 'g11-odd-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Touche l’image qui est différente des autres !',
  },
  'g11-odd-instruction-2': {
    file: 'g11-odd-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Trouve l’intrus qui ne suit pas la même règle que ses voisins.',
  },
  'g11-odd-instruction-3': {
    file: 'g11-odd-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Compare attentivement les photos et sélectionne l’intrus du groupe.',
  },
  'g11-odd-instruction-4': {
    file: 'g11-odd-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Identifie l’intrus biologique ou écologique parmi ces spécimens photographiés.',
  },
  'g12-intro-1': {
    file: 'g12-intro-1.mp3',
    speaker: 'mimo',
    text: 'Tourne le phasme feuille dans tous les sens en 3D, puis regarde les photos avec la grande loupe !',
  },
  'g12-intro-2': {
    file: 'g12-intro-2.mp3',
    speaker: 'mimo',
    text: 'Bienvenue au laboratoire ! Fais tourner la femelle, le mâle, le jeune et l’œuf en 3D ou passe à la loupe.',
  },
  'g12-intro-3': {
    file: 'g12-intro-3.mp3',
    speaker: 'mimo',
    text: 'Observe nos modèles 3D sous tous les angles, surtout de profil pour voir la finesse des feuilles, ou explore à la loupe.',
  },
  'g12-intro-4': {
    file: 'g12-intro-4.mp3',
    speaker: 'mimo',
    text: 'Station d’observation 3D et macroscopique : examine le relief dorsal, la finesse foliaire et les repères anatomiques.',
  },
  'g12-done-1': {
    file: 'g12-done-1.mp3',
    speaker: 'mimo',
    text: 'Bravo ! Tu observes le phasme comme un vrai petit chercheur, en 3D et à la loupe !',
  },
  'g12-done-2': {
    file: 'g12-done-2.mp3',
    speaker: 'mimo',
    text: 'Super séance au laboratoire ! Tu peux continuer à faire tourner les modèles 3D et tout zoomer librement.',
  },
  'g12-done-3': {
    file: 'g12-done-3.mp3',
    speaker: 'mimo',
    text: 'Félicitations ! Tu sais observer les stades de vie en 3D à 360 degrés et manier la loupe d’entomologiste.',
  },
  'g12-done-4': {
    file: 'g12-done-4.mp3',
    speaker: 'mimo',
    text: 'Excellente observation morphologique ! Tu maîtrises la visionneuse 3D anatomique et la loupe macroscopique.',
  },
  'g12-3d-instruction-1': {
    file: 'g12-3d-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Fais glisser pour tourner le phasme, regarde-le aussi sur le côté et touche les ronds numérotés !',
  },
  'g12-3d-instruction-2': {
    file: 'g12-3d-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Fais tourner le modèle à la souris ou au doigt, zoome de près et touche chaque repère numéroté.',
  },
  'g12-3d-instruction-3': {
    file: 'g12-3d-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Pivote le spécimen sur 360 degrés, passe en vue de profil et clique sur les repères anatomiques.',
  },
  'g12-3d-instruction-4': {
    file: 'g12-3d-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Manipule le spécimen en 3D sous tous les angles, notamment de profil, puis explore chaque repère morphologique.',
  },
  'g12-lab-instruction-1': {
    file: 'g12-lab-instruction-1.mp3',
    speaker: 'narrateur',
    text: 'Glisse ton doigt ou ta souris pour agrandir la photo, puis touche les pastilles numérotées !',
  },
  'g12-lab-instruction-2': {
    file: 'g12-lab-instruction-2.mp3',
    speaker: 'narrateur',
    text: 'Déplace la loupe ou touche une pastille pour observer chaque détail en grand.',
  },
  'g12-lab-instruction-3': {
    file: 'g12-lab-instruction-3.mp3',
    speaker: 'narrateur',
    text: 'Utilise la loupe à la souris, au doigt ou aux flèches pour explorer les détails anatomiques et change de planche.',
  },
  'g12-lab-instruction-4': {
    file: 'g12-lab-instruction-4.mp3',
    speaker: 'narrateur',
    text: 'Inspecte les détails morphologiques à la loupe jusqu’à compléter le quota d’observations.',
  },
  'g12-spot-antennes-1': {
    file: 'g12-spot-antennes-1.mp3',
    speaker: 'narrateur',
    text: 'Deux toutes petites antennes devant la tête pour sentir autour d’elle !',
  },
  'g12-spot-antennes-2': {
    file: 'g12-spot-antennes-2.mp3',
    speaker: 'narrateur',
    text: 'Regarde entre les pattes avant : deux courtes antennes rouge-brun partent de la tête.',
  },
  'g12-spot-antennes-3': {
    file: 'g12-spot-antennes-3.mp3',
    speaker: 'narrateur',
    text: 'Les antennes courtes de la femelle comptent peu d’articles, contrairement à celles du mâle.',
  },
  'g12-spot-antennes-4': {
    file: 'g12-spot-antennes-4.mp3',
    speaker: 'narrateur',
    text: 'Antennes courtes de la femelle de Phyllium philippinicum : organes sensoriels tactiles et olfactifs.',
  },
  'g12-spot-yeux-1': {
    file: 'g12-spot-yeux-1.mp3',
    speaker: 'narrateur',
    text: 'Deux petits yeux ronds de chaque côté de la tête !',
  },
  'g12-spot-yeux-2': {
    file: 'g12-spot-yeux-2.mp3',
    speaker: 'narrateur',
    text: 'Ses yeux sur les côtés surveillent si une branche ou un oiseau bouge.',
  },
  'g12-spot-yeux-3': {
    file: 'g12-spot-yeux-3.mp3',
    speaker: 'narrateur',
    text: 'Deux yeux composés latéraux détectent la lumière et les mouvements tout autour.',
  },
  'g12-spot-yeux-4': {
    file: 'g12-spot-yeux-4.mp3',
    speaker: 'narrateur',
    text: 'Capsule céphalique portant deux yeux composés latéraux dépourvus d’aspect exagéré.',
  },
  'g12-spot-pattes-1': {
    file: 'g12-spot-pattes-1.mp3',
    speaker: 'narrateur',
    text: 'Regarde comme ses six pattes sont élargies comme de petites feuilles vertes !',
  },
  'g12-spot-pattes-2': {
    file: 'g12-spot-pattes-2.mp3',
    speaker: 'narrateur',
    text: 'Les pattes portent de larges expansions plates bordées de petites dents brunes.',
  },
  'g12-spot-pattes-3': {
    file: 'g12-spot-pattes-3.mp3',
    speaker: 'narrateur',
    text: 'Les expansions fémorales et tibiales dissimulent complètement la forme classique des pattes.',
  },
  'g12-spot-pattes-4': {
    file: 'g12-spot-pattes-4.mp3',
    speaker: 'narrateur',
    text: 'Lobes fémoraux élargis à bordure crénelée brunâtre optimisant la rupture de silhouette.',
  },
  'g12-spot-nervures-1': {
    file: 'g12-spot-nervures-1.mp3',
    speaker: 'narrateur',
    text: 'On dirait vraiment les lignes d’une vraie feuille sur son dos !',
  },
  'g12-spot-nervures-2': {
    file: 'g12-spot-nervures-2.mp3',
    speaker: 'narrateur',
    text: 'Une ligne centrale et des traits blancs obliques imitent exactement une feuille nervurée.',
  },
  'g12-spot-nervures-3': {
    file: 'g12-spot-nervures-3.mp3',
    speaker: 'narrateur',
    text: 'Ses deux élytres copient la nervure médiane et les nervures latérales d’une feuille.',
  },
  'g12-spot-nervures-4': {
    file: 'g12-spot-nervures-4.mp3',
    speaker: 'narrateur',
    text: 'Nervation alaire des tegmina reproduisant avec fidélité la structure vasculaire d’une feuille.',
  },
  'g12-spot-taches-1': {
    file: 'g12-spot-taches-1.mp3',
    speaker: 'narrateur',
    text: 'De petites taches marron sur le dos imitent une feuille un peu abîmée !',
  },
  'g12-spot-taches-2': {
    file: 'g12-spot-taches-2.mp3',
    speaker: 'narrateur',
    text: 'Ces marques brun-roux rappellent les taches naturelles des vieilles feuilles d’arbre.',
  },
  'g12-spot-taches-3': {
    file: 'g12-spot-taches-3.mp3',
    speaker: 'narrateur',
    text: 'Le contour bordé de brun achève l’illusion d’une feuille légèrement desséchée sur les bords.',
  },
  'g12-spot-taches-4': {
    file: 'g12-spot-taches-4.mp3',
    speaker: 'narrateur',
    text: 'Les taches asymétriques brunes accentuent le mimétisme cryptique face aux prédateurs visuels.',
  },
  'g12-spot-oeil-macro-1': {
    file: 'g12-spot-oeil-macro-1.mp3',
    speaker: 'narrateur',
    text: 'À la loupe, on dirait un petit ballon beige posé sur le côté de la tête !',
  },
  'g12-spot-oeil-macro-2': {
    file: 'g12-spot-oeil-macro-2.mp3',
    speaker: 'narrateur',
    text: 'En gros plan, l’œil composé ressemble à une fine mosaïque de petites facettes.',
  },
  'g12-spot-oeil-macro-3': {
    file: 'g12-spot-oeil-macro-3.mp3',
    speaker: 'narrateur',
    text: 'Cet œil composé hémisphérique permet au phasme de percevoir les mouvements en restant immobile.',
  },
  'g12-spot-oeil-macro-4': {
    file: 'g12-spot-oeil-macro-4.mp3',
    speaker: 'narrateur',
    text: 'Œil composé à ommatidies offrant un large champ visuel sans rotation importante de la tête.',
  },
  'g12-spot-antennes-macro-1': {
    file: 'g12-spot-antennes-macro-1.mp3',
    speaker: 'narrateur',
    text: 'On voit les petits anneaux bruns qui forment ses deux antennes !',
  },
  'g12-spot-antennes-macro-2': {
    file: 'g12-spot-antennes-macro-2.mp3',
    speaker: 'narrateur',
    text: 'Chaque antenne courte est divisée en petits segments brun-orangé articulés.',
  },
  'g12-spot-antennes-macro-3': {
    file: 'g12-spot-antennes-macro-3.mp3',
    speaker: 'narrateur',
    text: 'Les articles antennaires portent de minuscules poils sensoriels qui goûtent et sentent l’air.',
  },
  'g12-spot-antennes-macro-4': {
    file: 'g12-spot-antennes-macro-4.mp3',
    speaker: 'narrateur',
    text: 'Segmentation courte caractéristique des femelles adultes, avec organe stridulant sur le troisième article.',
  },
  'g12-spot-lobes-macro-1': {
    file: 'g12-spot-lobes-macro-1.mp3',
    speaker: 'narrateur',
    text: 'Même le bord des pattes a de minuscules dents comme une feuille de ronce !',
  },
  'g12-spot-lobes-macro-2': {
    file: 'g12-spot-lobes-macro-2.mp3',
    speaker: 'narrateur',
    text: 'Sur le lobe avant, la bordure verte porte de fines dents brunes très nettes.',
  },
  'g12-spot-lobes-macro-3': {
    file: 'g12-spot-lobes-macro-3.mp3',
    speaker: 'narrateur',
    text: 'La texture granuleuse et les fines soies marginales imitent exactement l’épiderme végétal.',
  },
  'g12-spot-lobes-macro-4': {
    file: 'g12-spot-lobes-macro-4.mp3',
    speaker: 'narrateur',
    text: 'Micro-denticulation marginale du lobe fémoral antérieur renforçant l’homotypie avec les feuilles dentelées.',
  },
  'g12-spot-antennes-male-1': {
    file: 'g12-spot-antennes-male-1.mp3',
    speaker: 'narrateur',
    text: 'Ouah ! Regarde les deux longues baguettes devant sa tête : ce sont ses antennes !',
  },
  'g12-spot-antennes-male-2': {
    file: 'g12-spot-antennes-male-2.mp3',
    speaker: 'narrateur',
    text: 'Le mâle a des antennes presque aussi longues que la moitié de son corps.',
  },
  'g12-spot-antennes-male-3': {
    file: 'g12-spot-antennes-male-3.mp3',
    speaker: 'narrateur',
    text: 'Ces longues antennes multi-articulées détectent de très loin les phéromones des femelles.',
  },
  'g12-spot-antennes-male-4': {
    file: 'g12-spot-antennes-male-4.mp3',
    speaker: 'narrateur',
    text: 'Antennes filiformes longues à nombreux flagellomères : dimorphisme sexuel marqué chez Phyllium philippinicum.',
  },
  'g12-spot-thorax-male-1': {
    file: 'g12-spot-thorax-male-1.mp3',
    speaker: 'narrateur',
    text: 'Ses pattes s’accrochent doucement aux rameaux grâce à de petits crochets !',
  },
  'g12-spot-thorax-male-2': {
    file: 'g12-spot-thorax-male-2.mp3',
    speaker: 'narrateur',
    text: 'Ses six pattes ont de plus petits lobes verts, très agiles pour grimper dans les branches.',
  },
  'g12-spot-thorax-male-3': {
    file: 'g12-spot-thorax-male-3.mp3',
    speaker: 'narrateur',
    text: 'Au bout des tarses, deux griffes et une pelote adhésive lui permettent de tenir sous les feuilles.',
  },
  'g12-spot-thorax-male-4': {
    file: 'g12-spot-thorax-male-4.mp3',
    speaker: 'narrateur',
    text: 'Tarses à cinq articles dotés d’un arolium adhésif et de griffes pour s’ancrer sur les tiges.',
  },
  'g12-spot-ailes-male-1': {
    file: 'g12-spot-ailes-male-1.mp3',
    speaker: 'narrateur',
    text: 'Sous ses petites couvertures vertes, il cache des ailes transparentes pour voler !',
  },
  'g12-spot-ailes-male-2': {
    file: 'g12-spot-ailes-male-2.mp3',
    speaker: 'narrateur',
    text: 'En grossissant le dos, on voit ses longues ailes fines prêtes à se déplier en éventail.',
  },
  'g12-spot-ailes-male-3': {
    file: 'g12-spot-ailes-male-3.mp3',
    speaker: 'narrateur',
    text: 'Ses ailes postérieures membraneuses dépassent largement le long de son abdomen étroit.',
  },
  'g12-spot-ailes-male-4': {
    file: 'g12-spot-ailes-male-4.mp3',
    speaker: 'narrateur',
    text: 'Ailes postérieures fonctionnelles repliées en éventail au repos sous de courts élytres.',
  },
  'g12-spot-coque-1': {
    file: 'g12-spot-coque-1.mp3',
    speaker: 'narrateur',
    text: 'On dirait vraiment de jolies graines sculptées, pas des œufs d’oiseau !',
  },
  'g12-spot-coque-2': {
    file: 'g12-spot-coque-2.mp3',
    speaker: 'narrateur',
    text: 'La coquille toute ridée absorbe la lumière et se confond avec la terre et les écorces.',
  },
  'g12-spot-coque-3': {
    file: 'g12-spot-coque-3.mp3',
    speaker: 'narrateur',
    text: 'Chez les phasmes feuilles, chaque espèce possède sa propre forme sculptée d’œuf.',
  },
  'g12-spot-coque-4': {
    file: 'g12-spot-coque-4.mp3',
    speaker: 'narrateur',
    text: 'Chorion épais brun et sculpté mimant une graine végétale pour protéger l’embryon durant des mois.',
  },
  'g12-spot-opercule-1': {
    file: 'g12-spot-opercule-1.mp3',
    speaker: 'narrateur',
    text: 'Regarde le petit chapeau tout en haut de l’œuf : le bébé s’en servira comme porte de sortie !',
  },
  'g12-spot-opercule-2': {
    file: 'g12-spot-opercule-2.mp3',
    speaker: 'narrateur',
    text: 'Cette petite pointe appelée opercule s’ouvre comme un bouchon au moment de l’éclosion.',
  },
  'g12-spot-opercule-3': {
    file: 'g12-spot-opercule-3.mp3',
    speaker: 'narrateur',
    text: 'En poussant l’opercule par l’intérieur, la jeune nymphe sort de la capsule.',
  },
  'g12-spot-opercule-4': {
    file: 'g12-spot-opercule-4.mp3',
    speaker: 'narrateur',
    text: 'Opercule circulaire apical surmonté d’un capitulum : zone d’ouverture lors de l’éclosion.',
  },
  'settings-voice-test': {
    file: 'settings-voice-test.mp3',
    speaker: 'mimo',
    text: 'Bonjour ! Je suis Mimo le phasme feuille. Observons doucement les feuilles ensemble.',
  },
  'terrarium-intro-1': {
    file: 'terrarium-intro-1.mp3',
    speaker: 'narrateur',
    text: 'Bienvenue dans le terrarium vivant ! Regarde les feuilles de ronce : des phasmes feuilles s’y cachent doucement.',
  },
  'terrarium-intro-2': {
    file: 'terrarium-intro-2.mp3',
    speaker: 'narrateur',
    text: 'Explore ce terrarium en 3D à 360 degrés : observe les quatre stades du phasme feuille, brumise les feuilles et veille sur son équilibre.',
  },
  'terrarium-intro-3': {
    file: 'terrarium-intro-3.mp3',
    speaker: 'narrateur',
    text: 'Observe un écosystème vivant en 3D : les feuilles de ronce, l’humidité douce et les quatre stades de vie de Phyllium philippinicum.',
  },
  'terrarium-intro-4': {
    file: 'terrarium-intro-4.mp3',
    speaker: 'narrateur',
    text: 'Étudie en 3D le micro-habitat de Phyllium philippinicum : homotypie dans les ronces, hygrométrie tropicale, alimentation phytophage et cycle hémimétabole.',
  },
});

export type AudioId = keyof typeof AUDIO_REGISTRY;

/**
 * Retourne l'identifiant audio adapté au niveau (`${baseId}-${level}`) selon la même logique de repli
 * que `pickForLevel` (niveau exact, puis inférieur le plus proche, puis supérieur), sinon `baseId`.
 */
export function resolveLevelAudioId(baseId: string, level: Level): AudioId | undefined {
  const exact = `${baseId}-${level}`;
  if (exact in AUDIO_REGISTRY) return exact as AudioId;
  for (let l = level - 1; l >= 1; l -= 1) {
    const candidate = `${baseId}-${l}`;
    if (candidate in AUDIO_REGISTRY) return candidate as AudioId;
  }
  for (let l = level + 1; l <= 4; l += 1) {
    const candidate = `${baseId}-${l}`;
    if (candidate in AUDIO_REGISTRY) return candidate as AudioId;
  }
  if (baseId in AUDIO_REGISTRY) return baseId as AudioId;
  return undefined;
}
