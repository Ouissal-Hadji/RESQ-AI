import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header.tsx';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import { useI18n } from './i18n/useI18n.ts';
import {
  clearSavedIncidentDraft,
  hasDraftContent,
  isDraftPersistenceEnabled,
  isDraftStorageAvailable,
  loadSavedIncidentDraft,
  saveIncidentDraft,
  setDraftPersistenceEnabled,
} from './lib/draftStorage.ts';
import {
  getOfflineReadinessDetails,
  refreshOfflineReadiness,
  requestOfflineStoragePersistence,
  subscribeOfflineReadinessDetails,
} from './lib/offlineCache.ts';
import type { OfflineReadinessDetails, StoragePersistenceStatus } from './lib/offlineCache.ts';
import {
  applyLocationOutcome,
  clearDeviceCoordinates,
  observeGeolocationPermissionState,
  requestDeviceGeolocation,
  type GeolocationPermissionSnapshot,
} from './lib/geolocation.ts';
import { EmergencyTypeScreen } from './screens/EmergencyTypeScreen.tsx';
import { GuidedInstructionsScreen } from './screens/GuidedInstructionsScreen.tsx';
import { HandoffScreen } from './screens/HandoffScreen.tsx';
import {
  startProtocolCompanionSession,
  type ProtocolCompanionSessionState,
} from './lib/protocolCompanionSession.ts';
import { HelpSomeoneScreen } from './screens/HelpSomeoneScreen.tsx';
import { HomeScreen } from './screens/HomeScreen.tsx';
import { LibraryScreen } from './screens/LibraryScreen.tsx';
import { MySymptomsScreen } from './screens/MySymptomsScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import {
  checkOnDeviceAiAvailability,
  dismissOnDeviceAiOnboarding,
  getAiReadinessSummary,
  getHybridAiCapabilities,
  getOnDeviceAiPreferenceMetadata,
  getOnDeviceAiState,
  prepareOnDeviceAiModel,
  subscribeOnDeviceAiState,
} from './services/hybridAi.ts';
import type { ActualInferenceSource, OnDeviceAiStateSnapshot } from './services/hybridAi.ts';
import type {
  IncidentDraft,
  LocationState,
  ScreenId,
  SessionAiAssist,
  TopicId,
  UserProfile,
} from './types/app.ts';

const VALID_SCREENS = new Set<ScreenId>([
  'home',
  'emergency-type',
  'my-symptoms',
  'help-someone',
  'guided-instructions',
  'library',
  'handoff',
  'settings',
]);

function isScreenId(value: unknown): value is ScreenId {
  return typeof value === 'string' && VALID_SCREENS.has(value as ScreenId);
}

interface NavHistoryState {
  resqScreen?: unknown;
  resqDepth?: unknown;
}

const INITIAL_DRAFT: IncidentDraft = {
  subject: 'unknown',
  topicId: null,
  whatHappened: '',
  observedSigns: [],
  responsiveness: 'unknown',
  normalBreathing: 'unknown',
  incidentTime: '',
  notes: '',
  customSummary: null,
};

const INITIAL_LOCATION: LocationState = {
  status: 'not-requested',
  latitude: null,
  longitude: null,
  accuracyMeters: null,
  manualLocation: '',
  shareInHandoff: false,
};

const INITIAL_PROFILE: UserProfile = {
  displayName: '',
  localEmergencyNumber: '',
  medicalNotes: '',
  includeMedicalNotesInHandoff: false,
};

function ResqShell() {
  const { t } = useI18n();
  const [history, setHistory] = useState<ScreenId[]>(['home']);
  const [draft, setDraft] = useState<IncidentDraft>(() =>
    loadSavedIncidentDraft(INITIAL_DRAFT).draft,
  );
  const [location, setLocation] = useState<LocationState>(INITIAL_LOCATION);
  const [locationPermission, setLocationPermission] =
    useState<GeolocationPermissionSnapshot>('unsupported');
  const locationRequestSeqRef = useRef(0);
  const locationInFlightRef = useRef(false);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [offlineReadiness, setOfflineReadiness] = useState<OfflineReadinessDetails>(() =>
    getOfflineReadinessDetails(),
  );
  const [draftStorageAvailable] = useState<boolean>(() => isDraftStorageAvailable());
  const [draftPersistenceEnabled, setDraftPersistenceEnabledState] = useState<boolean>(() =>
    isDraftPersistenceEnabled(),
  );
  const [lastAiSource, setLastAiSource] = useState<ActualInferenceSource | null>(null);
  const [sessionAiAssist, setSessionAiAssist] = useState<SessionAiAssist | null>(null);
  const [companionSession, setCompanionSession] = useState<ProtocolCompanionSessionState | null>(
    null,
  );
  const [onDeviceAiState, setOnDeviceAiState] = useState<OnDeviceAiStateSnapshot>(() =>
    getOnDeviceAiState(),
  );
  const [cloudAiConsent, setCloudAiConsent] = useState<boolean>(false);
  const [aiOnboardingDismissed, setAiOnboardingDismissed] = useState<boolean>(
    () => getOnDeviceAiPreferenceMetadata().onboardingDismissed,
  );
  const [scrollToAiSection, setScrollToAiSection] = useState<boolean>(false);

  const aiCapabilities = getHybridAiCapabilities();
  const aiReadinessSummary = getAiReadinessSummary(onDeviceAiState, isOnline);
  const activeScreen = history[history.length - 1] ?? 'home';

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    return subscribeOfflineReadinessDetails(setOfflineReadiness);
  }, []);

  useEffect(() => {
    // Passive read-only permission observation; coordinates are requested only after explicit user action.
    return observeGeolocationPermissionState(setLocationPermission);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeOnDeviceAiState(setOnDeviceAiState);
    // Read-only availability check on startup; never triggers model downloads automatically.
    void checkOnDeviceAiAvailability();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (draftPersistenceEnabled) {
      saveIncidentDraft(draft);
    }
  }, [draft, draftPersistenceEnabled]);

  useEffect(() => {
    try {
      const currentState = window.history.state as NavHistoryState | null;
      if (!currentState || !isScreenId(currentState.resqScreen)) {
        window.history.replaceState({ resqDepth: 0, resqScreen: 'home' }, '');
      }
    } catch {
      // Ignore restricted history environments safely.
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as NavHistoryState | null;
      if (!state || !isScreenId(state.resqScreen)) {
        setHistory(['home']);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      const targetScreen = state.resqScreen;
      const targetDepth =
        typeof state.resqDepth === 'number' && Number.isInteger(state.resqDepth) && state.resqDepth >= 0
          ? state.resqDepth
          : 0;

      setHistory((prev) => {
        if (targetDepth === 0 || targetScreen === 'home') {
          return ['home'];
        }
        if (targetDepth < prev.length - 1) {
          const next = prev.slice(0, targetDepth + 1);
          next[next.length - 1] = targetScreen;
          return next;
        }
        if (prev[prev.length - 1] === targetScreen) {
          return prev;
        }
        return [...prev, targetScreen];
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleToggleDraftPersistence = (enabled: boolean) => {
    setDraftPersistenceEnabled(enabled);
    setDraftPersistenceEnabledState(enabled);
    if (enabled) {
      saveIncidentDraft(draft);
    }
  };

  const handleResetDraft = () => {
    clearSavedIncidentDraft();
    setDraft(INITIAL_DRAFT);
    setSessionAiAssist(null);
    setCompanionSession(null);
    setCloudAiConsent(false);
  };

  const handleRefreshOnDeviceAi = useCallback(() => {
    void checkOnDeviceAiAvailability();
  }, []);

  const handlePrepareOnDeviceAi = useCallback(() => {
    void prepareOnDeviceAiModel();
  }, []);

  const handleDismissAiOnboarding = useCallback(() => {
    dismissOnDeviceAiOnboarding();
    setAiOnboardingDismissed(true);
  }, []);

  const handleAiSectionScrolled = useCallback(() => {
    setScrollToAiSection(false);
  }, []);

  const handleRefreshOfflineReadiness = useCallback((): Promise<OfflineReadinessDetails> => {
    return refreshOfflineReadiness();
  }, []);

  const handleRequestPersistentStorage = useCallback((): Promise<StoragePersistenceStatus> => {
    return requestOfflineStoragePersistence();
  }, []);

  const handleOpenAiSetup = () => {
    setScrollToAiSection(true);
    navigate('settings');
  };

  const navigate = (screen: ScreenId) => {
    setHistory((prev) => {
      const current = prev[prev.length - 1] ?? 'home';
      if (screen === 'home') {
        if (current === 'home' && prev.length === 1) {
          return prev;
        }
        try {
          window.history.pushState({ resqDepth: 0, resqScreen: 'home' }, '');
        } catch {
          // Fallback to in-memory navigation only.
        }
        return ['home'];
      }
      if (current === screen) {
        return prev;
      }
      const next = [...prev, screen];
      try {
        window.history.pushState({ resqDepth: next.length - 1, resqScreen: screen }, '');
      } catch {
        // Fallback to in-memory navigation only.
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goBack = () => {
    try {
      const state = window.history.state as NavHistoryState | null;
      if (history.length > 1 && state && typeof state.resqDepth === 'number' && state.resqDepth > 0) {
        window.history.back();
        return;
      }
    } catch {
      // Fall through to local in-memory pop.
    }

    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openTopicGuidance = (topicId: TopicId) => {
    setCompanionSession(startProtocolCompanionSession(topicId, draft));
    setDraft((prev) => ({
      ...prev,
      topicId,
    }));
    navigate('guided-instructions');
  };

  const requestLocation = useCallback(() => {
    if (locationInFlightRef.current) {
      return;
    }

    locationInFlightRef.current = true;
    const seq = ++locationRequestSeqRef.current;
    setLocation((prev) => ({ ...prev, status: 'requesting' }));

    void requestDeviceGeolocation().then((outcome) => {
      if (seq !== locationRequestSeqRef.current) {
        return;
      }
      locationInFlightRef.current = false;
      setLocation((prev) => applyLocationOutcome(prev, outcome));
      if (outcome.status === 'granted') {
        setLocationPermission('granted');
      } else if (outcome.status === 'denied') {
        setLocationPermission('denied');
      }
    });
  }, []);

  const clearLocation = useCallback(() => {
    locationRequestSeqRef.current += 1;
    locationInFlightRef.current = false;
    setLocation((prev) => clearDeviceCoordinates(prev));
  }, []);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {t.common.skipToContent}
      </a>

      <Header activeScreen={activeScreen} location={location} onNavigate={navigate} />

      <main id="main-content" className="app-main">
        {activeScreen === 'home' && (
          <HomeScreen
            isOnline={isOnline}
            offlineReadiness={offlineReadiness}
            draftStorageAvailable={draftStorageAvailable}
            draftPersistenceEnabled={draftPersistenceEnabled}
            aiConfigured={aiCapabilities.firebaseReady}
            lastAiSource={lastAiSource}
            onDeviceAiState={onDeviceAiState}
            aiReadinessSummary={aiReadinessSummary}
            aiOnboardingDismissed={aiOnboardingDismissed}
            onDismissAiOnboarding={handleDismissAiOnboarding}
            onOpenAiSetup={handleOpenAiSetup}
            onNavigate={navigate}
            onOpenTopic={openTopicGuidance}
            onStartSelfFlow={() => {
              setDraft((prev) => ({
                ...prev,
                subject: 'self',
                responsiveness: 'responsive',
              }));
              navigate('my-symptoms');
            }}
            onStartSomeoneFlow={() => {
              setDraft((prev) => ({
                ...prev,
                subject: 'someone',
              }));
              navigate('help-someone');
            }}
          />
        )}

        {activeScreen === 'emergency-type' && (
          <EmergencyTypeScreen
            draft={draft}
            localEmergencyNumber={profile.localEmergencyNumber}
            isOnline={isOnline}
            aiReadinessSummary={aiReadinessSummary}
            cloudAiConsent={cloudAiConsent}
            onSetCloudAiConsent={setCloudAiConsent}
            onRefreshOnDeviceAi={handleRefreshOnDeviceAi}
            onOpenAiSetup={handleOpenAiSetup}
            onBack={goBack}
            onNavigate={navigate}
            onUpdateDraft={setDraft}
            onSelectTopicForGuidance={openTopicGuidance}
            onAiInferenceSource={setLastAiSource}
            onSetSessionAiAssist={setSessionAiAssist}
          />
        )}

        {activeScreen === 'my-symptoms' && (
          <MySymptomsScreen
            draft={draft}
            localEmergencyNumber={profile.localEmergencyNumber}
            onBack={goBack}
            onNavigate={navigate}
            onUpdateDraft={setDraft}
            onOpenGuidance={openTopicGuidance}
          />
        )}

        {activeScreen === 'help-someone' && (
          <HelpSomeoneScreen
            draft={draft}
            localEmergencyNumber={profile.localEmergencyNumber}
            onBack={goBack}
            onNavigate={navigate}
            onUpdateDraft={setDraft}
            onOpenGuidance={openTopicGuidance}
          />
        )}

        {activeScreen === 'guided-instructions' && (
          <GuidedInstructionsScreen
            key={draft.topicId ?? 'none'}
            topicId={draft.topicId}
            draft={draft}
            profile={profile}
            isOnline={isOnline}
            aiReadinessSummary={aiReadinessSummary}
            cloudAiConsent={cloudAiConsent}
            onSetCloudAiConsent={setCloudAiConsent}
            companionSession={companionSession}
            onUpdateCompanionSession={setCompanionSession}
            onBack={goBack}
            onNavigate={navigate}
            onUpdateDraft={setDraft}
          />
        )}

        {activeScreen === 'library' && (
          <LibraryScreen
            onBack={goBack}
            onNavigate={navigate}
            onOpenTopic={openTopicGuidance}
          />
        )}

        {activeScreen === 'handoff' && (
          <HandoffScreen
            draft={draft}
            sessionAiAssist={sessionAiAssist}
            companionSession={companionSession}
            isOnline={isOnline}
            aiReadinessSummary={aiReadinessSummary}
            cloudAiConsent={cloudAiConsent}
            onSetCloudAiConsent={setCloudAiConsent}
            hasSavedDraft={
              hasDraftContent(draft) || sessionAiAssist !== null || companionSession !== null
            }
            location={location}
            locationPermission={locationPermission}
            profile={profile}
            onBack={goBack}
            onNavigate={navigate}
            onUpdateDraft={setDraft}
            onUpdateLocation={setLocation}
            onRequestLocation={requestLocation}
            onClearLocation={clearLocation}
            onResetDraft={handleResetDraft}
          />
        )}

        {activeScreen === 'settings' && (
          <SettingsScreen
            isOnline={isOnline}
            offlineReadiness={offlineReadiness}
            draftStorageAvailable={draftStorageAvailable}
            draftPersistenceEnabled={draftPersistenceEnabled}
            aiConfigured={aiCapabilities.firebaseReady}
            lastAiSource={lastAiSource}
            onDeviceAiState={onDeviceAiState}
            aiReadinessSummary={aiReadinessSummary}
            scrollToAiSection={scrollToAiSection}
            onAiSectionScrolled={handleAiSectionScrolled}
            onRefreshOnDeviceAi={handleRefreshOnDeviceAi}
            onPrepareOnDeviceAi={handlePrepareOnDeviceAi}
            onRefreshOfflineReadiness={handleRefreshOfflineReadiness}
            onRequestPersistentStorage={handleRequestPersistentStorage}
            location={location}
            locationPermission={locationPermission}
            profile={profile}
            onBack={goBack}
            onNavigate={navigate}
            onUpdateProfile={setProfile}
            onRequestLocation={requestLocation}
            onClearLocation={clearLocation}
            onToggleDraftPersistence={handleToggleDraftPersistence}
            onResetDraft={handleResetDraft}
          />
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>{t.footer.copyright}</span>
          <span>{t.footer.buildNote}</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ResqShell />
    </I18nProvider>
  );
}
