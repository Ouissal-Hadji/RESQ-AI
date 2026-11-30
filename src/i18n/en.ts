import type { TranslationDictionary } from './types.ts';

export const en: TranslationDictionary = {
  meta: {
    locale: 'en',
    dir: 'ltr',
    nativeName: 'English',
    shortCode: 'EN',
  },
  common: {
    appName: 'RESQ AI',
    tagline: 'Multilingual emergency and first-aid companion',
    skipToContent: 'Skip to main content',
    back: 'Back',
    home: 'Home',
    continueAction: 'Continue',
    nextStep: 'Next step',
    previousStep: 'Previous step',
    openHandoff: 'Emergency handoff report',
    openEmergencyHelp: 'Emergency help',
    openLibrary: 'First-aid library',
    settings: 'Profile and language',
    save: 'Save changes',
    saved: 'Saved for this session',
    clear: 'Clear',
    copy: 'Copy summary',
    copied: 'Summary copied',
    share: 'Share summary',
    sharedUnavailable: 'System sharing is unavailable in this browser. Use Copy summary instead.',
    optional: 'Optional',
    referenceGuideTag: 'Source-attributed guide',
    userEnteredTag: 'User-entered',
    notSelected: 'Not specified',
    unknown: 'Unsure',
    stepOf: 'Step {current} of {total}',
  },
  header: {
    languageLabel: 'Language selection',
    locationOff: 'Location off',
    locationChecking: 'Checking GPS',
    locationReady: 'GPS ready',
    locationManual: 'Manual location',
    locationDenied: 'GPS blocked',
    locationTimeout: 'GPS timed out',
    locationUnavailable: 'GPS unavailable',
    locationUnsupported: 'GPS unsupported',
    locationButtonAria: 'View or manage location status',
    profileButton: 'Profile',
  },
  home: {
    headline: 'Calm guidance. Clear action. When every moment matters.',
    intro:
      'Step-by-step emergency triage and structured responder handoff preparation in English, French, and Arabic.',
    visualTitle: 'Three-part response flow',
    visualSubtitle: 'Assess safety, follow structured pathways, prepare a clear handoff.',
    emergencyHeading: 'Emergency help',
    emergencySupport:
      'Use this immediately if someone is unresponsive, struggling to breathe, bleeding heavily, or in immediate danger.',
    emergencyButton: 'Start emergency help',
    emergencyNote:
      'This app does not dial emergency services automatically. Call your local emergency number directly if life-threatening danger is present.',
    pathwaysHeading: 'Choose your starting pathway',
    needHelpTitle: 'I need help',
    needHelpDesc: 'Record my own symptoms with quick guided questions and prepare responder details.',
    helpSomeoneTitle: 'Someone needs help',
    helpSomeoneDesc: 'Check scene safety, responsiveness, breathing, and visible signs for another person.',
    libraryHeading: 'First-aid library',
    librarySubtitle:
      'Source-attributed steps from IFRC, AHA, and NHS guidelines. Tap any category to view emergency actions.',
    viewAllLibrary: 'Open full library',
    readinessHeading: 'System and offline status',
    readinessNetworkLabel: 'Browser connection',
    readinessOnline: 'Online',
    readinessOffline: 'Offline',
    readinessCacheLabel: 'Offline app cache',
    readinessCacheStatuses: {
      active: 'Active (app shell and first-aid topics cached)',
      installing: 'Preparing offline cache',
      'dev-only': 'Not active in development mode (requires production build)',
      unsupported: 'Unsupported in this browser context',
      unavailable: 'Unavailable (service worker registration failed)',
    },
    readinessDraftStorageLabel: 'Local incident draft',
    readinessDraftStorageActive: 'On-device only (expires after 4 hours)',
    readinessDraftStorageDisabled: 'Disabled by user (session memory only)',
    readinessDraftStorageUnavailable: 'Session memory only (browser storage blocked)',
    readinessAiLabel: 'AI triage assistant',
    readinessAiConfigured: 'Hybrid AI ready',
    readinessAiUnconfigured: 'Cloud AI unavailable',
    readinessAiSourceOnDevice: 'Processed on this device',
    readinessAiSourceCloud: 'Cloud AI',
    readinessNote:
      'All 8 first-aid topics are bundled locally. Once cached in a supported build, the app shell opens offline without Firebase AI or network access.',
    safetyHeading: 'Safety and clinical responsibility',
    safetyBody:
      'RESQ AI is a decision-support and communication tool. It does not replace emergency medical professionals, diagnose conditions, or contact emergency services automatically.',
    safetyBullets: [
      'Always call local emergency services directly when immediate danger exists.',
      'Guided steps summarize cited public first-aid protocols from IFRC, AHA, and NHS and remain accessible offline.',
      'Personal notes stay in current browser memory unless you explicitly copy or share them.',
    ],
  },
  emergencyType: {
    title: 'Select emergency type',
    subtitle: 'Choose the closest situation to begin guided intake and update your handoff report.',
    callFirstTitle: 'Immediate danger check',
    callFirstBody:
      'If there is immediate threat to life, call your local emergency number on speakerphone now. RESQ AI does not place calls automatically.',
    whoHeading: 'Who needs support right now?',
    whoSelf: 'Me (my symptoms)',
    whoSomeone: 'Another person nearby',
    selectTopicHeading: 'What happened?',
    otherOptionTitle: 'Other urgent concern',
    otherOptionDesc: 'Skip directly to the editable responder handoff report.',
    goToGuidance: 'Open guided steps',
    goToHandoff: 'Go to handoff report',
    aiSectionTitle: 'Optional AI situation helper',
    aiSectionHint:
      'Describe what is happening in a few words to match one of the eight topics below and draft a short factual summary.',
    aiInputLabel: 'Short emergency description',
    aiInputPlaceholder: 'Example: Deep burn on forearm from boiling water, person is awake',
    aiAnalyzeBtn: 'Match topic',
    aiAnalyzingBtn: 'Matching...',
    aiPrivacyNote:
      'Obvious identifiers (emails, links, coordinates, long numbers, and explicit name phrases) are stripped before sending, and prompts or responses are never saved persistently. Filtering cannot guarantee anonymity, so avoid entering names, addresses, or phone numbers.',
    aiMatchedTitle: 'Matched topic',
    aiUncertainTitle: 'No confident topic match',
    aiUncertainBody:
      'The description could not be matched confidently to a single topic. Choose a topic below manually or open the handoff report.',
    aiSummaryLabel: 'Extracted factual summary',
    aiObservedLabel: 'Extracted observations',
    aiConfidenceLabel: 'Confidence',
    aiConfidenceValues: {
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    aiSourceLabel: 'Inference source',
    aiSourceValues: {
      ON_DEVICE: 'On-device (ON_DEVICE)',
      IN_CLOUD: 'Cloud fallback (IN_CLOUD)',
    },
    aiEscalationNote:
      'Potentially urgent signs detected in your description. Follow the immediate danger check at the top first.',
    aiConfirmTopicBtn: 'Confirm suggested topic',
    aiConfirmAndGuideBtn: 'Confirm and open guided companion',
    aiDismissTopicBtn: 'Dismiss suggestion',
    aiSuggestionConfirmedNote: 'Topic confirmed by you.',
    aiSuggestionPendingNote:
      'Review this suggestion carefully. No emergency pathway changes until you confirm below or pick a card yourself.',
    aiUnavailableMessages: {
      'empty-input': 'Enter a short description before running topic matching.',
      'firebase-unconfigured':
        'Cloud AI is currently unavailable. Select an emergency topic below to open local guidance immediately.',
      offline:
        'No internet connection and no on-device model is available. Select a topic below manually.',
      'cloud-consent-required':
        'Check the cloud AI consent box above before sending your description online, or choose an emergency topic manually below.',
      timeout: 'AI matching timed out. Select a topic below manually.',
      aborted: 'AI matching was cancelled.',
      'invalid-response':
        'Could not parse a structured match. Select a topic below manually.',
      unavailable:
        'AI assistance is unavailable right now. All manual emergency pathways remain ready.',
    },
  },
  mySymptoms: {
    title: 'My symptoms',
    subtitle: 'Answer three quick screens by tapping. Your answers populate the emergency handoff report.',
    stepTitles: ['Primary concern', 'Urgent signs check', 'Timing and breathing'],
    symptomPrompt: 'Which situation best matches what you are experiencing?',
    redFlagsPrompt: 'Select any urgent signs present right now',
    redFlagOptions: [
      { id: 'chest-tightness', label: 'Chest pain or pressure' },
      { id: 'short-breath', label: 'Severe difficulty speaking or catching breath' },
      { id: 'heavy-bleeding', label: 'Heavy or uncontrolled bleeding' },
      { id: 'dizzy-faint', label: 'Severe dizziness, confusion, or feeling faint' },
      { id: 'facial-swelling', label: 'Swelling of lips, tongue, or throat' },
    ],
    breathingPrompt: 'Are you able to breathe normally right now?',
    breathingNormal: 'Yes, breathing normally',
    breathingAbnormal: 'No, breathing feels difficult or abnormal',
    breathingUnsure: 'Unsure',
    onsetPrompt: 'Approximately when did symptoms start?',
    onsetPresets: ['Just now', 'About 5 min ago', 'About 15 min ago', '30+ min ago'],
    notesLabel: 'Additional personal notes',
    notesPlaceholder: 'Optional brief note (e.g., pain location, known trigger)',
    urgentAlertTitle: 'Potential urgent warning sign selected',
    urgentAlertBody:
      'If symptoms are sudden, severe, or worsening, contact local emergency services directly before continuing.',
    finishToGuidance: 'View guided steps',
    finishToHandoff: 'Review handoff report',
  },
  helpSomeone: {
    title: 'Help another person',
    subtitle: 'Follow these four quick checks before assisting. No typing is required.',
    stepTitles: ['Scene safety', 'Responsiveness', 'Normal breathing', 'Observed signs and timing'],
    safetyPrompt: 'Is the area safe for you to approach?',
    safetyConfirmLabel: 'I have checked the surroundings for traffic, fire, electrical, or other hazards.',
    safetyHint: 'Do not enter an unsafe area. Keep yourself safe first and call local emergency services.',
    responsivePrompt: 'Does the person respond when you speak loudly and tap their shoulders?',
    responsiveYes: 'Yes, responsive',
    responsiveNo: 'No, unresponsive',
    responsiveUnsure: 'Unsure',
    breathingPrompt: 'Is normal breathing confirmed?',
    breathingNormal: 'Yes, normal steady breathing',
    breathingAbnormal: 'No normal breathing or only gasping',
    breathingUnsure: 'Unsure',
    observedPrompt: 'What visible signs or events were observed?',
    observedOptions: [
      { id: 'bleeding', label: 'Active bleeding' },
      { id: 'choking', label: 'Unable to cough, speak, or breathe (choking)' },
      { id: 'burn', label: 'Thermal or chemical burn' },
      { id: 'collapse', label: 'Sudden collapse or fall' },
      { id: 'seizure', label: 'Shaking or seizure activity' },
      { id: 'allergy', label: 'Severe allergic reaction signs' },
    ],
    onsetPrompt: 'Approximate incident time',
    onsetPresets: ['Just now', 'About 5 min ago', 'About 15 min ago', '30+ min ago'],
    urgentAlertTitle: 'Urgent escalation recommended',
    urgentAlertBody:
      'An unresponsive person or abnormal breathing requires immediate contact with local emergency services. Put your phone on speaker while viewing the handoff report.',
    finishToGuidance: 'Open guided instructions',
    finishToHandoff: 'Open handoff report',
  },
  guided: {
    title: 'Guided first-aid instructions',
    guidanceNoticeTitle: 'Emergency guidance notice',
    guidanceNoticeBody:
      'These steps summarize cited public guidance from IFRC, AHA, and NHS. This tool does not diagnose conditions, give personalized medical advice, or replace emergency services or professional clinical care.',
    immediateSafetyHeading: 'Immediate safety and emergency escalation',
    actionsHeading: 'Numbered actions in sequence',
    allStepsHeading: 'Select any step below to jump directly to that action.',
    dangerSignsHeading: 'Critical danger signs',
    doNotDoHeading: 'Do not do',
    stopAndHandoverHeading: 'When to stop or hand over to emergency professionals',
    sourcesHeading: 'Official source attribution',
    sourceOrgLabel: 'Organization',
    sourceDocLabel: 'Document title',
    sourceUrlLabel: 'Source URL',
    sourceAccessedLabel: 'Accessed on',
    checklistHeading: 'Log what you checked for the handoff report',
    noTopicTitle: 'No first-aid topic selected yet',
    noTopicBody:
      'Select a category from the first-aid library or emergency type screen to view its emergency guidance.',
    chooseTopicBtn: 'Browse first-aid library',
    prepareHandoffBtn: 'Open emergency handoff report',
    illustrationPendingReviewNote:
      'Educational visual aid (pending medical review). Follow the written steps and local emergency dispatchers.',
    illustrationUnavailableFallback:
      'Visual aid unavailable right now. Follow the written step instructions above.',
  },
  library: {
    title: 'First-aid library',
    subtitle: 'Tap any topic to open its source-attributed emergency steps and handoff checklist.',
    guidanceNotice:
      'Notice: These topics summarize public first-aid guidelines from IFRC, AHA, and NHS. Always contact local emergency services when immediate danger or severe symptoms are present.',
    searchLabel: 'Filter first-aid topics',
    searchPlaceholder: 'Search by keyword (for example: bleeding, burns, breathing)',
    categories: {
      all: 'All topics',
      critical: 'Immediate life safety',
      trauma: 'Bleeding and burns',
      breathing: 'Breathing and circulation',
      general: 'General emergencies',
    },
    emptyResult: 'No topics match your current filter. Clear the search or select All topics.',
  },
  handoff: {
    title: 'Emergency handoff report',
    subtitle: 'Review, edit, and communicate clear facts to emergency dispatchers or arriving responders.',
    disclaimer:
      'RESQ AI does not transmit this report automatically. Read, copy, or share it only when communicating with responders.',
    factsHeading: 'Structured incident facts',
    whatHappenedLabel: 'What happened',
    whatHappenedPlaceholder: 'Describe or refine the primary incident (e.g., sudden collapse, kitchen burn)',
    observedLabel: 'What was observed',
    observedPlaceholder: 'Observed signs separated by commas',
    responsiveLabel: 'Person responsive',
    breathingLabel: 'Normal breathing confirmed',
    incidentTimeLabel: 'Approximate incident time',
    incidentTimePlaceholder: 'e.g., Around 14:20 or 10 minutes ago',
    locationHeading: 'Location details',
    shareLocationToggle: 'Include location in handoff summary',
    detectGpsBtn: 'Use device GPS',
    gpsCheckingNote: 'Requesting device GPS coordinates...',
    gpsGrantedNote: 'Coordinates read from this device for the current session.',
    gpsDeniedNote: 'GPS permission was denied. Enter a street address or landmark manually below.',
    gpsTimeoutNote:
      'Location lookup timed out. Ensure device location services are enabled, try again, or enter an address manually below.',
    gpsUnavailableNote: 'Device GPS is unavailable here. Enter a street address or landmark manually below.',
    gpsUnsupportedNote:
      'Geolocation is unsupported or blocked by an insecure connection in this browser. Enter a street address or landmark manually below.',
    gpsPromptNote: 'Browser permission will be requested only after you click Use device GPS.',
    gpsPermissionBlockedNote:
      'Location permission is blocked in browser settings. Enable Location for this site to retry GPS, or enter an address manually below.',
    gpsSharingDisabledNote:
      'Location sharing in the handoff report is turned off. Coordinates and address stay excluded until sharing is turned back on.',
    manualLocationLabel: 'Street address, floor, or landmark',
    manualLocationPlaceholder: 'Enter building, floor, entrance, or nearby intersection',
    gpsCoordinatesLabel: 'Coordinates',
    accuracySuffix: 'm accuracy',
    localNumberRefLabel: 'Your saved emergency number reference',
    summaryHeading: 'Editable summary for responders',
    summaryHint: 'Built from your selections above. Edit any line directly before copying or reading aloud.',
    summaryRegenerate: 'Rebuild from fields',
    readAloudToggleOn: 'Exit dispatcher read view',
    readAloudToggleOff: 'Dispatcher read-aloud view',
    readAloudTitle: 'Responder read-aloud card',
    clearDraftBtn: 'Clear saved draft',
    clearDraftDone: 'Saved draft cleared',
    statusOptions: {
      responsive: {
        yes: 'Responsive',
        no: 'Unresponsive',
        unknown: 'Unknown',
      },
      breathing: {
        normal: 'Normal breathing confirmed',
        abnormal: 'Abnormal or absent breathing',
        unknown: 'Unknown',
      },
    },
    shareFallbackCopied:
      'System sharing is unavailable on this browser. Summary copied to clipboard instead.',
    copyFailedNote:
      'Clipboard permission was blocked. Select the summary text below to copy manually.',
    customSummaryStaleNote:
      'Your custom edits are still active. Tap Refresh from fields to include newer session steps or location updates.',
    aiGeneratedWordingTag: 'AI-assisted wording (not confirmed user fact)',
    sessionStartedLabel: 'Session started at {time}',
    speechControls: {
      heading: 'Browser voice read-aloud',
      playBtn: 'Read aloud',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      stopBtn: 'Stop',
      voiceReadyNote: 'System voice: {voice}',
      missingLocaleVoiceNote:
        'No system voice for this language is installed on this browser. Voice playback is disabled so it does not read with the wrong accent or fail silently; use the Quick Read screen below.',
      noVoicesLoadedNote:
        'No browser speech voices are available right now. Use the large Quick Read screen below or your device accessibility reader.',
      unsupportedNote:
        'Browser speech synthesis is unavailable here. Use the large Quick Read screen below.',
      playbackErrorNote: 'Voice playback could not continue. Keep reading from the card below.',
    },
    summaryTemplate: {
      header: 'RESQ AI EMERGENCY HANDOFF SUMMARY',
      selectedTopic: 'Selected emergency topic',
      whatHappened: 'User-reported situation',
      aiDraftedWording: 'AI-assisted wording (preliminary, user-reviewed)',
      observed: 'User-confirmed observed signs',
      aiExtractedFacts: 'AI-extracted observations (unconfirmed unless checked above)',
      responsive: 'Responsiveness',
      breathing: 'Normal breathing',
      time: 'Approximate time',
      location: 'Location',
      locationHidden: 'Not included (disabled by user)',
      confirmedChecks: 'Relevant checks confirmed by user',
      confirmedActions: 'Actions explicitly confirmed attempted by user',
      reportedChanges: 'Status changes and follow-ups reported by user',
      unknownOrUnanswered: 'Important unknown or unanswered details',
      sessionTimeline: 'Session timeline (local device clock)',
      sessionStartedAt: 'Session started at {time}',
      medicalNotes: 'User medical notes',
      notes: 'Additional notes',
      footerNotice: 'Prepared locally by user. Verify all clinical details directly with responder.',
    },
  },
  settings: {
    title: 'Profile and language settings',
    subtitle: 'Manage display language, optional responder reference details, and browser location permissions.',
    languageSectionTitle: 'Interface language',
    languageSectionDesc: 'Changes all labels and switches layout direction immediately.',
    profileSectionTitle: 'Personal reference details (session memory only)',
    profileSectionDesc:
      'Nothing entered here is uploaded to any server or stored persistently. Closing or refreshing this tab clears these fields.',
    displayNameLabel: 'Name or caller reference',
    displayNamePlaceholder: 'Optional caller name',
    localNumberLabel: 'Your local emergency number',
    localNumberHint:
      'RESQ AI does not invent or look up emergency numbers automatically. Enter your country or local EMS number if you want it displayed as a personal reference.',
    localNumberPlaceholder: 'Enter your verified local emergency number',
    medicalNotesLabel: 'Allergies, conditions, or medications',
    medicalNotesPlaceholder: 'Optional personal notes for responders',
    includeMedicalToggle: 'Include personal medical notes in handoff summary',
    locationSectionTitle: 'Device location access',
    locationSectionDesc:
      'Location is only requested when you tap Use device GPS, and is only placed in the handoff summary when sharing is turned on.',
    clearLocationBtn: 'Clear stored coordinates',
    systemSectionTitle: 'Runtime capability status',
    draftPrivacyTitle: 'Local incident draft privacy and retention',
    draftPrivacyDesc:
      'An active incident draft may contain sensitive health information. When enabled, structured draft fields stay on this device only and expire automatically 4 hours after the last update, with zero automatic transmission. GPS coordinates, addresses, phone numbers, caller profile notes, AI prompts, and AI responses are never saved.',
    draftPersistenceToggle: 'Save active incident draft locally on this device (expires after 4 hours)',
    resetDraftBtn: 'Reset current incident draft',
    resetDraftDone: 'Incident draft cleared',
  },
  aiPrep: {
    title: 'Prepare AI for offline use',
    subtitle:
      'Optional Chrome built-in AI preparation so supported incident topic matching can run on this device without internet access.',
    deviceStatusLabel: 'On-device AI model',
    systemStatusLabel: 'Active AI routing',
    platformCapabilityLabel: 'Platform on-device AI capability',
    cloudStatusLabel: 'Cloud AI status',
    localGuidanceLabel: 'First-aid guidance and protocols',
    localGuidanceReady: 'Local emergency guidance available',
    prepareBtn: 'Prepare AI for offline use',
    preparingBtn: 'Preparing on-device AI...',
    retryBtn: 'Retry offline AI preparation',
    checkBtn: 'Check availability',
    dismissOnboardingBtn: 'Dismiss',
    openSetupBtn: 'Open preparation settings',
    viewStatusBtn: 'View preparation status',
    onboardingSupportedBody:
      'On compatible Chrome desktop devices, an initial internet download lets Chrome prepare local AI triage for offline use. Unsupported devices still use cloud AI when online and all 8 local first-aid guides offline.',
    onboardingUnsupportedBody:
      'This browser or device does not support Chrome on-device AI. Cloud AI topic matching works when online, and all 8 first-aid protocols remain available offline.',
    mobileNotIntegratedDetail:
      'Chrome built-in Gemini Nano is currently desktop-oriented, and native mobile on-device AI is not integrated into this Web PWA. When online, cloud Gemini triage works through Firebase AI Logic; when offline, all 8 local first-aid guides and handoff tools remain ready.',
    disclosures: [
      'Requires a compatible Chrome desktop device with built-in Gemini Nano support.',
      'Initial model download may be large and take several minutes.',
      'An active internet connection is required for the initial download.',
      'Once ready, Chrome can run supported emergency topic classification offline.',
      'The on-device model and its storage are managed by Chrome, not cached by this app.',
      'Unsupported devices can continue using cloud AI when online and local first-aid guidance offline.',
    ],
    indicators: {
      'not-checked': 'Not checked',
      'not-supported': 'Not supported',
      'download-required': 'Download required',
      preparing: 'Preparing',
      'ready-on-device': 'Ready on this device',
      'cloud-available': 'Cloud AI available',
      'offline-unavailable': 'Offline AI unavailable',
    },
    platformCapabilities: {
      'desktop-on-device-available': 'Desktop on-device AI ready',
      'native-not-integrated': 'Native on-device AI not integrated',
      'on-device-unsupported': 'On-device AI unsupported',
      'ready-on-device': 'Ready on this device',
      'download-required': 'Download required',
      preparing: 'Preparing',
      'offline-unavailable': 'Offline AI unavailable',
      'not-checked': 'Not checked',
    },
    cloudCapabilities: {
      'cloud-available': 'Cloud AI available',
      'offline-unavailable': 'Offline AI unavailable',
      'firebase-unconfigured': 'Cloud AI unavailable',
    },
    progressDownloadingWithPct: 'Downloading on-device model via Chrome: {percent}%',
    progressDownloadingUnknown:
      'Downloading on-device model via Chrome. Progress percentage is not provided by this browser.',
    progressInitializing: 'Initializing and verifying on-device model readiness with Chrome...',
    readyDetail:
      'Verified by Chrome on this device. Supported triage matching can run offline, and first-aid guides remain available.',
    unsupportedDetail:
      'Chrome reported that the on-device model is unavailable on this device or browser profile. All 8 local first-aid guides stay ready offline, and cloud AI remains active online.',
    cancelledDetail:
      'Model preparation was cancelled before completion. You can start preparation again when online.',
    cloudFallbackNote: 'Cloud AI fallback is active when connected to the internet.',
    offlineUnavailableTriageNote:
      'Browser is offline and no local AI model is ready on this device. Choose one of the 8 first-aid topics below manually.',
    errorMessages: {
      'firebase-unconfigured':
        'Cloud AI is not active in this version. All 8 local emergency guides remain fully available offline.',
      'offline-required':
        'An internet connection is required for initial model download. Connect to the internet and try again.',
      'verification-failed':
        'Initialization finished, but Chrome still reports the on-device model as not ready. Verify browser requirements or retry later.',
      'initialization-failed':
        'On-device model preparation did not complete. Cloud AI when online and local first-aid protocols offline are unaffected.',
      cancelled: 'On-device AI preparation was cancelled.',
    },
  },
  offlineReadiness: {
    statuses: {
      ready: 'Ready (shell, 8 protocols, and illustrations cached)',
      partial: 'Partially cached (reload once online to finish)',
      installing: 'Preparing offline cache',
      'not-cached': 'Not cached yet (load once online first)',
      'dev-only': 'Not active in development mode (requires production build)',
      unsupported: 'Unsupported in this browser context',
      unavailable: 'Unavailable (cache or registration failed)',
    },
    swControlLabel: 'Service worker control',
    swControlled: 'Controlling page requests',
    swNotControlling: 'Not controlling yet',
    shellCacheLabel: 'Application shell cache',
    shellCached: 'HTML, script, and stylesheet cached',
    shellNotCached: 'Not cached yet',
    protocolsLabel: 'First-aid protocol data',
    illustrationsLabel: 'Medical illustrations cached',
    staticAssetsLabel: 'Required app manifest and icons',
    storagePersistenceLabel: 'Browser storage persistence',
    storageStates: {
      persisted: 'Persistent storage granted (best-effort)',
      'not-persisted': 'Best-effort storage (may be cleared by browser)',
      unsupported: 'Storage persistence API unsupported here',
      error: 'Unable to query storage persistence',
    },
    countRatio: '{cached} of {total} cached',
    onlineFirstNote:
      'You must load RESQ AI at least once while online so the service worker can cache the shell, protocols, and medical illustrations.',
    storageNotGuaranteedNote:
      'Browser offline storage is never guaranteed permanent. Operating systems and browsers may clear cached site data when storage space is low.',
    quotaWarningNote:
      'A browser storage quota limit or permission restriction prevented reading or storing offline cache data cleanly.',
    verifyBtn: 'Re-verify offline cache',
    verifyingBtn: 'Checking cache...',
    requestPersistenceBtn: 'Request persistent storage',
    requestingPersistenceBtn: 'Requesting persistence...',
    cacheCheckFeedback: {
      ready:
        'Cache verified at {time}: app shell, 8 protocols, and {cached} of {total} illustrations are cached without clearing data.',
      partial:
        'Cache checked at {time}: {cached} of {total} illustrations are cached so far. Reload once online to finish.',
      installing: 'Cache checked at {time}: service worker is still installing offline assets.',
      'not-cached':
        'Cache checked at {time}: offline files are not cached yet. Load once online first.',
      'dev-only':
        'Checked at {time}: service worker caching is inactive in Vite development mode; use a production preview build to verify offline caching.',
      unsupported:
        'Checked at {time}: Service Worker or Cache Storage API is unsupported in this browser context.',
      unavailable:
        'Cache check failed at {time}: unable to inspect Cache Storage or service worker state.',
      error:
        'Unable to complete cache check at {time}. Existing cached files were not modified.',
    },
    persistenceFeedback: {
      persisted:
        'Persistent storage was granted by the browser for this site (best-effort, still subject to device storage limits).',
      'not-persisted':
        'The browser declined persistent storage (navigator.storage.persist() returned false). Cached data remains best-effort and may be cleared when storage is low.',
      unsupported:
        'This browser does not support navigator.storage.persist(). Offline cache remains best-effort.',
      error:
        'Persistent storage request failed before completing. Storage persistence was not granted.',
    },
  },
  topics: {
    unresponsive: {
      title: 'Unresponsive person',
      shortDesc: 'Check safety, response, and normal breathing to decide between CPR/AED or recovery position.',
      immediateSafety:
        'Ensure the area is safe first (traffic, electricity, fire, falling hazards). Call your local emergency number immediately if the person does not respond, put your phone on speaker, and send someone for an AED if available.',
      actionSteps: [
        '1. Check scene safety, tap the person firmly on the shoulders, and shout loudly to check for any response.',
        '2. Open the airway by gently tilting the head back and lifting the chin, then look, listen, and feel for normal breathing for no more than 10 seconds. Occasional, infrequent gasps are not normal breathing.',
        '3. If breathing normally and unresponsive (with no suspected spinal injury): place the person on their side in the recovery position with airway tilted open and monitor breathing continuously.',
        '4. If not breathing normally or only gasping: lay the person flat on their back on a firm surface, ensure emergency services are called, and start chest compressions immediately in the center of the chest.',
        '5. Push hard and fast at 100 to 120 compressions per minute to a depth of about 5 to 6 cm (at least 2 inches), allowing the chest to recoil fully after each push. Add 2 rescue breaths per 30 compressions only if trained and willing; otherwise continue hands-only compressions.',
        '6. As soon as an AED arrives, switch it on, apply the pads to a bare dry chest as shown, stand completely clear while it analyzes, deliver a shock only if advised, and resume compressions immediately afterward.',
      ],
      dangerSigns: [
        'No response to loud voice or shoulder tap.',
        'No breathing at all, or only occasional irregular gasping (agonal breathing).',
        'Sudden collapse or breathing stops while waiting in recovery position.',
      ],
      doNotDo: [
        'Do not mistake occasional gasps for normal breathing.',
        'Do not delay chest compressions to look for a pulse.',
        'Do not interrupt compressions unnecessarily for more than 10 seconds, and never touch the person while the AED analyzes or delivers a shock.',
      ],
      stopAndHandover:
        'Continue CPR and follow AED prompts without stopping until emergency medical professionals take over, the person shows clear signs of life and normal breathing resumes, or you are physically unable to continue.',
      observationPrompts: [
        'Scene checked safe before approaching',
        'No response to voice or touch',
        'Breathing checked for up to 10 seconds',
        'Local emergency services called on speaker',
        'AED requested or applied',
      ],
    },
    'severe-bleeding': {
      title: 'Severe bleeding',
      shortDesc: 'Call emergency help and apply firm direct manual pressure immediately.',
      immediateSafety:
        'Check scene safety first. Severe or spurting external bleeding is life-threatening. Call local emergency services immediately on speakerphone and protect yourself with disposable gloves or barrier material if immediately available without delaying pressure.',
      actionSteps: [
        '1. Expose the wound quickly so you can see the bleeding source clearly, cutting or parting clothing around it if needed.',
        '2. Apply firm, continuous direct manual pressure directly on the wound using a sterile dressing, clean cloth, or gloved hand.',
        '3. If blood soaks through the pad, leave the original dressing in place and add more clean pads firmly on top while keeping continuous pressure.',
        '4. If an object is embedded in the wound, do not pull it out; apply firm pressure around both sides of the object and pad around it to stabilize it.',
        '5. If life-threatening limb bleeding cannot be controlled by direct pressure, apply a manufactured tourniquet above the bleeding site (or a hemostatic dressing with pressure) strictly following device instructions, and note the exact time applied.',
        '6. Help the person lie flat, cover them to prevent heat loss (shock care), and monitor responsiveness and breathing until responders arrive.',
      ],
      dangerSigns: [
        'Spurting blood, rapidly pooling blood, or bleeding soaking quickly through dressings.',
        'Pale, cold, clammy skin, fast shallow breathing, confusion, dizziness, or fainting (signs of shock).',
        'Bleeding on the neck, chest, abdomen, groin, or deep amputation.',
      ],
      doNotDo: [
        'Do not remove an embedded object from a wound.',
        'Do not lift or peel off blood-soaked dressings; layer new pads over them.',
        'Do not use finger pressure points to try to block distant blood vessels, and do not tie a narrow wire, cord, or improvised belt when direct pressure or a manufactured tourniquet applies.',
      ],
      stopAndHandover:
        'Maintain continuous firm direct pressure (or keep a properly applied tourniquet visible with its application time recorded) until emergency clinicians arrive and take over wound control.',
      observationPrompts: [
        'Active severe bleeding site identified',
        'Direct firm pressure maintained',
        'Embedded object left in place (if applicable)',
        'Tourniquet application time recorded (if used)',
        'Signs of shock monitored',
      ],
    },
    choking: {
      title: 'Choking',
      shortDesc: 'Follow age-specific steps for adults, children over 1 year, and infants under 1 year.',
      immediateSafety:
        'Check whether the airway block is mild (can cough strongly, speak, cry, breathe) or severe (unable to speak, cry, cough effectively, or breathe). For severe choking, act immediately and have someone call local emergency services.',
      actionSteps: [
        '1. Mild choking (all ages): If the person can cough forcefully, speak, or breathe, encourage continued coughing and stay beside them closely in case breathing worsens.',
        '2. Adults and children over 1 year (severe choking): Stand behind to the side, support the chest, lean the person well forward, and give up to 5 sharp back blows between the shoulder blades with the heel of your hand, checking after each blow.',
        '3. Adults and children over 1 year (if back blows fail): Give up to 5 abdominal thrusts by placing your clenched fist just above the navel and below the breastbone and pulling sharply inward and upward. Alternate 5 back blows and 5 abdominal thrusts, and call emergency services immediately if not cleared after one cycle.',
        '4. Infants under 1 year (severe choking, NEVER use abdominal thrusts): Lay the infant face-down along your forearm or thigh supporting the head and jaw lower than the chest, and deliver up to 5 firm back blows between the shoulder blades.',
        '5. Infants under 1 year (if back blows fail): Turn the infant face-up along your forearm or thigh with head lower than the body, place 2 fingers in the center of the chest just below the nipple line, and give up to 5 chest thrusts. Alternate 5 back blows and 5 chest thrusts.',
        '6. Special case or collapse (all ages): Do not give abdominal thrusts to pregnant individuals. If anyone becomes unresponsive and stops breathing normally, lower them safely to a firm flat surface, call emergency services immediately, and start CPR.',
      ],
      dangerSigns: [
        'Silent cough, inability to make a sound, cry, speak, or breathe.',
        'Hands clutching the throat, frantic distress, or pale, grey, or bluish lips or skin.',
        'Loss of consciousness or limpness.',
      ],
      doNotDo: [
        'Never perform abdominal thrusts on an infant under 1 year old or a pregnant person.',
        'Never perform a blind finger sweep inside the mouth, as this can push the object deeper.',
        'Do not interrupt an effective strong cough in mild choking.',
      ],
      stopAndHandover:
        'Stop maneuvers once the object is expelled and normal breathing returns, or transition immediately to CPR if unresponsive. Seek prompt medical evaluation after abdominal thrusts, chest thrusts, or persistent throat or breathing symptoms.',
      observationPrompts: [
        'Mild vs severe choking distinguished',
        'Correct age protocol followed (over 1 year vs infant)',
        'Emergency services called',
        'Object expelled or CPR started if unresponsive',
      ],
    },
    burns: {
      title: 'Burns',
      shortDesc: 'Cool burns safely with running water and protect the skin without harmful home remedies.',
      immediateSafety:
        'Stop the burning process safely before touching the person. Do not approach live electrical hazards until power is safely shut off. Call emergency services immediately for facial, airway, large, deep, chemical, or electrical burns.',
      actionSteps: [
        '1. Move the person away from the heat source, extinguish flames safely, or isolate electrical power before approaching an electrical injury.',
        '2. Thermal burns: Cool only the burned area under cool or lukewarm running water for 20 minutes as soon as possible. Avoid chilling large areas of a young child or older adult to prevent hypothermia.',
        '3. Chemical burns: Rinse chemical skin or eye exposures continuously with clean running water until pain eases or clinicians advise, brushing off dry powders carefully first and keeping rinse runoff away from uninjured skin.',
        '4. Gently remove rings, watches, belts, or loose non-sticking clothing near the burn before swelling starts.',
        '5. After cooling, cover thermal burns loosely with clean cling film laid flat over the area (or a clean clear plastic bag on a hand, or a sterile non-fluffy dressing).',
        '6. Arrange urgent emergency evaluation for high-risk burns and note the cause, size, and affected body areas for responders.',
      ],
      dangerSigns: [
        'Burns involving the face, mouth, throat, airway, hands, feet, joints, or genitals.',
        'Smoke inhalation, breathing difficulty, hoarse voice, or singed nasal hairs.',
        'Chemical or electrical burns, white/charred painless deep skin, very large burns, or burns in infants or young children.',
      ],
      doNotDo: [
        'Do not apply ice, iced water, butter, oil, toothpaste, creams, or home ointments.',
        'Do not pull off clothing, melted fabric, or debris stuck to the burn.',
        'Do not pop blisters, wrap cling film tightly around a limb, or put cling film on the face.',
      ],
      stopAndHandover:
        'Keep the person warm around uninjured areas while finishing cooling or waiting for paramedics, and hand over cause (heat, chemical name, voltage), cooling duration, and body regions affected.',
      observationPrompts: [
        'Burn source isolated safely',
        'Cooled with running water (20 minutes target for thermal burns)',
        'Chemical or electrical cause flagged for urgent care',
        'Affected body areas and blisters checked without breaking',
      ],
    },
    'breathing-difficulty': {
      title: 'Difficulty breathing',
      shortDesc: 'Support upright posture, prescribed reliever inhaler use, and rapid emergency escalation.',
      immediateSafety:
        'Sudden or severe shortness of breath is a medical emergency. Call your local emergency number immediately if the person is gasping, cannot finish sentences, has pale/grey/blue lips, has chest pain, feels confused, or has no prescribed reliever inhaler.',
      actionSteps: [
        '1. Assess speech and distress immediately; if severe warning signs are present or breathing worsens rapidly, call local emergency services right away.',
        '2. Help the person stop activity and sit upright or lean slightly forward comfortably to make breathing easier.',
        '3. Keep the environment calm, reassure the person, and loosen any tight neck clothing without crowding them.',
        '4. If the person has their own prescribed reliever inhaler (such as for asthma or COPD), help them retrieve and use it strictly following their personal action plan or prescribed instructions, using a spacer if available.',
        '5. Stay with them continuously while awaiting medical help or monitoring recovery; call emergency services immediately if there is no improvement or symptoms worsen at any point.',
      ],
      dangerSigns: [
        'Gasping, struggling for each breath, or inability to speak in full sentences.',
        'Lips, tongue, skin, palms, or nail beds turning pale, grey, or bluish.',
        'Chest pain, throat or tongue swelling, coughing up blood, exhaustion, or confusion and drowsiness.',
      ],
      doNotDo: [
        'Do not force someone with severe breathing distress to lie flat on their back.',
        'Do not delay calling emergency services to see if breathlessness passes.',
        'Do not allow the person to drive themselves to hospital, and do not share someone else’s prescription inhaler.',
      ],
      stopAndHandover:
        'If the person becomes unresponsive and stops breathing normally, lay them flat and start CPR immediately. Otherwise monitor closely until responders arrive and keep regular inhalers or action plans ready to show them.',
      observationPrompts: [
        'Able or unable to speak full sentences checked',
        'Kept in upright seated position',
        'Own prescribed reliever inhaler used per plan (if available)',
        'Onset time and worsening signs logged',
      ],
    },
    'chest-pain': {
      title: 'Chest pain or pressure',
      shortDesc: 'Treat suspected cardiac chest pain urgently without delaying emergency contact.',
      immediateSafety:
        'Any unexplained chest pain, pressure, tightness, or squeezing must be treated as a possible cardiac emergency. Call your local emergency number immediately without waiting to see whether symptoms go away.',
      actionSteps: [
        '1. Call local emergency services immediately, state the symptoms clearly, and place your phone on speaker.',
        '2. Stop all physical movement right away. Help the person rest calmly in a comfortable supported position, such as sitting with head and shoulders supported and knees bent.',
        '3. If the person carries their own prescribed angina medication (spray or tablets), help them take it according to their medical instructions.',
        '4. While speaking with the emergency call handler, mention whether an alert adult has uncoated aspirin nearby; only assist an adult to chew aspirin if dispatcher or medical guidance confirms it and there is no aspirin allergy, age under 16, bleeding disorder, or medical contraindication.',
        '5. Monitor responsiveness, breathing, and pain continuously while waiting for the ambulance, and be ready to begin CPR if the person collapses.',
      ],
      dangerSigns: [
        'Crushing, squeezing, heavy pressure, or tight pain in the center of the chest.',
        'Pain spreading to the jaw, neck, back, shoulders, stomach, or one or both arms.',
        'Shortness of breath, cold sweats, nausea or vomiting, lightheadedness, or pale, grey, or ashen skin.',
      ],
      doNotDo: [
        'Do not diagnose chest pain as harmless indigestion or delay calling emergency services.',
        'Do not allow the person to walk around, climb stairs, or drive themselves to hospital.',
        'Do not give aspirin to anyone under 16, anyone with an aspirin allergy or bleeding contraindication, or when uncertain.',
      ],
      stopAndHandover:
        'If the person becomes unresponsive and stops breathing normally, lay them flat immediately and start CPR/AED while dispatchers stay on the line. Report exact onset time and any medications taken to responders.',
      observationPrompts: [
        'Person resting calmly with no exertion',
        'Local emergency services called immediately',
        'Radiating pain, sweating, or breathlessness noted',
        'Exact onset time and angina/aspirin details logged',
      ],
    },
    'allergic-reaction': {
      title: 'Allergic reaction',
      shortDesc: 'Distinguish mild skin reactions from life-threatening anaphylaxis and escalate immediately.',
      immediateSafety:
        'Anaphylaxis is a medical emergency. Breathing trouble, throat or tongue swelling, hoarse voice, wheezing, dizziness, or collapse requires immediate use of a prescribed adrenaline (epinephrine) auto-injector if available AND an immediate call to local emergency services.',
      actionSteps: [
        '1. Check immediately for airway, breathing, or circulation danger signs (tongue/throat swelling, noisy breathing, wheezing, hoarseness, dizziness, or pale clammy collapse) to distinguish anaphylaxis from mild localized hives or itching.',
        '2. If suspected anaphylaxis and a prescribed adrenaline (epinephrine) auto-injector is available, help the person administer it right away into the outer mid-thigh strictly according to the device instructions.',
        '3. Call local emergency services immediately and state suspected anaphylaxis, even if an auto-injector has already been used.',
        '4. Position carefully: keep the person still. Sit upright if breathing is difficult without faintness; lay them flat and raise the legs if faint, dizzy, or shocked (or place on the left side if pregnant).',
        '5. Remove or distance the suspected trigger if safe, monitor breathing continuously, and follow device/dispatcher guidance on whether a second prescribed auto-injector is needed after 5 to 15 minutes if symptoms fail to improve or return before EMS arrives.',
        '6. Mild localized reaction only (no breathing, throat, voice, or dizziness signs): avoid the trigger and monitor closely for any escalating warning signs.',
      ],
      dangerSigns: [
        'Swelling of lips, tongue, face, or throat, or difficulty swallowing and hoarse voice.',
        'Shortness of breath, persistent cough, wheezing, or chest tightness.',
        'Severe dizziness, confusion, sudden drop in alertness, or collapse.',
      ],
      doNotDo: [
        'Do not make someone with suspected anaphylaxis stand up or walk suddenly.',
        'Do not wait for mild allergy tablets or antihistamines to work if breathing, throat, or dizziness signs appear.',
        'Do not hesitate to call emergency services even if symptoms seem to improve after using an auto-injector.',
      ],
      stopAndHandover:
        'Keep the person resting safely until paramedics take over, record the exact time and dose of any prescribed auto-injector used, and start CPR immediately if they become unresponsive without normal breathing.',
      observationPrompts: [
        'Checked for throat swelling or breathing change',
        'Prescribed auto-injector status and time noted',
        'Safe lying or upright positioning maintained',
        'Suspected allergen and onset time recorded',
      ],
    },
    fainting: {
      title: 'Fainting or dizziness',
      shortDesc: 'Position safely to restore blood flow, check for fall injuries, and spot cardiac or neurological red flags.',
      immediateSafety:
        'Protect the person from falling injuries. Once on the ground, check responsiveness and normal breathing immediately. Call local emergency services right away if they are not breathing, do not wake within 1 minute, had chest pain/palpitations, fainted while exercising or lying down, or injured their head.',
      actionSteps: [
        '1. Check the area for hazards and test responsiveness and normal breathing immediately if someone has collapsed.',
        '2. If breathing normally (or if someone feels faint before collapsing): help them lie flat on their back and raise and support their legs, or lay them on their left side if pregnant.',
        '3. If lying down is not possible when feeling faint: sit safely with head lowered toward knees, or cross legs and tense calf/thigh muscles to support circulation.',
        '4. Loosen tight collar or waist clothing, ensure fresh air, and inspect gently for any fall or head injury.',
        '5. Simple faints usually clear within 20 seconds to 1 minute; keep them lying quietly until steady, then help them sit up slowly and offer water only when fully alert.',
        '6. Call local emergency services immediately if recovery is incomplete, symptoms repeat, or any urgent warning sign appears; advise prompt medical checkup even after an uncomplicated faint.',
      ],
      dangerSigns: [
        'Does not regain full alertness within 1 minute, or stops breathing normally.',
        'Chest pain, pounding/fluttering/irregular heartbeat, or shortness of breath.',
        'Fainting during physical exertion or while already lying down, seizure shaking, speech/movement trouble, or head injury.',
      ],
      doNotDo: [
        'Do not pull someone upright into a chair right after they faint.',
        'Do not splash water on the face, shake an injured casualty, or give food/water while drowsy.',
        'Do not let a person who fainted drive themselves or leave unattended before full recovery.',
      ],
      stopAndHandover:
        'Hand over to emergency clinicians if any red flag is present or recovery is delayed, reporting how long unconsciousness lasted, activity prior to collapse, and any fall impact. Start CPR immediately if breathing stops.',
      observationPrompts: [
        'Responsiveness and normal breathing confirmed',
        'Laid flat with legs elevated (or left side if pregnant)',
        'Fall or head injury checked',
        'Duration and pre-faint symptoms logged',
      ],
    },
  },
  companion: {
    sessionTitlePrefix: 'Guided emergency companion',
    emsCallStripHeading: 'Emergency call access',
    emsUrgentBanner: 'Call your local emergency number immediately on speakerphone.',
    emsStandardBanner:
      'Contact your local emergency number directly if symptoms worsen or any danger sign appears.',
    emsPrepareBanner:
      'Keep your phone ready to call local emergency services if signs do not improve promptly.',
    emsDialNumberBtn: 'Call {number}',
    emsLocalNumberReminder:
      'Dial your local emergency number directly, or save a personal number reference in Profile.',
    emsSetNumberBtn: 'Profile emergency reference',
    progressStepLabel: 'Active step #{step}',
    progressAnsweredCount: '{count} recorded answers',
    progressReassessmentCount: 'Reassessment check #{count}',
    progressTerminalNote: 'Current guidance path complete. Review summary or update responders.',
    emsStatusLabels: {
      'urgent-call-now': 'Urgent emergency call recommended',
      'prompt-call': 'Contact emergency services promptly',
      none: 'Monitor and reassess closely',
    },
    nodeKindLabels: {
      'safety-check': 'Safety check',
      decision: 'Assessment question',
      action: 'Care action',
      reassessment: 'Situation check',
      escalation: 'Urgent escalation',
      'handover-ready': 'Ready for handover',
    },
    instructionHeading: 'What to do right now',
    rationaleHeading: 'Why this step matters',
    questionHeading: 'Choose what applies right now',
    timerLabelPrefix: 'Timing check window',
    uncertaintyOptionTag: 'Uncertain or cannot confirm',
    actionHintConfirm:
      'Select an option below after performing the instruction, if unable, or if the situation changed.',
    backStepBtn: 'Previous step',
    restartTopicBtn: 'Restart topic',
    openHandoffNowBtn: 'Open handoff report',
    redirectNoticeTitle: 'Switched to {target}',
    redirectNoticeBody:
      'Based on your previous answer in {from}, guidance moved to {target} for immediate priority care.',
    contradictionNoticeTitle: 'Safety reconfirmation active',
    contradictionNoticeBody:
      'Urgent safety conditions remain active. Reconfirm the person’s current status below carefully.',
    blockedCardTitle: 'Safe boundary reached: branch awaiting clinical review',
    blockedLimitationHeading: 'Guidance limitation notice',
    blockedSourcesHeading: 'Verified fallback sources',
    blockedContinueHint:
      'Your earlier session progress remains intact. Choose another applicable observation, go back, or open the handoff report.',
    blockedAcknowledgeBtn: 'Return to options',
    terminalHandoffHeading: 'Ready to share with emergency responders',
    terminalHandoffBody:
      'Open the emergency handoff report anytime to copy details, read aloud on speaker, or include location notes.',
    aiHelperToggleShow: 'Describe situation in your own words (optional AI assist)',
    aiHelperToggleHide: 'Hide description helper',
    aiHelperTitle: 'Optional answer suggestion',
    aiHelperDesc:
      'Briefly describe what you see for this specific step. AI only suggests one choice below and never advances automatically without your confirmation tap. Obvious identifiers are stripped on a best-effort basis, so avoid names, addresses, or phone numbers.',
    aiHelperPlaceholder:
      'Example: They are gasping rarely and not responding when I tap their shoulders',
    aiHelperSubmitBtn: 'Suggest matching choice',
    aiHelperAnalyzingBtn: 'Checking choices...',
    aiHelperSuggestionTitle: 'Suggested choice (awaiting your confirmation)',
    aiHelperSuggestionWarning:
      'Confirm only if this matches what you actually see. Nothing advances until you tap Confirm below or select an option yourself.',
    aiHelperConfirmBtn: 'Confirm this choice and continue',
    aiHelperDismissBtn: 'Dismiss suggestion',
    aiHelperSourceOnDevice: 'On-device AI suggestion',
    aiHelperSourceCloud: 'Cloud AI suggestion',
    aiHelperConfidence: {
      high: 'High confidence',
      medium: 'Medium confidence',
      low: 'Low confidence',
    },
    aiHelperOfflineNote:
      'AI assistance is offline or unavailable right now. Select a choice directly above; all protocol steps work offline.',
    aiHelperNoMatchNote:
      'AI could not map your description reliably to one single choice. Select an option directly above, including the uncertainty option if unsure.',
    aiHelperEmptyNote: 'Enter a brief description first, or select an option directly above.',
    aiHelperErrorNote:
      'AI assistance could not respond right now. Continue safely by choosing an option directly above.',
    aiHelperTimeoutNote:
      'AI check timed out. All local choices above, emergency calling, and handoff remain ready immediately.',
    aiCancelRequestBtn: 'Cancel AI check',
    aiExplainStepBtn: 'Explain this step in simple words',
    aiExplainLoadingBtn: 'Preparing simple explanation...',
    aiExplainTitle: 'Plain-language explanation (current approved step only)',
    aiExplainAskingLabel: 'What this question checks',
    aiExplainDismissBtn: 'Hide explanation',
    aiClarificationTitle: 'Clarification needed before choosing',
    aiClarificationHint:
      'Your note could match more than one check. Clarify this detail above, or choose one of the options directly.',
    aiCloudConsentLabel:
      'Allow sending scrubbed text to Cloud AI (Firebase AI Logic / Gemini) when on-device AI is unavailable. Identifier removal is best-effort only; avoid names, phone numbers, or addresses.',
    aiCloudConsentRequiredNote:
      'Confirm cloud AI consent above before sending text online when on-device AI is unavailable.',
    handoffAiSummaryBtn: 'Draft concise summary with AI',
    handoffAiSummaryLoadingBtn: 'Drafting summary...',
    handoffAiSummaryPrivacyNote:
      'Only your best-effort scrubbed incident notes and confirmed guided checks are sent. Filtering cannot guarantee anonymity. GPS coordinates, manual addresses, phone numbers, and profile notes are never sent.',
    handoffAiSummaryCardTitle: 'AI-drafted summary suggestion (requires your review)',
    handoffAiSummaryFactsLabel: 'Key points extracted',
    handoffAiSummaryApplyBtn: 'Apply to editable summary',
    handoffAiSummaryDismissBtn: 'Dismiss suggestion',
    handoffAiSummaryUnavailableNote:
      'AI summary is unavailable right now. Your structured facts and editable summary remain ready to copy or read aloud.',
    timelineHeading: 'Session progress log (memory only)',
    timelineEmpty: 'No steps confirmed in this session yet.',
    timelineManualBadge: 'Selected by you',
    timelineAiConfirmedBadge: 'AI suggestion confirmed by you',
    timelineBlockedBadge: 'Clinical review safety stop',
    referenceDrawerTitle: 'Full reference steps, danger signs, and official sources',
    referenceDrawerSubtitle:
      'Open anytime to review the complete reference overview, precautions, and official source attributions.',
    handoffCompanionHeading: 'Guided emergency checks (current session)',
    handoffCompanionStepsPrefix: 'Active topic: {topic}',
    handoffCompanionUrgentFlag: 'Urgent emergency call flagged during guided session',
    handoffCompanionRedirectNote: 'Priority switch: {from} -> {to}',
    handoffCompanionBlockedNote: 'Clinical review safety boundary encountered: {node}',
    handoffCompanionTimelineLabel: 'Guided check path',
  },
  footer: {
    copyright: 'RESQ AI emergency companion. Source-attributed public guidance; does not replace professional medical care.',
    buildNote: 'Hybrid AI via Firebase AI Logic (PREFER_ON_DEVICE). Offline app shell and local draft storage enabled.',
  },
};
