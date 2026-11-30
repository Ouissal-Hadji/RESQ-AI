import type { TranslationDictionary } from './types.ts';

export const fr: TranslationDictionary = {
  meta: {
    locale: 'fr',
    dir: 'ltr',
    nativeName: 'Français',
    shortCode: 'FR',
  },
  common: {
    appName: 'RESQ AI',
    tagline: "Compagnon multilingue d'urgence et de premiers secours",
    skipToContent: 'Aller au contenu principal',
    back: 'Retour',
    home: 'Accueil',
    continueAction: 'Continuer',
    nextStep: 'Étape suivante',
    previousStep: 'Étape précédente',
    openHandoff: 'Rapport de transmission',
    openEmergencyHelp: "Aide d'urgence",
    openLibrary: 'Bibliothèque premiers secours',
    settings: 'Profil et langue',
    save: 'Enregistrer',
    saved: 'Enregistré pour cette session',
    clear: 'Effacer',
    copy: 'Copier le résumé',
    copied: 'Résumé copié',
    share: 'Partager le résumé',
    sharedUnavailable:
      'Le partage système est indisponible sur ce navigateur. Utilisez Copier le résumé.',
    optional: 'Facultatif',
    referenceGuideTag: 'Guide sourcé',
    userEnteredTag: 'Saisi par vous',
    notSelected: 'Non précisé',
    unknown: 'Incertain',
    stepOf: 'Étape {current} sur {total}',
  },
  header: {
    languageLabel: 'Choix de la langue',
    locationOff: 'Position désactivée',
    locationChecking: 'Recherche GPS',
    locationReady: 'GPS prêt',
    locationManual: 'Adresse saisie',
    locationDenied: 'GPS refusé',
    locationTimeout: 'Délai GPS dépassé',
    locationUnavailable: 'GPS indisponible',
    locationUnsupported: 'GPS non pris en charge',
    locationButtonAria: 'Afficher ou gérer la position',
    profileButton: 'Profil',
  },
  home: {
    headline: 'Des repères calmes. Une action claire. Quand chaque seconde compte.',
    intro:
      "Orientation structurée en situation d'urgence et préparation de transmission aux secours en français, anglais et arabe.",
    visualTitle: 'Parcours en trois étapes',
    visualSubtitle:
      'Évaluer la sécurité, suivre un chemin clair, préparer la transmission aux secours.',
    emergencyHeading: "Aide d'urgence",
    emergencySupport:
      'Utilisez ce bouton immédiatement si une personne ne répond pas, respire difficilement, saigne abondamment ou est en danger immédiat.',
    emergencyButton: "Démarrer l'aide d'urgence",
    emergencyNote:
      "Cette application n'appelle pas les secours automatiquement. Composez directement votre numéro d'urgence local en cas de danger vital.",
    pathwaysHeading: 'Choisir votre point de départ',
    needHelpTitle: "J'ai besoin d'aide",
    needHelpDesc:
      'Décrire mes propres symptômes avec des choix rapides et préparer les informations pour les secours.',
    helpSomeoneTitle: "Quelqu'un a besoin d'aide",
    helpSomeoneDesc:
      'Vérifier la sécurité, la conscience, la respiration et les signes visibles pour une autre personne.',
    libraryHeading: 'Bibliothèque premiers secours',
    librarySubtitle:
      "Consignes sourcées issues des guides IFRC, AHA et NHS. Touchez une catégorie pour consulter les gestes d'urgence.",
    viewAllLibrary: 'Ouvrir toute la bibliothèque',
    readinessHeading: 'État du système et hors ligne',
    readinessNetworkLabel: 'Connexion navigateur',
    readinessOnline: 'En ligne',
    readinessOffline: 'Hors ligne',
    readinessCacheLabel: 'Cache hors ligne',
    readinessCacheStatuses: {
      active: 'Actif (interface et fiches de secours en cache)',
      installing: 'Préparation du cache hors ligne',
      'dev-only': 'Inactif en mode développement (build de production requis)',
      unsupported: 'Non pris en charge dans ce contexte navigateur',
      unavailable: "Indisponible (échec d'enregistrement du service worker)",
    },
    readinessDraftStorageLabel: "Brouillon d'incident local",
    readinessDraftStorageActive: 'Sur cet appareil uniquement (expire après 4 heures)',
    readinessDraftStorageDisabled: "Désactivé par l'utilisateur (mémoire de session)",
    readinessDraftStorageUnavailable: 'Mémoire de session uniquement (stockage bloqué)',
    readinessAiLabel: 'Assistant de tri IA',
    readinessAiConfigured: 'IA hybride prête',
    readinessAiUnconfigured: 'IA cloud indisponible',
    readinessAiSourceOnDevice: 'Traité sur cet appareil',
    readinessAiSourceCloud: 'IA cloud',
    readinessNote:
      "Les 8 thèmes de premiers secours sont intégrés localement. Une fois mis en cache, l'application reste accessible hors ligne sans connexion ni IA cloud.",
    safetyHeading: 'Sécurité et responsabilité médicale',
    safetyBody:
      "RESQ AI est un outil d'aide à l'organisation et à la communication. Il ne remplace pas les professionnels de santé, ne pose pas de diagnostic et ne contacte pas les secours automatiquement.",
    safetyBullets: [
      "Appelez toujours directement les services d'urgence locaux en cas de danger immédiat.",
      "Les consignes guidées synthétisent les guides publics cités de l'IFRC, de l'AHA et du NHS et restent accessibles hors ligne.",
      'Vos notes personnelles restent uniquement dans la session actuelle tant que vous ne les copiez ou partagez pas.',
    ],
  },
  emergencyType: {
    title: "Choisir le type d'urgence",
    subtitle:
      'Sélectionnez la situation la plus proche pour démarrer le parcours et mettre à jour le rapport.',
    callFirstTitle: 'Vérification de danger immédiat',
    callFirstBody:
      "En cas de menace vitale immédiate, appelez votre numéro d'urgence local sur haut-parleur maintenant. RESQ AI ne passe aucun appel automatiquement.",
    whoHeading: 'Qui a besoin de soutien maintenant ?',
    whoSelf: 'Moi-même (mes symptômes)',
    whoSomeone: 'Une autre personne à proximité',
    selectTopicHeading: 'Que se passe-t-il ?',
    otherOptionTitle: 'Autre situation urgente',
    otherOptionDesc: 'Accéder directement au rapport de transmission modifiable.',
    goToGuidance: 'Ouvrir les étapes guidées',
    goToHandoff: 'Aller au rapport',
    aiSectionTitle: 'Aide IA facultative pour identifier la situation',
    aiSectionHint:
      'Décrivez brièvement ce qui se passe pour orienter vers l’un des huit thèmes ci-dessous et préparer un résumé factuel.',
    aiInputLabel: "Brève description de l'urgence",
    aiInputPlaceholder: 'Exemple : Brûlure au bras par eau bouillante, personne consciente',
    aiAnalyzeBtn: 'Identifier le thème',
    aiAnalyzingBtn: 'Analyse en cours...',
    aiPrivacyNote:
      "Les identifiants évidents (e-mails, liens, coordonnées, longs numéros et mentions de nom) sont filtrés avant l'envoi, et ni les requêtes ni les réponses ne sont enregistrées. Ce filtrage ne garantit pas l'anonymat : n'inscrivez ni noms, ni adresses, ni numéros.",
    aiMatchedTitle: 'Thème identifié',
    aiUncertainTitle: 'Aucune correspondance certaine',
    aiUncertainBody:
      'La description ne correspond pas avec certitude à un seul thème. Choisissez un thème ci-dessous ou ouvrez le rapport.',
    aiSummaryLabel: 'Résumé factuel extrait',
    aiObservedLabel: 'Observations extraites',
    aiConfidenceLabel: 'Confiance',
    aiConfidenceValues: {
      high: 'Élevée',
      medium: 'Moyenne',
      low: 'Faible',
    },
    aiSourceLabel: "Source d'inférence",
    aiSourceValues: {
      ON_DEVICE: 'Sur appareil (ON_DEVICE)',
      IN_CLOUD: 'Repli cloud (IN_CLOUD)',
    },
    aiEscalationNote:
      'Signes potentiellement urgents mentionnés. Vérifiez d’abord le danger immédiat affiché en haut.',
    aiConfirmTopicBtn: 'Confirmer ce thème suggéré',
    aiConfirmAndGuideBtn: 'Confirmer et ouvrir le compagnon guidé',
    aiDismissTopicBtn: 'Ignorer la suggestion',
    aiSuggestionConfirmedNote: 'Thème confirmé par vous.',
    aiSuggestionPendingNote:
      'Relisez cette suggestion avant d’avancer. Aucun parcours n’est sélectionné sans votre confirmation ci-dessous ou un clic manuel.',
    aiUnavailableMessages: {
      'empty-input': 'Saisissez une brève description avant de lancer la correspondance.',
      'firebase-unconfigured':
        "L’IA cloud est actuellement indisponible. Choisissez un thème d’urgence ci-dessous pour ouvrir les consignes immédiatement.",
      offline:
        "Pas de connexion internet ni de modèle local disponible. Choisissez un thème manuellement ci-dessous.",
      'cloud-consent-required':
        "Cochez l'autorisation d'envoi vers l'IA cloud ci-dessus avant d'analyser en ligne, ou choisissez un thème manuellement ci-dessous.",
      timeout: "Le délai de l'IA a expiré. Choisissez un thème manuellement ci-dessous.",
      aborted: 'Analyse annulée.',
      'invalid-response':
        "Impossible d'obtenir une correspondance structurée valide. Choisissez un thème ci-dessous.",
      unavailable:
        "L'assistant IA est indisponible pour le moment. Tous les parcours manuels restent opérationnels.",
    },
  },
  mySymptoms: {
    title: 'Mes symptômes',
    subtitle:
      'Répondez en trois écrans par simple pression. Vos choix remplissent le rapport de transmission.',
    stepTitles: ['Situation principale', 'Signes urgents', 'Horaire et respiration'],
    symptomPrompt: 'Quelle situation correspond le mieux à ce que vous ressentez ?',
    redFlagsPrompt: 'Sélectionnez tout signe urgent présent maintenant',
    redFlagOptions: [
      { id: 'chest-tightness', label: 'Douleur ou oppression dans la poitrine' },
      { id: 'short-breath', label: 'Grande difficulté à parler ou à reprendre son souffle' },
      { id: 'heavy-bleeding', label: 'Saignement abondant ou incontrôlé' },
      { id: 'dizzy-faint', label: 'Vertige sévère, confusion ou malaise imminent' },
      { id: 'facial-swelling', label: 'Gonflement des lèvres, de la langue ou de la gorge' },
    ],
    breathingPrompt: 'Pouvez-vous respirer normalement actuellement ?',
    breathingNormal: 'Oui, respiration normale',
    breathingAbnormal: 'Non, respiration difficile ou anormale',
    breathingUnsure: 'Incertain',
    onsetPrompt: 'Quand les symptômes ont-ils commencé environ ?',
    onsetPresets: [
      "À l'instant",
      'Il y a environ 5 min',
      'Il y a environ 15 min',
      'Plus de 30 min',
    ],
    notesLabel: 'Notes personnelles complémentaires',
    notesPlaceholder: 'Brève note facultative (ex. localisation de la douleur)',
    urgentAlertTitle: "Signe d'alerte potentiel sélectionné",
    urgentAlertBody:
      "Si les symptômes sont soudains, intenses ou s'aggravent, appelez directement les services d'urgence locaux.",
    finishToGuidance: 'Voir les étapes guidées',
    finishToHandoff: 'Vérifier le rapport',
  },
  helpSomeone: {
    title: 'Aider une autre personne',
    subtitle: 'Effectuez ces quatre vérifications rapides sans avoir besoin de saisir de texte.',
    stepTitles: ['Sécurité de la zone', 'Réactivité', 'Respiration normale', 'Observations et heure'],
    safetyPrompt: 'La zone est-elle sûre pour vous approcher ?',
    safetyConfirmLabel:
      "J'ai vérifié l'absence de danger immédiat autour (circulation, feu, électricité).",
    safetyHint:
      "N'entrez pas dans une zone dangereuse. Protégez-vous d'abord et alertez les secours locaux.",
    responsivePrompt:
      'La personne réagit-elle lorsque vous lui parlez fort et lui tapotez les épaules ?',
    responsiveYes: 'Oui, consciente et réactive',
    responsiveNo: 'Non, ne répond pas',
    responsiveUnsure: 'Incertain',
    breathingPrompt: 'Une respiration normale est-elle confirmée ?',
    breathingNormal: 'Oui, respiration normale et régulière',
    breathingAbnormal: 'Pas de respiration normale ou simples halètements',
    breathingUnsure: 'Incertain',
    observedPrompt: 'Quels signes visibles ou événements observez-vous ?',
    observedOptions: [
      { id: 'bleeding', label: 'Saignement actif' },
      { id: 'choking', label: 'Impossible de tousser, parler ou respirer (étouffement)' },
      { id: 'burn', label: 'Brûlure thermique ou chimique' },
      { id: 'collapse', label: 'Chute ou perte de connaissance soudaine' },
      { id: 'seizure', label: 'Convulsions ou mouvements saccadés' },
      { id: 'allergy', label: 'Signes de réaction allergique sévère' },
    ],
    onsetPrompt: "Heure approximative de l'incident",
    onsetPresets: [
      "À l'instant",
      'Il y a environ 5 min',
      'Il y a environ 15 min',
      'Plus de 30 min',
    ],
    urgentAlertTitle: 'Alerte urgente recommandée',
    urgentAlertBody:
      'Une personne qui ne répond pas ou ne respire pas normalement nécessite un appel immédiat aux secours locaux. Mettez le téléphone sur haut-parleur tout en préparant le rapport.',
    finishToGuidance: 'Ouvrir les instructions guidées',
    finishToHandoff: 'Ouvrir le rapport',
  },
  guided: {
    title: 'Instructions guidées de premiers secours',
    guidanceNoticeTitle: 'Avertissement médical et périmètre',
    guidanceNoticeBody:
      "Ces consignes synthétisent les recommandations publiques citées de l'IFRC, de l'AHA et du NHS. Cet outil ne pose aucun diagnostic et ne remplace jamais les services d'urgence ni un professionnel de santé.",
    immediateSafetyHeading: 'Sécurité immédiate et alerte des secours',
    actionsHeading: 'Actions numérotées dans l’ordre',
    allStepsHeading: 'Sélectionnez une étape ci-dessous pour y accéder directement.',
    dangerSignsHeading: "Signes critiques d'alerte",
    doNotDoHeading: 'À ne pas faire',
    stopAndHandoverHeading: 'Quand arrêter ou passer le relais aux secours',
    sourcesHeading: 'Sources officielles attribuées',
    sourceOrgLabel: 'Organisation',
    sourceDocLabel: 'Titre du document',
    sourceUrlLabel: 'Lien source',
    sourceAccessedLabel: 'Consulté le',
    checklistHeading: 'Noter vos vérifications pour le rapport de transmission',
    noTopicTitle: 'Aucun sujet sélectionné',
    noTopicBody:
      "Choisissez une catégorie dans la bibliothèque ou sur la sélection d'urgence pour afficher ces consignes.",
    chooseTopicBtn: 'Parcourir la bibliothèque',
    prepareHandoffBtn: 'Ouvrir le rapport de transmission',
    illustrationPendingReviewNote:
      "Support visuel éducatif (en attente de validation médicale). Suivez les consignes écrites et les secours locaux.",
    illustrationUnavailableFallback:
      "L'illustration est indisponible pour le moment. Suivez les instructions écrites ci-dessus.",
  },
  library: {
    title: 'Bibliothèque premiers secours',
    subtitle:
      'Touchez un thème pour afficher les gestes sourcés et alimenter le rapport de transmission.',
    guidanceNotice:
      "Information : ces fiches résument des recommandations publiques de l'IFRC, de l'AHA et du NHS. En cas de danger immédiat ou de gravité, contactez sans délai les secours locaux.",
    searchLabel: 'Filtrer les thèmes',
    searchPlaceholder: 'Rechercher par mot-clé (ex. saignement, brûlure, respiration)',
    categories: {
      all: 'Tous les thèmes',
      critical: 'Urgence vitale immédiate',
      trauma: 'Saignements et brûlures',
      breathing: 'Respiration et cœur',
      general: 'Autres urgences',
    },
    emptyResult:
      'Aucun thème ne correspond à ce filtre. Effacez la recherche ou choisissez Tous les thèmes.',
  },
  handoff: {
    title: 'Rapport de transmission aux secours',
    subtitle: 'Relisez, modifiez et transmettez des faits clairs aux régulateurs ou équipes sur place.',
    disclaimer:
      "RESQ AI n'envoie jamais ce rapport automatiquement. Lisez-le, copiez-le ou partagez-le vous-même avec les secours.",
    factsHeading: "Faits observés sur l'incident",
    whatHappenedLabel: "Ce qui s'est passé",
    whatHappenedPlaceholder:
      'Décrivez ou précisez la situation (ex. malaise soudain, brûlure domestique)',
    observedLabel: 'Ce qui a été observé',
    observedPlaceholder: 'Signes observés séparés par des virgules',
    responsiveLabel: 'Réactivité de la personne',
    breathingLabel: 'Respiration normale confirmée',
    incidentTimeLabel: "Heure approximative de l'incident",
    incidentTimePlaceholder: 'ex. vers 14 h 20 ou il y a 10 min',
    locationHeading: 'Informations de localisation',
    shareLocationToggle: 'Inclure la localisation dans le résumé',
    detectGpsBtn: 'Utiliser le GPS',
    gpsCheckingNote: 'Recherche de la position GPS en cours...',
    gpsGrantedNote: 'Coordonnées lues depuis cet appareil pour la session en cours.',
    gpsDeniedNote: "L'accès GPS a été refusé. Saisissez une adresse ou un repère manuellement ci-dessous.",
    gpsTimeoutNote:
      'La recherche de position a expiré. Vérifiez les réglages de localisation de votre appareil, réessayez ou saisissez une adresse manuellement ci-dessous.',
    gpsUnavailableNote: 'Le GPS est indisponible ici. Saisissez une adresse ou un repère manuellement ci-dessous.',
    gpsUnsupportedNote:
      'La géolocalisation est indisponible ou bloquée sans connexion HTTPS dans ce navigateur. Saisissez une adresse ou un repère manuellement ci-dessous.',
    gpsPromptNote:
      "Le navigateur demandera votre autorisation uniquement après avoir cliqué sur Utiliser le GPS.",
    gpsPermissionBlockedNote:
      "L'autorisation de localisation est bloquée dans les réglages du navigateur. Autorisez ce site pour réessayer le GPS, ou saisissez une adresse manuellement.",
    gpsSharingDisabledNote:
      "Le partage de localisation dans le rapport est désactivé. Les coordonnées et l'adresse restent exclues du résumé jusqu'à réactivation.",
    manualLocationLabel: 'Adresse, étage ou point de repère',
    manualLocationPlaceholder: "Bâtiment, étage, code d'entrée ou carrefour proche",
    gpsCoordinatesLabel: 'Coordonnées',
    accuracySuffix: 'm de précision',
    localNumberRefLabel: "Votre numéro d'urgence enregistré",
    summaryHeading: 'Résumé modifiable pour les secours',
    summaryHint:
      'Généré à partir des champs ci-dessus. Modifiez librement le texte avant de copier ou lire.',
    summaryRegenerate: 'Actualiser depuis les champs',
    readAloudToggleOn: 'Quitter le mode lecture',
    readAloudToggleOff: 'Mode lecture à voix haute',
    readAloudTitle: 'Fiche de lecture pour appel secours',
    clearDraftBtn: 'Effacer le brouillon enregistré',
    clearDraftDone: 'Brouillon enregistré effacé',
    statusOptions: {
      responsive: {
        yes: 'Réactive',
        no: 'Ne répond pas',
        unknown: 'Inconnu',
      },
      breathing: {
        normal: 'Respiration normale confirmée',
        abnormal: 'Respiration anormale ou absente',
        unknown: 'Inconnu',
      },
    },
    shareFallbackCopied:
      'Le partage système est indisponible sur ce navigateur. Le résumé a été copié dans le presse-papiers.',
    copyFailedNote:
      'Accès au presse-papiers bloqué. Sélectionnez directement le texte ci-dessous pour copier.',
    customSummaryStaleNote:
      'Vos modifications manuelles restent affichées. Touchez Actualiser depuis les champs pour intégrer les étapes ou le lieu récents.',
    aiGeneratedWordingTag: 'Formulation assistée par IA (distincte des faits confirmés)',
    sessionStartedLabel: 'Session ouverte à {time}',
    speechControls: {
      heading: 'Lecture vocale du navigateur',
      playBtn: 'Lire à voix haute',
      pauseBtn: 'Pause',
      resumeBtn: 'Reprendre',
      stopBtn: 'Arrêter',
      voiceReadyNote: 'Voix système : {voice}',
      missingLocaleVoiceNote:
        'Aucune voix système pour cette langue n’est installée dans ce navigateur. La lecture vocale est désactivée pour éviter une prononciation erronée ; lisez la fiche ci-dessous.',
      noVoicesLoadedNote:
        'Aucune voix de synthèse vocale n’est chargée dans ce navigateur. Utilisez la fiche de lecture grand format ci-dessous.',
      unsupportedNote:
        'La synthèse vocale du navigateur est indisponible ici. Utilisez l’affichage grand format ci-dessous.',
      playbackErrorNote:
        'La lecture vocale a échoué. Poursuivez avec la fiche de lecture ci-dessous.',
    },
    summaryTemplate: {
      header: 'RÉSUMÉ DE TRANSMISSION RESQ AI',
      selectedTopic: 'Thème d’urgence sélectionné',
      whatHappened: 'Situation décrite par l’utilisateur',
      aiDraftedWording: 'Formulation préliminaire IA (à vérifier par l’utilisateur)',
      observed: 'Signes confirmés par l’utilisateur',
      aiExtractedFacts: 'Observations suggérées par IA (non confirmées sauf sélection)',
      responsive: 'Réactivité',
      breathing: 'Respiration normale',
      time: 'Heure approximative',
      location: 'Localisation',
      locationHidden: "Non incluse (désactivée par l'utilisateur)",
      confirmedChecks: 'Contrôles d’évaluation confirmés',
      confirmedActions: 'Gestes explicitement confirmés comme effectués',
      reportedChanges: 'Changements et réévaluations signalés',
      unknownOrUnanswered: 'Éléments inconnus ou non confirmés',
      sessionTimeline: 'Chronologie de session (heure locale)',
      sessionStartedAt: 'Session commencée à {time}',
      medicalNotes: 'Notes médicales saisies',
      notes: 'Notes complémentaires',
      footerNotice:
        "Résumé préparé localement par l'utilisateur. Vérifiez chaque information directement avec les secours.",
    },
  },
  settings: {
    title: 'Profil et paramètres de langue',
    subtitle: "Réglez la langue d'affichage, vos références facultatives et l'accès à la localisation.",
    languageSectionTitle: "Langue de l'interface",
    languageSectionDesc: "Met à jour tous les libellés et l'orientation de mise en page immédiatement.",
    profileSectionTitle: 'Références personnelles (mémoire de session uniquement)',
    profileSectionDesc:
      "Aucune donnée n'est envoyée à un serveur ni enregistrée durablement. Fermer ou actualiser cet onglet efface ces champs.",
    displayNameLabel: "Nom ou référence de l'appelant",
    displayNamePlaceholder: 'Nom facultatif',
    localNumberLabel: "Votre numéro d'urgence local",
    localNumberHint:
      "RESQ AI n'invente ni ne recherche aucun numéro d'urgence automatiquement. Saisissez votre numéro local vérifié si vous souhaitez l'afficher comme aide-mémoire.",
    localNumberPlaceholder: "Saisissez votre numéro d'urgence local vérifié",
    medicalNotesLabel: 'Allergies, antécédents ou traitements',
    medicalNotesPlaceholder: 'Notes facultatives pour les secours',
    includeMedicalToggle: 'Inclure ces notes médicales dans le résumé de transmission',
    locationSectionTitle: 'Accès à la position du navigateur',
    locationSectionDesc:
      "La position est demandée uniquement lorsque vous touchez Utiliser le GPS et n'est ajoutée au rapport que si le partage est activé.",
    clearLocationBtn: 'Effacer les coordonnées',
    systemSectionTitle: "État technique actuel de l'application",
    draftPrivacyTitle: "Confidentialité et durée du brouillon d'incident local",
    draftPrivacyDesc:
      "Un brouillon d'incident peut contenir des données de santé sensibles. S'il est activé, le dossier reste uniquement sur cet appareil et expire automatiquement 4 heures après la dernière modification, sans envoi automatique. Position GPS, adresses, numéros, profil, requêtes IA et réponses IA ne sont jamais sauvegardés.",
    draftPersistenceToggle: "Enregistrer le brouillon d'incident localement sur cet appareil (expire après 4 h)",
    resetDraftBtn: 'Réinitialiser le dossier en cours',
    resetDraftDone: 'Dossier réinitialisé',
  },
  aiPrep: {
    title: 'Préparer l’IA pour une utilisation hors ligne',
    subtitle:
      'Préparation facultative du modèle local Chrome afin d’orienter une description hors connexion sur les appareils compatibles.',
    deviceStatusLabel: 'Modèle IA sur appareil',
    systemStatusLabel: 'Routage IA actuel',
    platformCapabilityLabel: 'Capacité IA locale de la plateforme',
    cloudStatusLabel: 'Statut IA cloud',
    localGuidanceLabel: 'Consignes et protocoles locaux',
    localGuidanceReady: 'Consignes d’urgence locales disponibles',
    prepareBtn: 'Préparer l’IA pour une utilisation hors ligne',
    preparingBtn: 'Préparation en cours...',
    retryBtn: 'Réessayer la préparation',
    checkBtn: 'Vérifier la disponibilité',
    dismissOnboardingBtn: 'Masquer',
    openSetupBtn: 'Ouvrir les réglages de préparation',
    viewStatusBtn: 'Voir l’état de préparation',
    onboardingSupportedBody:
      'Sur un ordinateur Chrome compatible, un téléchargement initial avec connexion internet prépare l’IA locale pour un usage hors ligne. Les autres appareils conservent l’IA cloud en ligne et les 8 fiches de secours hors ligne.',
    onboardingUnsupportedBody:
      'Ce navigateur ou cet appareil ne prend pas en charge le modèle local Chrome. L’IA cloud reste disponible en ligne et les 8 protocoles de premiers secours fonctionnent hors ligne.',
    mobileNotIntegratedDetail:
      'L’API locale Gemini Nano de Chrome vise actuellement l’ordinateur et l’IA native Android ou iOS n’est pas intégrée dans cette application web PWA. En ligne, le tri Gemini cloud via Firebase AI Logic reste actif ; hors ligne, les 8 protocoles et le rapport de transmission restent disponibles.',
    disclosures: [
      'Nécessite un ordinateur Chrome compatible avec l’IA intégrée.',
      'Le téléchargement initial du modèle peut être volumineux et durer plusieurs minutes.',
      'Une connexion internet active est indispensable pour ce téléchargement initial.',
      'Une fois prêt, le modèle permet d’exécuter le tri compatible hors connexion.',
      'Le modèle et son stockage sont gérés directement par Chrome, sans stockage dans le cache de l’application.',
      'Les appareils non compatibles continuent d’utiliser l’IA cloud en ligne et les guides locaux hors ligne.',
    ],
    indicators: {
      'not-checked': 'Non vérifié',
      'not-supported': 'Non pris en charge',
      'download-required': 'Téléchargement requis',
      preparing: 'Préparation',
      'ready-on-device': 'Prêt sur cet appareil',
      'cloud-available': 'IA cloud disponible',
      'offline-unavailable': 'IA hors ligne indisponible',
    },
    platformCapabilities: {
      'desktop-on-device-available': 'IA locale ordinateur prête',
      'native-not-integrated': 'IA locale native non intégrée',
      'on-device-unsupported': 'IA locale non prise en charge',
      'ready-on-device': 'Prêt sur cet appareil',
      'download-required': 'Téléchargement requis',
      preparing: 'Préparation',
      'offline-unavailable': 'IA hors ligne indisponible',
      'not-checked': 'Non vérifié',
    },
    cloudCapabilities: {
      'cloud-available': 'IA cloud disponible',
      'offline-unavailable': 'IA hors ligne indisponible',
      'firebase-unconfigured': 'IA cloud indisponible',
    },
    progressDownloadingWithPct: 'Téléchargement du modèle via Chrome : {percent} %',
    progressDownloadingUnknown:
      'Téléchargement du modèle via Chrome en cours. Ce navigateur ne fournit pas de pourcentage précis.',
    progressInitializing: 'Initialisation et vérification du modèle local auprès de Chrome...',
    readyDetail:
      'Disponibilité vérifiée par Chrome sur cet appareil. Le tri assisté pris en charge fonctionne hors ligne, et les fiches restent accessibles.',
    unsupportedDetail:
      'Chrome indique que le modèle local est indisponible sur cet appareil ou ce profil. Les 8 protocoles de premiers secours restent utilisables hors ligne.',
    cancelledDetail:
      'La préparation du modèle a été annulée avant la fin. Vous pourrez la relancer avec une connexion internet.',
    cloudFallbackNote: 'Le repli vers l’IA cloud est disponible lorsque vous êtes en ligne.',
    offlineUnavailableTriageNote:
      'Vous êtes hors ligne et aucun modèle local n’est prêt sur cet appareil. Sélectionnez manuellement l’un des 8 thèmes ci-dessous.',
    errorMessages: {
      'firebase-unconfigured':
        'L’IA cloud n’est pas activée dans cette version. Les 8 guides d’urgence locaux restent entièrement disponibles hors ligne.',
      'offline-required':
        'Une connexion internet est requise pour télécharger le modèle initial. Reconnectez-vous puis réessayez.',
      'verification-failed':
        'L’initialisation s’est terminée mais Chrome signale encore le modèle comme non prêt. Vérifiez la compatibilité ou réessayez.',
      'initialization-failed':
        'La préparation du modèle local a échoué. L’IA cloud en ligne et les guides hors ligne restent opérationnels.',
      cancelled: 'La préparation de l’IA locale a été annulée.',
    },
  },
  offlineReadiness: {
    statuses: {
      ready: 'Prêt (interface, 8 protocoles et illustrations en cache)',
      partial: 'Cache partiel (rechargez une fois en ligne pour terminer)',
      installing: 'Préparation du cache hors ligne',
      'not-cached': 'Pas encore en cache (ouvrez une fois en ligne)',
      'dev-only': 'Inactif en mode développement (build de production requis)',
      unsupported: 'Non pris en charge dans ce contexte navigateur',
      unavailable: 'Indisponible (échec du cache ou du service worker)',
    },
    swControlLabel: 'Contrôle du service worker',
    swControlled: 'Contrôle actif des pages',
    swNotControlling: 'Pas encore actif',
    shellCacheLabel: "Cache de l'interface",
    shellCached: 'HTML, scripts et styles en cache',
    shellNotCached: 'Pas encore en cache',
    protocolsLabel: 'Données des protocoles',
    illustrationsLabel: 'Illustrations médicales en cache',
    staticAssetsLabel: 'Manifeste et icônes requis',
    storagePersistenceLabel: 'Persistance du stockage navigateur',
    storageStates: {
      persisted: 'Stockage persistant accordé (sans garantie absolue)',
      'not-persisted': 'Stockage au mieux (peut être effacé par le navigateur)',
      unsupported: 'API de persistance non prise en charge ici',
      error: 'Impossible de vérifier la persistance',
    },
    countRatio: '{cached} sur {total} en cache',
    onlineFirstNote:
      "Vous devez ouvrir RESQ AI au moins une fois en ligne pour mettre en cache l'interface, les 8 protocoles et les illustrations.",
    storageNotGuaranteedNote:
      'Le stockage hors ligne du navigateur n’est jamais garanti permanent. Le système ou le navigateur peut purger le cache en cas de manque d’espace.',
    quotaWarningNote:
      'Une limite de quota ou une restriction de stockage du navigateur a empêché la vérification ou la sauvegarde complète du cache.',
    verifyBtn: 'Revérifier le cache hors ligne',
    verifyingBtn: 'Vérification en cours...',
    requestPersistenceBtn: 'Demander un stockage persistant',
    requestingPersistenceBtn: 'Demande en cours...',
    cacheCheckFeedback: {
      ready:
        'Cache vérifié à {time} : interface, 8 protocoles et {cached} sur {total} illustrations sont en cache sans suppression de données.',
      partial:
        'Cache vérifié à {time} : {cached} sur {total} illustrations sont en cache pour l’instant. Rechargez une fois en ligne pour terminer.',
      installing:
        'Cache vérifié à {time} : le service worker prépare encore les ressources hors ligne.',
      'not-cached':
        'Cache vérifié à {time} : aucun fichier hors ligne n’est encore en cache. Ouvrez d’abord une fois en ligne.',
      'dev-only':
        'Vérifié à {time} : le cache service worker est inactif en mode développement Vite ; utilisez un build de production pour vérifier le mode hors ligne.',
      unsupported:
        'Vérifié à {time} : les API Service Worker ou Cache Storage ne sont pas prises en charge dans ce contexte.',
      unavailable:
        'Échec de vérification à {time} : impossible de lire Cache Storage ou l’état du service worker.',
      error:
        'Impossible de terminer la vérification du cache à {time}. Les fichiers déjà enregistrés n’ont pas été modifiés.',
    },
    persistenceFeedback: {
      persisted:
        'Le navigateur a accordé le stockage persistant pour ce site (au mieux, toujours soumis aux limites du système).',
      'not-persisted':
        'Le navigateur a refusé le stockage persistant (navigator.storage.persist() a renvoyé false). Les données restent au mieux et peuvent être purgées par le système.',
      unsupported:
        'Ce navigateur ne prend pas en charge navigator.storage.persist(). Le cache hors ligne reste au mieux.',
      error:
        'La demande de stockage persistant a échoué avant son terme. Aucune persistance n’a été accordée.',
    },
  },
  topics: {
    unresponsive: {
      title: 'Personne inconsciente',
      shortDesc: 'Vérifier sécurité, réaction et respiration normale pour orienter vers RCP/DAE ou PLS.',
      immediateSafety:
        "Sécurisez d'abord la zone (circulation, électricité, incendie, chute). Appelez immédiatement votre numéro d'urgence local si la personne ne répond pas, passez le téléphone sur haut-parleur et demandez un DAE à proximité.",
      actionSteps: [
        '1. Vérifier que les abords sont sûrs, secouer doucement les épaules et demander à voix haute si la personne vous entend.',
        "2. Libérer les voies aériennes en basculant prudemment la tête en arrière et en soulevant le menton, puis vérifier la respiration normale pendant 10 secondes maximum. De rares halètements irréguliers (gasps) ne sont pas une respiration normale.",
        '3. Si la personne respire normalement mais reste inconsciente (sans suspicion de lésion du rachis) : la placer en position latérale de sécurité (PLS) en maintenant les voies aériennes ouvertes et surveiller sa respiration en continu.',
        "4. Si elle ne respire pas ou présente seulement des halètements : l'allonger sur le dos sur un plan dur, confirmer l'appel aux secours et débuter aussitôt les compressions thoraciques au centre du thorax.",
        '5. Appuyer fort et vite au rythme de 100 à 120 compressions par minute sur 5 à 6 cm de profondeur en laissant la poitrine remonter complètement. N’alterner avec 2 insufflations toutes les 30 compressions que si vous êtes formé et volontaire ; sinon poursuivre les compressions seules en continu.',
        "6. Dès l'arrivée du DAE, l'allumer, poser les électrodes sur le torse nu et sec selon les schémas, s'écarter pendant l'analyse, délivrer le choc si demandé puis reprendre immédiatement la RCP.",
      ],
      dangerSigns: [
        'Aucune réaction à la voix forte ni au contact des épaules.',
        'Absence totale de respiration ou simples halètements lents et irréguliers.',
        'Arrêt de la respiration alors que la personne était en PLS.',
      ],
      doNotDo: [
        'Ne pas confondre des halètements agoniques avec une respiration normale.',
        'Ne pas retarder les compressions thoraciques pour chercher un pouls.',
        "Ne pas toucher la victime pendant l'analyse ou le choc du DAE, et limiter toute pause des compressions à moins de 10 secondes.",
      ],
      stopAndHandover:
        "Poursuivre la RCP et suivre les consignes du DAE sans interruption jusqu'à la prise en charge par les équipes d'urgence, la reprise évidente de la vie et d'une respiration normale, ou l'épuisement physique complet.",
      observationPrompts: [
        'Zone vérifiée sûre',
        'Aucune réponse à la voix ou au toucher',
        'Respiration contrôlée sur 10 secondes',
        'Secours locaux appelés sur haut-parleur',
        'DAE demandé ou mis en place',
      ],
    },
    'severe-bleeding': {
      title: 'Hémorragie sévère',
      shortDesc: "Appeler les secours et exercer immédiatement une compression manuelle directe.",
      immediateSafety:
        "Vérifiez la sécurité de la scène. Un saignement abondant ou en jet engage le pronostic vital. Appelez immédiatement les secours locaux sur haut-parleur et protégez-vous avec des gants jetables si disponibles sans retarder la compression.",
      actionSteps: [
        '1. Dégager rapidement les vêtements autour de la plaie afin de repérer la source exacte du saignement.',
        '2. Exercer immédiatement une pression ferme et continue directement sur la plaie avec un pansement stérile, un linge propre ou la main gantée.',
        '3. Si le sang traverse le pansement, ne jamais retirer la première épaisseur : ajouter d’autres compresses propres par-dessus en maintenant une pression ferme.',
        "4. Si un corps étranger est planté dans la plaie, ne pas l'extraire ; appuyer fermement de part et d'autre de l'objet et caler avec des compresses autour.",
        "5. En cas d'hémorragie d'un membre mettant la vie en danger et non contrôlée par la pression directe, appliquer un garrot manufacturé (ou un pansement hémostatique avec pression) selon le mode d'emploi et noter l'heure de pose.",
        '6. Allonger la personne à plat, la couvrir contre le froid (prévention du choc) et surveiller sa conscience et sa respiration jusqu’aux secours.',
      ],
      dangerSigns: [
        'Jet de sang actif, flaque grandissant vite ou pansement imbibé rapidement.',
        'Pâleur, sueurs froides, respiration rapide, confusion, vertige ou malaise (signes de choc).',
        'Hémorragie du cou, du thorax, de l’abdomen, de l’aine ou section grave d’un membre.',
      ],
      doNotDo: [
        'Ne jamais retirer un objet planté dans une plaie.',
        'Ne jamais enlever un pansement imbibé ; empiler par-dessus.',
        "Ne pas comprimer à distance via des points de compression et ne pas poser de lien fin improvisé (fil, ficelle) au lieu d'une pression directe ou d'un garrot manufacturé.",
      ],
      stopAndHandover:
        "Maintenir la compression ferme et continue (ou laisser le garrot visible avec son heure de pose notée) jusqu'à ce que les secours professionnels prennent le relais.",
      observationPrompts: [
        'Localisation du saignement identifiée',
        'Compression directe ferme maintenue',
        'Objet éventuel laissé en place',
        'Heure de pose du garrot notée (si posé)',
        'Signes de choc surveillés',
      ],
    },
    choking: {
      title: 'Étouffement',
      shortDesc: 'Protocoles distincts selon l’âge : adulte/enfant de plus d’un an et nourrisson de moins d’un an.',
      immediateSafety:
        "Distinguer l'obstruction partielle (toux efficace, parole ou pleurs possibles) de l'obstruction complète (incapacité de parler, tousser, pleurer ou respirer). En cas d'étouffement grave, agissez sans attendre et faites alerter les secours locaux.",
      actionSteps: [
        "1. Étouffement léger (tout âge) : si la personne tousse efficacement, parle ou respire, l'encourager à continuer à tousser et rester près d'elle pour surveiller l'évolution.",
        "2. Adulte et enfant de plus d'un an (étouffement grave) : se placer derrière sur le côté, soutenir le thorax d'une main, pencher la personne bien en avant et donner jusqu'à 5 claques fermes entre les omoplates avec le talon de la main en vérifiant après chaque claque.",
        "3. Adulte et enfant de plus d'un an (échec des claques) : réaliser jusqu'à 5 compressions abdominales en plaçant un poing fermé juste au-dessus du nombril (sous le sternum) et en tirant vivement vers l'intérieur et vers le haut. Alterner 5 claques et 5 compressions, et appeler les secours si le blocage persiste après un cycle.",
        "4. Nourrisson de moins d'un an (étouffement grave, JAMAIS de compressions abdominales) : allonger le bébé à plat ventre sur votre avant-bras ou cuisse, tête plus basse que le buste en soutenant la mâchoire, et donner jusqu'à 5 claques fermes dans le dos entre les omoplates.",
        "5. Nourrisson de moins d'un an (échec des claques) : retourner le bébé sur le dos sur votre avant-bras ou cuisse, tête maintenue plus basse que le tronc, et effectuer jusqu'à 5 compressions thoraciques avec 2 doigts au milieu de la poitrine (sous la ligne des mamelons). Alterner 5 claques et 5 compressions thoraciques.",
        "6. Cas particuliers ou perte de conscience : ne jamais faire de compressions abdominales chez une femme enceinte. Si la personne perd connaissance et ne respire plus normalement, l'allonger sur un plan dur, appeler aussitôt les secours et débuter la RCP.",
      ],
      dangerSigns: [
        'Toux silencieuse ou inefficace, impossibilité de parler, crier, pleurer ou respirer.',
        'Mains portées à la gorge, panique intense ou lèvres bleutées/grisâtres.',
        'Perte de conscience ou affaissement soudain.',
      ],
      doNotDo: [
        "Ne jamais réaliser de compressions abdominales sur un nourrisson de moins d'un an ni sur une femme enceinte.",
        "Ne jamais introduire les doigts à l'aveugle dans la bouche (risque d'enfoncer l'objet).",
        'Ne pas gêner une toux forte lors d’une obstruction partielle.',
      ],
      stopAndHandover:
        "Arrêter les manœuvres dès l'expulsion du corps étranger et le retour d'une respiration normale, ou débuter la RCP en cas d'inconscience. Un examen médical rapide est nécessaire après des compressions abdominales/thoraciques ou si une gêne persiste.",
      observationPrompts: [
        'Gravité (toux efficace ou nulle) évaluée',
        'Protocole adapté à l’âge appliqué (+1 an vs nourrisson)',
        'Secours locaux alertés',
        'Objet expulsé ou RCP débutée si inconscience',
      ],
    },
    burns: {
      title: 'Brûlures',
      shortDesc: "Refroidir sans tarder à l'eau courante et protéger la peau sans produits maison.",
      immediateSafety:
        "Supprimez d'abord la source de danger en sécurité. N'approchez jamais d'une source électrique sous tension avant coupure. Appelez aussitôt les secours pour toute brûlure étendue, profonde, électrique, chimique, respiratoire ou touchant le visage.",
      actionSteps: [
        '1. Éloigner la personne de la source thermique ou couper le courant en sécurité avant tout contact en cas de brûlure électrique.',
        "2. Brûlure thermique : refroidir uniquement la zone brûlée sous l'eau courante fraîche ou tempérée pendant 20 minutes dès que possible, sans refroidir tout le corps chez le jeune enfant ou la personne âgée (risque d'hypothermie).",
        "3. Brûlure chimique : rincer abondamment à l'eau courante en continu jusqu'à atténuation de la douleur ou avis médical (balayer d'abord toute poudre sèche sans se contaminer et éviter le ruissellement vers la peau saine).",
        '4. Retirer délicatement bijoux, montres, ceintures et vêtements non collés avant que le gonflement n’apparaisse.',
        '5. Après refroidissement, recouvrir sans serrer avec du film alimentaire propre posé à plat (ou un sac plastique transparent propre pour une main, ou un pansement stérile non adhérent).',
        '6. Consulter d’urgence selon la gravité et consigner la cause, l’étendue et les zones atteintes pour les secours.',
      ],
      dangerSigns: [
        'Brûlure du visage, de la bouche, de la gorge, des voies aériennes, des mains, des pieds, des articulations ou des organes génitaux.',
        'Inhalation de fumées, difficulté respiratoire, voix rauque ou suie autour du nez.',
        'Brûlure chimique ou électrique, peau blanchâtre ou carbonisée, grande étendue ou jeune enfant.',
      ],
      doNotDo: [
        'Ne jamais appliquer de glace, d’eau glacée, de beurre, d’huile, de dentifrice ou de pommades maison.',
        'Ne jamais arracher les vêtements ou débris collés à la brûlure.',
        'Ne pas percer les cloques, ne pas serrer de film autour d’un membre ni en poser sur le visage.',
      ],
      stopAndHandover:
        "Couvrir les zones non brûlées pour éviter le refroidissement général en attendant l'ambulance, et transmettre la cause (chaleur, produit chimique, électricité), la durée du refroidissement et les zones touchées.",
      observationPrompts: [
        'Source de brûlure neutralisée en sécurité',
        'Refroidissement à l’eau courante effectué (objectif 20 min)',
        'Origine chimique ou électrique signalée',
        'Zones atteintes et cloques laissées intactes',
      ],
    },
    'breathing-difficulty': {
      title: 'Difficulté respiratoire',
      shortDesc: 'Installer en position assise, aider pour un inhalateur prescrit et alerter si grave.',
      immediateSafety:
        "Une gêne respiratoire brutale ou sévère est une urgence médicale. Appelez immédiatement les secours locaux si la personne halète, ne peut plus terminer ses phrases, a les lèvres pâles/bleutées/grises, ressent une douleur thoracique, devient confuse ou n'a pas d'inhalateur.",
      actionSteps: [
        "1. Évaluer immédiatement la parole et l'effort respiratoire ; alerter les secours locaux sans délai en cas de signe grave ou d'aggravation rapide.",
        '2. Faire cesser tout effort et installer la personne assise droite ou légèrement penchée en avant pour faciliter le passage de l’air.',
        '3. Rester calme, rassurer la personne et desserrer les vêtements serrés au niveau du cou.',
        "4. Si elle dispose de son propre inhalateur bronchodilatateur prescrit (ex. asthme ou BPCO), l'aider à l'utiliser conformément à son plan d'action écrit ou à sa prescription (avec chambre d'inhalation si disponible).",
        "5. Rester auprès d'elle en surveillance continue ; appeler immédiatement les secours si son état s'aggrave ou ne s'améliore pas.",
      ],
      dangerSigns: [
        'Halètement marqué ou incapacité de prononcer des phrases complètes.',
        'Lèvres, langue, visage, paumes ou ongles pâles, grisâtres ou bleutés.',
        'Douleur thoracique, gonflement du visage ou de la gorge, crachats sanglants, confusion ou somnolence extrême.',
      ],
      doNotDo: [
        'Ne jamais allonger à plat une personne en détresse respiratoire.',
        'Ne pas attendre pour voir si la gêne passe lorsque des signes de gravité existent.',
        "Ne pas conduire soi-même aux urgences et ne jamais utiliser l'inhalateur prescrit d'une autre personne.",
      ],
      stopAndHandover:
        "Si la personne perd conscience et cesse de respirer normalement, l'allonger immédiatement et débuter la RCP. Sinon la surveiller jusqu'à l'arrivée des secours et tenir ses ordonnances ou inhalateurs à portée de main.",
      observationPrompts: [
        'Capacité à terminer des phrases vérifiée',
        'Maintien en position assise droite',
        'Inhalateur prescrit personnel utilisé si disponible',
        'Heure de début et signes d’aggravation notés',
      ],
    },
    'chest-pain': {
      title: 'Douleur thoracique',
      shortDesc: 'Prendre toute douleur thoracique suspecte comme une urgence sans poser de diagnostic.',
      immediateSafety:
        "Toute douleur, pression ou oppression thoracique inexpliquée doit être traitée comme une urgence cardiaque potentielle. Appelez immédiatement les secours locaux sans attendre qu'elle passe.",
      actionSteps: [
        '1. Appeler aussitôt les secours locaux, décrire clairement les symptômes et activer le haut-parleur.',
        '2. Interrompre tout effort physique. Installer la personne au repos dans une position confortable et soutenue, par exemple assise dos et tête calés avec les genoux légèrement fléchis.',
        "3. Si la personne dispose d'un traitement personnel prescrit pour l'angine de poitrine (spray ou comprimés), l'aider à l'utiliser selon ses consignes médicales.",
        "4. Signaler au médecin régulateur si de l'aspirine non enrobée est disponible ; ne pas donner d'aspirine sans accord explicite du régulateur médical ou s'il existe une allergie, un âge inférieur à 16 ans, un risque hémorragique ou le moindre doute.",
        "5. Surveiller en permanence la conscience, la respiration et la douleur jusqu'à l'arrivée des secours, en restant prêt à débuter la RCP.",
      ],
      dangerSigns: [
        'Douleur oppressante, écrasante, en étau ou brûlure persistante au centre de la poitrine.',
        'Douleur irradiant vers la mâchoire, le cou, le dos, les épaules ou un ou deux bras.',
        'Essoufflement, sueurs froides, nausées ou vomissements, malaise intense ou teint pâle et grisâtre.',
      ],
      doNotDo: [
        'Ne pas banaliser une douleur thoracique comme une simple brûlure d’estomac ni différer l’appel.',
        'Ne pas laisser la personne marcher, monter des escaliers ou conduire aux urgences.',
        "Ne pas donner d'aspirine avant 16 ans, en cas d'allergie, de contre-indication hémorragique ou sans confirmation sécurisée.",
      ],
      stopAndHandover:
        "Si la personne perd conscience et ne respire plus normalement, l'allonger sur plan dur et commencer immédiatement la RCP/DAE en ligne avec les secours. Communiquer l'heure exacte du début et tout médicament pris.",
      observationPrompts: [
        'Repos strict sans effort maintenu',
        'Secours locaux appelés immédiatement',
        'Irradiation, sueurs ou essoufflement notés',
        'Heure de début et médicaments pris notés',
      ],
    },
    'allergic-reaction': {
      title: 'Réaction allergique',
      shortDesc: "Différencier réaction cutanée légère et anaphylaxie grave nécessitant adrénaline et secours.",
      immediateSafety:
        "L'anaphylaxie est une urgence vitale. Un gonflement de la langue ou de la gorge, une gêne respiratoire, une voix rauque, un sifflement ou un malaise imposent l'utilisation immédiate de l'auto-injecteur d'adrénaline prescrit (si disponible) ET l'appel immédiat aux secours locaux.",
      actionSteps: [
        "1. Rechercher d'emblée les signes d'anaphylaxie (gonflement de la gorge ou langue, sifflement, essoufflement, voix modifiée, vertige ou malaise général) pour la distinguer d'une urticaire localisée isolée.",
        "2. En cas de suspicion d'anaphylaxie avec auto-injecteur d'adrénaline prescrit disponible, aider la personne à l'injecter immédiatement dans la face externe de la cuisse selon le mode d'emploi.",
        "3. Appeler aussitôt les secours locaux en signalant une anaphylaxie suspectée, même après injection d'adrénaline.",
        "4. Position adaptée sans relever la victime : assise droite en cas de gêne respiratoire sans malaise ; allongée à plat jambes surélevées en cas de vertige ou faiblesse (ou sur le côté gauche en cas de grossesse).",
        "5. Éloigner l'allergène suspect si possible sans risque, surveiller la respiration en continu et suivre les instructions du dispositif/régulateur concernant un éventuel second auto-injecteur prescrit après 5 à 15 minutes faute d'amélioration.",
        "6. Réaction cutanée légère isolée (sans atteinte respiratoire, vocale ni vertige) : écarter l'élément déclencheur et surveiller étroitement toute aggravation.",
      ],
      dangerSigns: [
        'Gonflement des lèvres, de la langue, du visage ou de la gorge, voix rauque ou gêne pour avaler.',
        'Respiration sifflante, toux persistante ou essoufflement brutal.',
        'Étourdissement sévère, confusion, pâleur brutale ou perte de connaissance.',
      ],
      doNotDo: [
        "Ne pas faire lever ni marcher brutalement une personne suspecte d'anaphylaxie.",
        "Ne pas attendre l'effet d'antihistaminiques si la gorge gonfle ou si la respiration se bloque.",
        "Ne pas renoncer à appeler les secours même si les symptômes semblent céder après adrénaline.",
      ],
      stopAndHandover:
        "Maintenir le repos et la surveillance jusqu'à l'arrivée de l'équipe médicale, noter l'heure d'administration de l'auto-injecteur et débuter la RCP en cas d'inconscience sans respiration normale.",
      observationPrompts: [
        'Gonflement buccal ou gêne respiratoire vérifiés',
        'Statut et heure de l’auto-injecteur notés',
        'Position de sécurité maintenue',
        'Allergène suspecté et horaire notés',
      ],
    },
    fainting: {
      title: 'Malaise ou vertige',
      shortDesc: 'Sécuriser la posture, vérifier blessures de chute et repérer les signes imposant les secours.',
      immediateSafety:
        "Protégez la personne contre une chute. Si elle vient de s'évanouir, contrôlez immédiatement sa réactivité et sa respiration normale. Appelez aussitôt les secours si elle ne respire pas, ne se réveille pas dans la minute, a mal à la poitrine, s'est blessée grièvement ou s'est évanouie à l'effort ou allongée.",
      actionSteps: [
        "1. Évaluer la sécurité immédiate et vérifier sans délai la réactivité ainsi que la respiration normale si la personne s'est effondrée.",
        "2. Si elle respire normalement (ou dès les premiers signes de malaise) : l'allonger à plat sur le dos et surélever les jambes, ou l'installer sur le côté gauche en cas de grossesse.",
        "3. Si l'allongement est impossible face à un malaise imminent : s'asseoir tête penchée entre les genoux ou contracter et croiser les jambes pour soutenir le retour sanguin.",
        '4. Desserrer col ou vêtements serrés, aérer et vérifier calmement toute blessure ou choc à la tête dû à la chute.',
        "5. Un malaise bénin cède généralement en 20 secondes à 1 minute ; laisser la personne au calme avant un lever progressif et ne donner de l'eau qu'une fois pleinement éveillée.",
        "6. Appeler les secours d'urgence en cas de reprise incomplète, récidive ou signe d'alerte, et recommander un avis médical même après un malaise simple.",
      ],
      dangerSigns: [
        'Ne reprend pas pleinement conscience en moins de 1 minute ou respire anormalement.',
        'Douleur thoracique, palpitations rapides/irrégulières ou essoufflement.',
        "Malaise survenu pendant un effort ou en position allongée, convulsions, trouble du langage ou blessure sérieuse.",
      ],
      doNotDo: [
        'Ne pas relever brusquement sur une chaise une personne qui vient de perdre connaissance.',
        'Ne pas jeter d’eau au visage, ne pas secouer et ne rien faire boire avant le réveil complet.',
        "Ne pas laisser la personne conduire ni rester seule avant rétablissement complet.",
      ],
      stopAndHandover:
        "Passer le relais aux équipes d'urgence dès qu'un signe critique est présent ou que l'éveil tarde, en indiquant la durée de perte de conscience, l'activité précédente et toute chute. Débuter la RCP si la respiration s'arrête.",
      observationPrompts: [
        'Conscience et respiration normale vérifiées',
        'Allongement dos jambes surélevées (ou côté gauche)',
        'Absence de traumatisme crânien vérifiée',
        'Durée et contexte notés',
      ],
    },
  },
  companion: {
    sessionTitlePrefix: 'Compagnon d’urgence guidé',
    emsCallStripHeading: 'Accès appel secours',
    emsUrgentBanner: 'Appelez immédiatement votre numéro d’urgence local sur haut-parleur.',
    emsStandardBanner:
      'Contactez directement votre numéro d’urgence local si les signes s’aggravent ou en cas de danger.',
    emsPrepareBanner:
      'Gardez votre téléphone prêt pour appeler les secours si la situation ne s’améliore pas vite.',
    emsDialNumberBtn: 'Appeler {number}',
    emsLocalNumberReminder:
      'Composez votre numéro d’urgence local directement, ou enregistrez un aide-mémoire dans Profil.',
    emsSetNumberBtn: 'Numéro local dans Profil',
    progressStepLabel: 'Étape active n° {step}',
    progressAnsweredCount: '{count} réponses enregistrées',
    progressReassessmentCount: 'Réévaluation n° {count}',
    progressTerminalNote:
      'Parcours actif terminé. Ouvrez le rapport ou surveillez jusqu’au relais des secours.',
    emsStatusLabels: {
      'urgent-call-now': 'Appel d’urgence immédiat recommandé',
      'prompt-call': 'Contacter les secours rapidement',
      none: 'Surveiller et réévaluer de près',
    },
    nodeKindLabels: {
      'safety-check': 'Vérification sécurité',
      decision: 'Question d’évaluation',
      action: 'Action de secours',
      reassessment: 'Réévaluation',
      escalation: 'Alerte urgente',
      'handover-ready': 'Prêt pour transmission',
    },
    instructionHeading: 'Conduite à tenir maintenant',
    rationaleHeading: 'Pourquoi cette étape compte',
    questionHeading: 'Choisissez ce qui correspond maintenant',
    timerLabelPrefix: 'Repère temporel conseillé',
    uncertaintyOptionTag: 'Incertain ou geste impossible',
    actionHintConfirm:
      'Touchez la réponse qui correspond après le geste, en cas de doute, ou si l’état change.',
    backStepBtn: 'Étape précédente',
    restartTopicBtn: 'Recommencer ce thème',
    openHandoffNowBtn: 'Ouvrir le rapport secours',
    redirectNoticeTitle: 'Basculement vers {target}',
    redirectNoticeBody:
      'D’après votre réponse dans {from}, le compagnon passe à {target} par priorité vitale.',
    contradictionNoticeTitle: 'Reconfirmation de sécurité requise',
    contradictionNoticeBody:
      'Des critères urgents restent actifs. Reconfirmez prudemment la situation actuelle ci-dessous.',
    blockedCardTitle: 'Limite de sécurité : branche en attente de validation clinique',
    blockedLimitationHeading: 'Information sur le périmètre',
    blockedSourcesHeading: 'Sources validant cette consigne de repli',
    blockedContinueHint:
      'Vos étapes précédentes restent enregistrées pour cette session. Choisissez une autre option applicable, revenez en arrière ou ouvrez le rapport.',
    blockedAcknowledgeBtn: 'Revenir aux choix',
    terminalHandoffHeading: 'Faits prêts à transmettre aux secours',
    terminalHandoffBody:
      'Ouvrez le rapport de transmission à tout moment pour copier, lire à voix haute ou ajouter le lieu.',
    aiHelperToggleShow: 'Décrire la situation avec vos mots (aide IA facultative)',
    aiHelperToggleHide: 'Masquer l’aide par description',
    aiHelperTitle: 'Suggestion de réponse facultative',
    aiHelperDesc:
      "Décrivez brièvement ce que vous voyez pour cette étape. L’IA propose uniquement une option existante ci-dessous et n’avance jamais sans votre validation. Les identifiants courants sont filtrés au mieux sans garantie d’anonymat ; évitez noms, numéros et adresses.",
    aiHelperPlaceholder:
      'Exemple : Il fait de rares halètements lents et ne réagit pas quand je touche ses épaules',
    aiHelperSubmitBtn: 'Suggérer une réponse',
    aiHelperAnalyzingBtn: 'Analyse des choix...',
    aiHelperSuggestionTitle: 'Choix suggéré (validation requise)',
    aiHelperSuggestionWarning:
      'Vérifiez avant de confirmer. Aucune transition n’a lieu tant que vous ne cliquez pas Confirmer ou un choix ci-dessus.',
    aiHelperConfirmBtn: 'Confirmer ce choix et continuer',
    aiHelperDismissBtn: 'Ignorer la suggestion',
    aiHelperSourceOnDevice: 'Suggestion IA sur l’appareil',
    aiHelperSourceCloud: 'Suggestion IA cloud',
    aiHelperConfidence: {
      high: 'Confiance élevée',
      medium: 'Confiance moyenne',
      low: 'Confiance faible',
    },
    aiHelperOfflineNote:
      'L’aide IA est hors ligne ou indisponible ici. Choisissez directement une option ci-dessus : tous les protocoles fonctionnent hors connexion.',
    aiHelperNoMatchNote:
      'L’IA n’a pas pu relier clairement votre description à un seul choix. Sélectionnez directement une option ci-dessus, dont l’option d’incertitude.',
    aiHelperEmptyNote: 'Saisissez d’abord une brève description ou choisissez directement une option.',
    aiHelperErrorNote:
      'La suggestion IA a échoué temporairement. Poursuivez directement avec les boutons de choix ci-dessus.',
    aiHelperTimeoutNote:
      'La demande IA a expiré. Les choix manuels ci-dessus, l’appel d’urgence et le rapport restent immédiatement disponibles.',
    aiCancelRequestBtn: 'Annuler l’analyse IA',
    aiExplainStepBtn: 'Expliquer cette étape avec des mots simples',
    aiExplainLoadingBtn: 'Préparation de l’explication...',
    aiExplainTitle: 'Explication simplifiée (étape approuvée uniquement)',
    aiExplainAskingLabel: 'Ce que cette question vérifie',
    aiExplainDismissBtn: 'Masquer l’explication',
    aiClarificationTitle: 'Précision nécessaire avant de choisir',
    aiClarificationHint:
      'Votre description reste ambiguë. Précisez cet élément ci-dessus ou choisissez un bouton directement.',
    aiCloudConsentLabel:
      "Autoriser l’envoi de texte nettoyé vers l’IA cloud (Firebase AI Logic / Gemini) quand l’IA locale est indisponible. Le filtrage reste approximatif ; évitez noms, numéros et adresses.",
    aiCloudConsentRequiredNote:
      "Cochez l'autorisation d'envoi vers l'IA cloud ci-dessus avant de lancer l'analyse en ligne.",
    handoffAiSummaryBtn: 'Rédiger un résumé concis avec l’IA',
    handoffAiSummaryLoadingBtn: 'Rédaction du résumé...',
    handoffAiSummaryPrivacyNote:
      'Seuls vos notes nettoyées au mieux et vos contrôles guidés confirmés sont envoyés. Le filtrage ne garantit pas l’anonymat. Position GPS, adresses, numéros et notes personnelles ne sont jamais envoyés.',
    handoffAiSummaryCardTitle: 'Proposition de résumé IA (validation requise)',
    handoffAiSummaryFactsLabel: 'Points clés extraits',
    handoffAiSummaryApplyBtn: 'Appliquer au résumé modifiable',
    handoffAiSummaryDismissBtn: 'Ignorer la suggestion',
    handoffAiSummaryUnavailableNote:
      'Le résumé IA est indisponible pour l’instant. Vos faits structurés et le résumé restent prêts à copier ou lire.',
    timelineHeading: 'Suivi de session en cours (mémoire locale uniquement)',
    timelineEmpty: 'Aucune étape encore validée durant cette session.',
    timelineManualBadge: 'Choix manuel',
    timelineAiConfirmedBadge: 'Suggestion IA confirmée par vous',
    timelineBlockedBadge: 'Arrêt de sécurité clinique',
    referenceDrawerTitle: 'Liste complète des étapes, signes d’alerte et sources officielles',
    referenceDrawerSubtitle:
      'Ouvrez à tout moment pour relire la fiche complète, les interdits et les attributions officielles.',
    handoffCompanionHeading: 'Contrôles guidés (session en cours)',
    handoffCompanionStepsPrefix: 'Thème actif : {topic}',
    handoffCompanionUrgentFlag: 'Alerte d’urgence vitale activée pendant le suivi guidé',
    handoffCompanionRedirectNote: 'Changement prioritaire : {from} -> {to}',
    handoffCompanionBlockedNote: 'Arrêt de sécurité rencontré (validation clinique requise) : {node}',
    handoffCompanionTimelineLabel: 'Parcours guidé confirmé',
  },
  footer: {
    copyright: 'Compagnon RESQ AI. Contenus sourcés issus de guides publics ; ne remplace pas un avis médical.',
    buildNote: 'IA hybride via Firebase AI Logic (PREFER_ON_DEVICE). Cache hors ligne et brouillon local actifs.',
  },
};
