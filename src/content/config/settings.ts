/**
 * Documentation éditoriale des réglages proposés aux familles et enseignants.
 */
export const SETTINGS_LABELS = {
  title: 'Réglages & Accessibilité',
  subtitle: 'Adaptez le son, la voix et l’affichage de classe à votre appareil.',
  levelSection: 'Niveau de l’enfant',
  audioSection: 'Ambiance sonore et voix française',
  ambientSoundLabel: 'Ambiance douce de feuillage',
  ambientSoundHelp: 'Fond naturel discret sans fichier externe (désactivable en un clic).',
  soundEffectsLabel: 'Petits repères sonores doux',
  soundEffectsHelp: 'Tintement léger lors des réussites et manipulations.',
  voiceEnabledLabel: 'Lecture vocale en français (fr-FR)',
  voiceEnabledHelp: 'Bouton Écouter disponible sur chaque consigne.',
  autoReadLabel: 'Lire automatiquement les consignes',
  autoReadHelp: 'Activé par défaut pour les 3-6 ans (niveaux 1 et 2).',
  voicePickerLabel: 'Voix de secours d’urgence sur cet appareil',
  voicePickerAuto: 'Choix automatique (voix la plus naturelle disponible)',
  voiceAutoSelectedPrefix: 'Voix de secours retenue :',
  voiceLocalFilesNote:
    'Voix française naturelle unique intégrée (Vivienne) : 100 % des consignes, questions, retours et indices sont pré-enregistrés en MP3 hors-ligne sans aucune bascule vers une voix robotique.',
  voiceBuiltinTestButton: 'Écouter la voix de Mimo (MP3)',
  voiceTestButton: 'Tester cette voix',
  voiceTestStopButton: 'Arrêter le test',
  voiceTestSample: 'Bonjour ! Je suis Mimo le phasme feuille. Observons doucement les feuilles ensemble.',
  voiceUnavailableNote:
    'Aucune voix de secours système supplémentaire sur ce navigateur : tous les textes vocaux utilisent les enregistrements MP3 naturels intégrés.',
  displaySection: 'Affichage et confort (TNI / Classe)',
  classModeLabel: 'Mode Classe / TNI',
  classModeHelp: 'Agrandit la taille des textes et renforce les contrastes pour le vidéoprojecteur.',
  fullscreenEnter: 'Passer en plein écran',
  fullscreenExit: 'Quitter le plein écran',
  reducedMotionLabel: 'Réduire les mouvements',
  reducedMotionHelp: 'Désactive les animations douces de balancement des feuilles.',
  pwaSection: 'Utilisation hors-ligne & installation',
  installButton: 'Installer l’application sur cet appareil',
  installHelpWindows:
    'Sur PC Windows (Edge ou Chrome), utilisez l’icône « Installer l’application » dans la barre d’adresse pour l’ouvrir dans sa propre fenêtre hors-ligne.',
  installHelpMobile:
    'Sur tablette ou smartphone : menu du navigateur → « Ajouter à l’écran d’accueil » (iOS Safari ou Android Chrome).',
  offlineAudioButton: 'Préparer 100 % des voix hors-ligne',
  offlineAudioDone: 'Toutes les voix MP3 sont prêtes hors-ligne sur cet appareil.',
  offlineAudioProgressNote:
    'Les 427 voix principales sont déjà installées ; ce bouton charge aussi toutes les réponses et indices pour une utilisation en classe sans Wi-Fi.',
  privacySection: 'Données locales (zéro collecte)',
  resetButton: 'Effacer mes données locales',
  resetConfirmPrompt: 'Confirmer la suppression de la progression, du prénom et des réglages locaux ?',
  resetConfirmYes: 'Oui, tout réinitialiser',
  resetConfirmCancel: 'Annuler',
} as const;
