import { defineMediaRegistry } from '@/core/content/define';
import type { AppIllustrationKey } from './registry';

/**
 * Registre central des médias (photographies libres locales + illustrations vectorielles de repli).
 *
 * Pour remplacer n'importe quelle photographie par votre propre photo :
 * 1. Déposez votre image dans `public/media/photos/` (ex. `ma-photo.jpg` ou `.webp`).
 * 2. Remplacez le champ `photo` ci-dessous par `'ma-photo.jpg'` et mettez à jour `credit` / `photoMeta`.
 *
 * En cas d'absence ou d'erreur de chargement, `MediaFrame` bascule automatiquement sur `illustration`.
 */
export const MEDIA_REGISTRY = defineMediaRegistry<
  AppIllustrationKey,
  | 'phyllium-reference'
  | 'phyllium-male'
  | 'phyllium-oeuf'
  | 'phyllium-eclosion'
  | 'phyllium-jeune'
  | 'phyllium-mue'
  | 'rameau-ronce'
  | 'rameau-chene'
  | 'rameau-botanique'
  | 'mimo-mascotte'
  | 'animal-papillon'
  | 'animal-fourmi'
  | 'animal-coccinelle'
  | 'animal-araignee'
  | 'animal-escargot'
  | 'animal-mille-pattes'
  | 'plante-goyavier'
  | 'plante-framboisier'
  | 'aliment-galets'
  | 'aliment-champignon'
  | 'aliment-pin'
  | 'aliment-pain'
  | 'milieu-feuillage-vert'
  | 'milieu-sable'
  | 'milieu-neige'
  | 'milieu-rocher'
  | 'milieu-ecorce'
  | 'milieu-prairie'
  | 'milieu-foret-temperee'
  | 'animal-abeille'
  | 'animal-libellule'
  | 'animal-cloporte'
  | 'animal-lombric'
  | 'phyllium-anatomie-dorsale'
  | 'phyllium-sprite-femelle'
  | 'phyllium-sprite-male'
  | 'phyllium-sprite-jeune'
  | 'scene-ronce'
  | 'scene-chene'
  | 'scene-canopee'
  | 'scene-lisiere'
>({
  'phyllium-reference': {
    photo: 'phyllium-femelle.webp',
    illustration: 'phyllium-femelle',
    alt: 'Photographie d’une femelle adulte de phasme feuille (Phyllium philippinicum) verte aux pattes lobées et petites taches brunes, posée sur des feuilles automnales',
    credit: 'Photo : Ebe.wiki · CC BY-SA 4.0',
    caption: 'Phyllium philippinicum (femelle adulte)',
    photoMeta: {
      scientificName: 'Phyllium philippinicum',
      author: 'Ebe.wiki',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Phyllium_Philippinicum.jpg',
    },
  },
  'phyllium-male': {
    photo: 'phyllium-male.webp',
    illustration: 'phyllium-male',
    alt: 'Photographie d’un mâle adulte de Phyllium philippinicum au corps élancé, longues antennes, ailes et pattes posées sur un rameau de ronce',
    credit: 'Photo : Drägüs · Domaine public',
    caption: 'Phyllium philippinicum (mâle adulte)',
    photoMeta: {
      scientificName: 'Phyllium philippinicum',
      author: 'Drägüs',
      license: 'Domaine public',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Phyllium_philippinicum_male.jpg',
    },
  },
  'phyllium-oeuf': {
    photo: 'phyllium-oeuf.webp',
    illustration: 'phyllium-oeuf',
    alt: 'Photographie macroscopique d’œufs bruns de phasme feuille (Pulchriphyllium giganteum) évoquant des graines sculptées avec leur petit opercule au sommet',
    credit: 'Photo : Drägüs · Domaine public',
    caption: 'Œufs de phasme feuille (Pulchriphyllium giganteum, aspect de graine)',
    photoMeta: {
      scientificName: 'Pulchriphyllium giganteum',
      author: 'Drägüs',
      license: 'Domaine public',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pulchriphyllium_giganteum_-_eggs.jpg',
    },
  },
  'phyllium-eclosion': {
    photo: 'phyllium-eclosion.webp',
    illustration: 'phyllium-eclosion',
    alt: 'Photographie d’un tout jeune phasme feuille fraîchement éclos (stade L1 rouge vif de Phyllium bioculatum) suspendu sous une feuille',
    credit: 'Photo : Rison Thumboor · CC BY 2.0',
    caption: 'Tout jeune phasme feuille après l’éclosion (Phyllium bioculatum, stade L1)',
    photoMeta: {
      scientificName: 'Phyllium bioculatum',
      author: 'Rison Thumboor',
      license: 'CC BY 2.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Leaf_insect_newly_hatched_nymph_(Phyllium_bioculatum)_(34716432593).jpg',
    },
  },
  'phyllium-jeune': {
    photo: 'phyllium-jeune.webp',
    illustration: 'phyllium-jeune',
    alt: 'Photographie d’un jeune phasme feuille vert (nymphe de Pulchriphyllium pulchrifolium) sans ailes adultes, parfaitement posé sur une feuille verte',
    credit: 'Photo : Doublebears · CC BY-SA 4.0',
    caption: 'Jeune phasme feuille vert (Pulchriphyllium pulchrifolium, stade juvénile)',
    photoMeta: {
      scientificName: 'Pulchriphyllium pulchrifolium',
      author: 'Doublebears',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Phyllium_pulchrifolium_female_nymph.jpg',
    },
  },
  'phyllium-mue': {
    photo: 'phyllium-mue.webp',
    illustration: 'phyllium-mue',
    alt: 'Photographie de la mue d’un phasme feuille (Pulchriphyllium giganteum) suspendu juste sous son ancien exosquelette vide accroché à une feuille de ronce',
    credit: 'Photo : Drägüs · Domaine public',
    caption: 'La mue : sortie de l’ancien exosquelette (Pulchriphyllium giganteum)',
    photoMeta: {
      scientificName: 'Pulchriphyllium giganteum',
      author: 'Drägüs',
      license: 'Domaine public',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Pulchriphyllium_giganteum_-_female_larva_at_exuvia.jpg',
    },
  },
  'rameau-ronce': {
    photo: 'rameau-ronce.webp',
    illustration: 'rameau-ronce',
    alt: 'Photographie d’un rameau de ronce (Rubus fruticosus) montrant ses feuilles vertes dentelées, ses tiges épineuses et des mûres encore vertes',
    credit: 'Photo : Emőke Dénes · CC BY-SA 4.0',
    caption: 'Rameau de ronce (Rubus fruticosus)',
    photoMeta: {
      scientificName: 'Rubus fruticosus',
      author: 'Emőke Dénes',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rubus_fruticosus_1.jpg',
    },
  },
  'rameau-chene': {
    photo: 'rameau-chene.webp',
    illustration: 'rameau-chene',
    alt: 'Photographie d’un rameau de chêne pédonculé (Quercus robur) avec ses feuilles lobées caractéristiques et de jeunes glands verts',
    credit: 'Photo : Emőke Dénes · CC BY-SA 4.0',
    caption: 'Rameau de chêne (Quercus robur)',
    photoMeta: {
      scientificName: 'Quercus robur',
      author: 'Emőke Dénes',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fagales_-_Quercus_robur_-_4.jpg',
    },
  },
  'rameau-botanique': {
    photo: 'rameau-botanique.webp',
    illustration: 'rameau-botanique',
    alt: 'Photographie de feuilles nervurées de charme et de hêtre posées côte à côte montrant la finesse de leurs nervures foliaires',
    credit: 'Photo : AnRo0002 · CC0',
    caption: 'Feuillages nervurés (Carpinus betulus & Fagus sylvatica)',
    photoMeta: {
      scientificName: 'Carpinus betulus & Fagus sylvatica',
      author: 'AnRo0002',
      license: 'CC0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:20130530Hain_Rotbuche.jpg',
    },
  },
  'mimo-mascotte': {
    photo: 'mimo-portrait.webp',
    illustration: 'mimo-mascotte',
    alt: 'Portrait macro photographique de Mimo, femelle de phasme feuille Phyllium philippinicum',
    credit: 'Photo : Drägüs · Domaine public',
    caption: 'Mimo, notre guide naturaliste (Phyllium philippinicum)',
    photoMeta: {
      scientificName: 'Phyllium philippinicum',
      author: 'Drägüs',
      license: 'Domaine public',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Phyllium_siccifolium_-_portrait_of_am_female.JPG',
    },
  },
  'animal-papillon': {
    photo: 'animal-papillon.webp',
    illustration: 'animal-papillon',
    alt: 'Photographie en gros plan d’un papillon Machaon (Papilio machaon) montrant ses grandes ailes, ses 2 antennes et ses pattes posées sur une fleur',
    credit: 'Photo : Zeynel Cebeci · CC BY-SA 3.0',
    caption: 'Papillon Machaon (Insecte · Papilio machaon)',
    photoMeta: {
      scientificName: 'Papilio machaon',
      author: 'Zeynel Cebeci',
      license: 'CC BY-SA 3.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Papilio_machaon_-_Swallowtail_1.jpg',
    },
  },
  'animal-fourmi': {
    photo: 'animal-fourmi.webp',
    illustration: 'animal-fourmi',
    alt: 'Photographie macroscopique d’une fourmi rousse (Formica rufa) de profil montrant ses 6 pattes, ses 2 antennes coudées et ses 3 parties du corps',
    credit: 'Photo : Richard Bartz · CC BY-SA 2.5',
    caption: 'Fourmi rousse (Insecte · Formica rufa)',
    photoMeta: {
      scientificName: 'Formica rufa',
      author: 'Richard Bartz (Munich Makro Freak)',
      license: 'CC BY-SA 2.5',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_Formica_rufa_sideview.jpg',
    },
  },
  'animal-coccinelle': {
    photo: 'animal-coccinelle.webp',
    illustration: 'animal-coccinelle',
    alt: 'Photographie macroscopique d’une coccinelle à sept points (Coccinella septempunctata) posée sur de la mousse verte',
    credit: 'Photo : Flocci Nivis · CC BY 4.0',
    caption: 'Coccinelle à sept points (Insecte · Coccinella septempunctata)',
    photoMeta: {
      scientificName: 'Coccinella septempunctata',
      author: 'Flocci Nivis',
      license: 'CC BY 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:20210409_Coccinella_septempunctata_01.jpg',
    },
  },
  'animal-araignee': {
    photo: 'animal-araignee.webp',
    illustration: 'animal-araignee',
    alt: 'Photographie d’une araignée épeire diadème (Araneus diadematus) sur sa toile avec ses 8 pattes visibles et son corps en deux parties',
    credit: 'Photo : Lucarelli · CC BY-SA 3.0',
    caption: 'Araignée épeire (Arachnide · Araneus diadematus)',
    photoMeta: {
      scientificName: 'Araneus diadematus',
      author: 'Lucarelli',
      license: 'CC BY-SA 3.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Araneus_diadematus,_Livorno_1.JPG',
    },
  },
  'animal-escargot': {
    photo: 'animal-escargot.webp',
    illustration: 'animal-escargot',
    alt: 'Photographie d’un escargot Petit-gris (Cornu aspersum) montrant sa coquille spiralée et son pied musculeux sans pattes',
    credit: 'Photo : Gzen92 · CC BY-SA 4.0',
    caption: 'Escargot Petit-gris (Mollusque · Cornu aspersum)',
    photoMeta: {
      scientificName: 'Cornu aspersum',
      author: 'Gzen92',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cornu_aspersum_(Helix_aspersa).jpg',
    },
  },
  'animal-mille-pattes': {
    photo: 'animal-mille-pattes.webp',
    illustration: 'animal-mille-pattes',
    alt: 'Photographie d’un mille-pattes noir (Tachypodoiulus niger) avançant sur une écorce avec ses nombreux anneaux et ses très nombreuses paires de pattes blanches',
    credit: 'Photo : Holger Krisp · CC BY 3.0',
    caption: 'Mille-pattes iule (Myriapode · Tachypodoiulus niger)',
    photoMeta: {
      scientificName: 'Tachypodoiulus niger',
      author: 'Holger Krisp',
      license: 'CC BY 3.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Schwarze_Schnurf%C3%BC%C3%9Fer_Tachypodoiulus_niger.jpg',
    },
  },
  'plante-goyavier': {
    photo: 'plante-goyavier.webp',
    illustration: 'planche-nature',
    alt: 'Photographie en gros plan de feuilles vertes nervurées de goyavier (Psidium guajava) fixées sur une jeune tige',
    credit: 'Photo : PumpkinSky · CC BY-SA 4.0',
    caption: 'Feuilles de goyavier (Psidium guajava)',
    photoMeta: {
      scientificName: 'Psidium guajava',
      author: 'PumpkinSky',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Psidium_guajava_leaves_LR.jpg',
    },
  },
  'plante-framboisier': {
    photo: 'plante-framboisier.webp',
    illustration: 'planche-nature',
    alt: 'Photographie de feuilles vertes dentelées et de fruits de framboisier (Rubus idaeus)',
    credit: 'Photo : GT1976 · CC BY-SA 4.0',
    caption: 'Feuillage de framboisier (Rubus idaeus)',
    photoMeta: {
      scientificName: 'Rubus idaeus',
      author: 'GT1976',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:2018-06-18_(102)_Rubus_idaeus_(raspberry)_at_Bichlh%C3%A4usl_in_Frankenfels,_Austria.jpg',
    },
  },
  'aliment-galets': {
    photo: 'aliment-galets.webp',
    illustration: 'planche-nature',
    alt: 'Photographie de galets et pierres arrondies de rivière de couleurs grises et beiges',
    credit: 'Photo : Kevstan · CC BY-SA 3.0',
    caption: 'Galets minéraux (non comestibles)',
    photoMeta: {
      scientificName: 'Galets de rivière (minéraux)',
      author: 'Kevstan',
      license: 'CC BY-SA 3.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Riverbed_Stones_at_Cottonwood_Campgrounds_near_Pincher_Creek_Alberta.jpg',
    },
  },
  'aliment-champignon': {
    photo: 'aliment-champignon.webp',
    illustration: 'planche-nature',
    alt: 'Photographie d’un cèpe (Boletus edulis) poussant sur la mousse forestière',
    credit: 'Photo : Holger Krisp · CC BY 3.0',
    caption: 'Champignon forestier (Boletus edulis)',
    photoMeta: {
      scientificName: 'Boletus edulis',
      author: 'Holger Krisp',
      license: 'CC BY 3.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Boletus_edulis_steinpilz.jpg',
    },
  },
  'aliment-pin': {
    photo: 'aliment-pin.webp',
    illustration: 'planche-nature',
    alt: 'Photographie d’un rameau de pin sylvestre (Pinus sylvestris) couvert de fines aiguilles vertes résineuses',
    credit: 'Photo : George Chernilevsky · CC BY-SA 4.0',
    caption: 'Aiguilles de pin sylvestre (Pinus sylvestris)',
    photoMeta: {
      scientificName: 'Pinus sylvestris',
      author: 'George Chernilevsky',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pinus_sylvestris_2020_G1.jpg',
    },
  },
  'aliment-pain': {
    photo: 'aliment-pain.webp',
    illustration: 'planche-nature',
    alt: 'Photographie d’un pain tranché posé sur une planche de cuisine',
    credit: 'Photo : Nutrition, Food Safety & Health · CC0',
    caption: 'Pain tranché (aliment humain)',
    photoMeta: {
      scientificName: 'Pain tranché (aliment humain)',
      author: 'Nutrition, Food Safety & Health',
      license: 'CC0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sliced_loaf_of_sourdough_bread.jpg',
    },
  },
  'milieu-feuillage-vert': {
    photo: 'milieu-feuillage-vert.webp',
    illustration: 'planche-nature',
    alt: 'Photographie d’un sous-bois dense recouvert de larges feuilles vertes lumineuses et nervurées',
    credit: 'Photo : Tiisu Sharif · CC BY-SA 4.0',
    caption: 'Sous-bois feuillu et lumineux',
    photoMeta: {
      scientificName: 'Sous-bois feuillu dense',
      author: 'Tiisu Sharif',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dense_Forest_Undergrowth.jpg',
    },
  },
  'milieu-sable': {
    photo: 'milieu-sable.webp',
    illustration: 'planche-nature',
    alt: 'Photographie de sable doré désertique dessiné par des rides de vent, sans aucune feuille verte',
    credit: 'Photo : Vyacheslav Argenberg · CC BY 4.0',
    caption: 'Sable désertique',
    photoMeta: {
      scientificName: 'Sable dunaire',
      author: 'Vyacheslav Argenberg',
      license: 'CC BY 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sand_ripples,_Dakhla_Oasis,_Egypt.jpg',
    },
  },
  'milieu-neige': {
    photo: 'milieu-neige.webp',
    illustration: 'planche-nature',
    alt: 'Photographie hivernale d’un champ enneigé tout blanc sous un arbre sans feuilles',
    credit: 'Photo : Dietmar Rabich · CC BY-SA 4.0',
    caption: 'Paysage enneigé d’hiver',
    photoMeta: {
      scientificName: 'Sol enneigé',
      author: 'Dietmar Rabich',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Hausd%C3%BClmen,_Felder_am_M%C3%BChlenweg_--_2026_--_0229.jpg',
    },
  },
  'milieu-rocher': {
    photo: 'milieu-rocher.webp',
    illustration: 'planche-nature',
    alt: 'Photographie rapprochée d’une paroi de roche granitique grise et sèche sans feuillage',
    credit: 'Photo : Julian Paren · CC BY-SA 2.0',
    caption: 'Rocher minéral gris',
    photoMeta: {
      scientificName: 'Roche granitique nue',
      author: 'Julian Paren',
      license: 'CC BY-SA 2.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Surface_of_a_granite_boulder,_Rosemarkie_-_geograph.org.uk_-_7391932.jpg',
    },
  },
  'milieu-ecorce': {
    photo: 'milieu-ecorce.webp',
    illustration: 'planche-nature',
    alt: 'Photographie rapprochée d’un gros tronc recouvert d’une écorce brune profondément crevassée',
    credit: 'Photo : Dietmar Rabich · CC BY-SA 4.0',
    caption: 'Écorce d’arbre brune',
    photoMeta: {
      scientificName: 'Sequoiadendron giganteum (écorce)',
      author: 'Dietmar Rabich',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Yosemite_National_Park_(CA,_USA),_Mariposa_Grove_of_Giant_Sequoias_--_2022_--_2760.jpg',
    },
  },
  'milieu-prairie': {
    photo: 'milieu-prairie.webp',
    illustration: 'planche-nature',
    alt: 'Photographie d’une prairie sauvage fleurie bordée de haies et d’arbustes verts',
    credit: 'Photo : Geoff Holland · CC BY-SA 2.0',
    caption: 'Prairie sauvage et haie naturelle',
    photoMeta: {
      scientificName: 'Prairie fleurie sauvage',
      author: 'Geoff Holland',
      license: 'CC BY-SA 2.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Wildflower_Meadow,_Silverlink_Biodiversity_Park,_Shiremoor_-_geograph.org.uk_-_6541915.jpg',
    },
  },
  'milieu-foret-temperee': {
    photo: 'milieu-foret-temperee.webp',
    illustration: 'planche-nature',
    alt: 'Photographie d’un sentier de forêt tempérée européenne bordé de chênes et de feuilles sèches',
    credit: 'Photo : Albarubescens · CC BY-SA 4.0',
    caption: 'Forêt tempérée (milieu naturel extérieur)',
    photoMeta: {
      scientificName: 'Forêt tempérée (Quercus cerris)',
      author: 'Albarubescens',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sentiero_fra_i_cerri.jpg',
    },
  },
  'animal-abeille': {
    photo: 'animal-abeille.webp',
    illustration: 'planche-nature',
    alt: 'Photographie macroscopique d’une abeille domestique (Apis mellifera) butinant une fleur de lavande avec ses pattes et ses ailes bien visibles',
    credit: 'Photo : Luc Viatour · CC BY-SA 3.0',
    caption: 'Abeille domestique (Insecte · Apis mellifera)',
    photoMeta: {
      scientificName: 'Apis mellifera',
      author: 'Luc Viatour',
      license: 'CC BY-SA 3.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Apis_mellifera_2_Luc_Viatour.JPG',
    },
  },
  'animal-libellule': {
    photo: 'animal-libellule.webp',
    illustration: 'planche-nature',
    alt: 'Photographie en gros plan d’une libellule sympétrum (Sympetrum striolatum) posée sur un roseau, montrant ses grands yeux, ses 6 pattes et ses ailes nervurées',
    credit: 'Photo : Charles J. Sharp · CC BY-SA 4.0',
    caption: 'Libellule sympétrum (Insecte · Sympetrum striolatum)',
    photoMeta: {
      scientificName: 'Sympetrum striolatum',
      author: 'Charles J. Sharp',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Common_darter_dragonfly_(sympetrum_striolatum)_mature_female_red_abdomen.jpg',
    },
  },
  'animal-cloporte': {
    photo: 'animal-cloporte.webp',
    illustration: 'planche-nature',
    alt: 'Photographie macroscopique d’un cloporte commun (Armadillidium vulgare) à carapace grise articulée et 7 paires de pattes visibles',
    credit: 'Photo : Alvesgaspar · CC BY-SA 3.0',
    caption: 'Cloporte commun (Crustacé terrestre · Armadillidium vulgare)',
    photoMeta: {
      scientificName: 'Armadillidium vulgare',
      author: 'Alvesgaspar',
      license: 'CC BY-SA 3.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Woodlouse_2007-1.jpg',
    },
  },
  'animal-lombric': {
    photo: 'animal-lombric.webp',
    illustration: 'planche-nature',
    alt: 'Photographie d’un ver de terre commun (Lumbricus terrestris) au corps annelé rose sur des feuilles humides sans aucune patte',
    credit: 'Photo : Donald Hobern · CC BY 2.0',
    caption: 'Ver de terre / lombric (Annélide · Lumbricus terrestris)',
    photoMeta: {
      scientificName: 'Lumbricus terrestris',
      author: 'Donald Hobern from Copenhagen, Denmark',
      license: 'CC BY 2.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lumbricus_terrestris_(26559560801).jpg',
    },
  },
  'phyllium-anatomie-dorsale': {
    photo: 'phyllium-anatomie-dorsale.webp',
    illustration: 'phyllium-femelle',
    alt: 'Photographie macroscopique en vue dorsale d’une femelle adulte de Phyllium philippinicum montrant ses 2 antennes, yeux, tête, thorax, 6 pattes lobées, élytres nervurés et abdomen foliacé',
    credit: 'Photo : Doublebears · CC BY-SA 4.0',
    caption: 'Planche anatomique dorsale (Phyllium philippinicum, femelle)',
    photoMeta: {
      scientificName: 'Phyllium philippinicum',
      author: 'Doublebears',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:%E8%8F%B2%E5%BE%8B%E8%B3%93%E8%91%89%E4%97%9B%E9%9B%8C%E8%9F%B2.jpg',
    },
  },
  'phyllium-sprite-femelle': {
    photo: 'phyllium-sprite-femelle.webp',
    illustration: 'phyllium-femelle',
    alt: 'Spécimen femelle de Phyllium philippinicum détouré pour observation sur feuillage naturel',
    credit: 'Photo : Doublebears · CC BY-SA 4.0',
    caption: 'Femelle adulte détourée (Phyllium philippinicum)',
    photoMeta: {
      scientificName: 'Phyllium philippinicum',
      author: 'Doublebears',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:%E8%8F%B2%E5%BE%8B%E8%B3%93%E8%91%89%E4%97%9B%E9%9B%8C%E8%9F%B2.jpg',
    },
  },
  'phyllium-sprite-male': {
    photo: 'phyllium-sprite-male.webp',
    illustration: 'phyllium-male',
    alt: 'Spécimen mâle de Phyllium philippinicum détouré avec ses longues antennes et ses ailes postérieures',
    credit: 'Photo : Doublebears · CC BY-SA 4.0',
    caption: 'Mâle adulte détouré (Phyllium philippinicum)',
    photoMeta: {
      scientificName: 'Phyllium philippinicum',
      author: 'Doublebears',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:%E8%8F%B2%E5%BE%8B%E8%B3%93%E8%91%89%E4%97%9B%E9%9B%84%E8%9F%B2.jpg',
    },
  },
  'phyllium-sprite-jeune': {
    photo: 'phyllium-sprite-jeune.webp',
    illustration: 'phyllium-jeune',
    alt: 'Jeune phasme feuille vert détouré (nymphe femelle de Phyllium monteithi)',
    credit: 'Photo : Doublebears · CC BY-SA 4.0',
    caption: 'Jeune phasme feuille détouré (Phyllium monteithi, stade juvénile)',
    photoMeta: {
      scientificName: 'Phyllium monteithi (stade juvénile)',
      author: 'Doublebears',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Phyllium_monteithi_nymph_male_female.jpg',
    },
  },
  'scene-ronce': {
    photo: 'scene-ronce.webp',
    illustration: 'rameau-ronce',
    alt: 'Photographie de rameaux de ronce (Rubus fruticosus) avec feuilles dentelées vertes, tiges épineuses et fleurs sauvages',
    credit: 'Photo : MargaretAndArmand · CC0',
    caption: 'Ronce sauvage en fleurs et feuillage (Rubus fruticosus)',
    photoMeta: {
      scientificName: 'Rubus fruticosus',
      author: 'MargaretAndArmand',
      license: 'CC0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Rubus_fruticosus_flower_branch.jpg',
    },
  },
  'scene-chene': {
    photo: 'scene-chene.webp',
    illustration: 'rameau-chene',
    alt: 'Photographie rapprochée de rameaux et feuilles lobées vertes de chêne pédonculé (Quercus robur)',
    credit: 'Photo : Rudolphous · CC BY-SA 4.0',
    caption: 'Feuillage de chêne pédonculé (Quercus robur)',
    photoMeta: {
      scientificName: 'Quercus robur',
      author: 'Rudolphous',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Schiermonnikoog_-_Zomereik_(Quercus_robur)_v2.jpg',
    },
  },
  'scene-canopee': {
    photo: 'scene-canopee.webp',
    illustration: 'planche-nature',
    alt: 'Photographie de feuilles tropicales vertes et très nervurées de goyavier (Psidium guajava)',
    credit: 'Photo : PumpkinSky · CC BY-SA 4.0',
    caption: 'Feuillage tropical de goyavier (Psidium guajava)',
    photoMeta: {
      scientificName: 'Psidium guajava',
      author: 'PumpkinSky',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Psidium_guajava_leaves_LR.jpg',
    },
  },
  'scene-lisiere': {
    photo: 'scene-lisiere.webp',
    illustration: 'planche-nature',
    alt: 'Photographie de feuillage lumineux de forêt humide perlée de rosée (Omalanthus populifolius)',
    credit: 'Photo : John Robert McPherson · CC BY-SA 4.0',
    caption: 'Lisière humide et feuillage tropical (Omalanthus populifolius)',
    photoMeta: {
      scientificName: 'Omalanthus populifolius',
      author: 'John Robert McPherson',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Omalanthus_populifolius_foliage_Border_Track_Lamington_National_Park_Queensland_P1310181.jpg',
    },
  },
});

export type MediaId = keyof typeof MEDIA_REGISTRY;
