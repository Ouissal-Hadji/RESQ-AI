import { useEffect, useRef, useState } from 'react';
import {
  AiStatusIndicator,
  CloudCapabilityIndicator,
  LocalGuidanceIndicator,
  PlatformCapabilityIndicator,
} from '../components/AiStatusIndicator.tsx';
import { GpsStatusNote } from '../components/GpsStatusNote.tsx';
import { IconCheck, IconMapPin } from '../components/Icons.tsx';
import { ScreenHeader } from '../components/ScreenHeader.tsx';
import { useI18n } from '../i18n/useI18n.ts';
import type { GeolocationPermissionSnapshot } from '../lib/geolocation.ts';
import type {
  OfflineReadinessDetails,
  OfflineReadinessStatus,
  StoragePersistenceStatus,
} from '../lib/offlineCache.ts';
import type {
  ActualInferenceSource,
  AiReadinessSummary,
  OnDeviceAiStateSnapshot,
} from '../services/hybridAi.ts';
import type { Locale, LocationState, ScreenId, UserProfile } from '../types/app.ts';

interface SettingsScreenProps {
  isOnline: boolean;
  offlineReadiness: OfflineReadinessDetails;
  draftStorageAvailable: boolean;
  draftPersistenceEnabled: boolean;
  aiConfigured: boolean;
  lastAiSource: ActualInferenceSource | null;
  onDeviceAiState: OnDeviceAiStateSnapshot;
  aiReadinessSummary: AiReadinessSummary;
  scrollToAiSection: boolean;
  onAiSectionScrolled: () => void;
  onRefreshOnDeviceAi: () => void;
  onPrepareOnDeviceAi: () => void;
  onRefreshOfflineReadiness: () => Promise<OfflineReadinessDetails>;
  onRequestPersistentStorage: () => Promise<StoragePersistenceStatus>;
  location: LocationState;
  locationPermission: GeolocationPermissionSnapshot;
  profile: UserProfile;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onRequestLocation: () => void;
  onClearLocation: () => void;
  onToggleDraftPersistence: (enabled: boolean) => void;
  onResetDraft: () => void;
}

const LANGUAGES: readonly { code: Locale; label: string }[] = [
  { code: 'en', label: 'English (EN)' },
  { code: 'fr', label: 'Français (FR)' },
  { code: 'ar', label: 'العربية (AR)' },
];

function formatRatio(template: string, cached: number, total: number): string {
  return template.replace('{cached}', String(cached)).replace('{total}', String(total));
}

function formatCheckTime(timestamp: number, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toISOString().slice(11, 19);
  }
}

export function SettingsScreen({
  isOnline,
  offlineReadiness,
  draftStorageAvailable,
  draftPersistenceEnabled,
  aiConfigured,
  lastAiSource,
  onDeviceAiState,
  aiReadinessSummary,
  scrollToAiSection,
  onAiSectionScrolled,
  onRefreshOnDeviceAi,
  onPrepareOnDeviceAi,
  onRefreshOfflineReadiness,
  onRequestPersistentStorage,
  location,
  locationPermission,
  profile,
  onBack,
  onNavigate,
  onUpdateProfile,
  onRequestLocation,
  onClearLocation,
  onToggleDraftPersistence,
  onResetDraft,
}: SettingsScreenProps) {
  const { locale, setLocale, t } = useI18n();
  const [draftResetDone, setDraftResetDone] = useState(false);
  const [isVerifyingCache, setIsVerifyingCache] = useState(false);
  const [cacheCheckFeedback, setCacheCheckFeedback] = useState<{
    status: OfflineReadinessStatus | 'error';
    verifiedAt: number;
    cachedIllustrations: number;
    expectedIllustrations: number;
  } | null>(null);
  const [isRequestingPersistence, setIsRequestingPersistence] = useState(false);
  const [persistenceFeedback, setPersistenceFeedback] =
    useState<StoragePersistenceStatus | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const aiSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    onRefreshOnDeviceAi();
    void onRefreshOfflineReadiness();
  }, [onRefreshOnDeviceAi, onRefreshOfflineReadiness]);

  useEffect(() => {
    if (onDeviceAiState.lifecycleState !== 'downloading' || onDeviceAiState.isPreparing) {
      return;
    }
    const timer = window.setInterval(() => {
      onRefreshOnDeviceAi();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [onDeviceAiState.lifecycleState, onDeviceAiState.isPreparing, onRefreshOnDeviceAi]);

  useEffect(() => {
    if (!scrollToAiSection || !aiSectionRef.current) {
      return;
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    aiSectionRef.current.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    onAiSectionScrolled();
  }, [scrollToAiSection, onAiSectionScrolled]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const offlineStatusText = t.offlineReadiness.statuses[offlineReadiness.status];
  const draftStorageText = !draftStorageAvailable
    ? t.home.readinessDraftStorageUnavailable
    : draftPersistenceEnabled
      ? t.home.readinessDraftStorageActive
      : t.home.readinessDraftStorageDisabled;

  const aiSourceSuffix =
    lastAiSource === 'ON_DEVICE'
      ? t.home.readinessAiSourceOnDevice
      : lastAiSource === 'IN_CLOUD' && isOnline
        ? t.home.readinessAiSourceCloud
        : undefined;

  const isPreparing =
    onDeviceAiState.isPreparing ||
    onDeviceAiState.lifecycleState === 'downloading' ||
    onDeviceAiState.lifecycleState === 'initializing';

  const isMobileNotIntegrated =
    aiReadinessSummary.platformCapabilityIndicator === 'native-not-integrated';

  const canStartPreparation =
    !isPreparing &&
    !isMobileNotIntegrated &&
    aiConfigured &&
    isOnline &&
    !aiReadinessSummary.isOnDeviceReady &&
    onDeviceAiState.lifecycleState !== 'unavailable';

  const prepareButtonLabel = isPreparing
    ? t.aiPrep.preparingBtn
    : onDeviceAiState.lifecycleState === 'failed' ||
        onDeviceAiState.lifecycleState === 'cancelled'
      ? t.aiPrep.retryBtn
      : t.aiPrep.prepareBtn;

  const progressPercent =
    onDeviceAiState.downloadProgress !== null
      ? Math.round(onDeviceAiState.downloadProgress * 100)
      : null;

  const handleReset = () => {
    onResetDraft();
    setDraftResetDone(true);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setDraftResetDone(false);
      resetTimerRef.current = null;
    }, 2500);
  };

  const handleVerifyCacheClick = async () => {
    if (isVerifyingCache) return;
    setIsVerifyingCache(true);
    try {
      const next = await onRefreshOfflineReadiness();
      setCacheCheckFeedback({
        status: next.status,
        verifiedAt: next.verifiedAt || Date.now(),
        cachedIllustrations: next.cachedIllustrationCount,
        expectedIllustrations: next.expectedIllustrationCount,
      });
    } catch {
      setCacheCheckFeedback({
        status: 'error',
        verifiedAt: Date.now(),
        cachedIllustrations: offlineReadiness.cachedIllustrationCount,
        expectedIllustrations: offlineReadiness.expectedIllustrationCount,
      });
    } finally {
      setIsVerifyingCache(false);
    }
  };

  const handleRequestPersistenceClick = async () => {
    if (isRequestingPersistence) return;
    setIsRequestingPersistence(true);
    try {
      const outcome = await onRequestPersistentStorage();
      setPersistenceFeedback(outcome);
    } catch {
      setPersistenceFeedback('error');
    } finally {
      setIsRequestingPersistence(false);
    }
  };

  const cacheFeedbackMessage = cacheCheckFeedback
    ? t.offlineReadiness.cacheCheckFeedback[cacheCheckFeedback.status]
        .replace('{time}', formatCheckTime(cacheCheckFeedback.verifiedAt, locale))
        .replace('{cached}', String(cacheCheckFeedback.cachedIllustrations))
        .replace('{total}', String(cacheCheckFeedback.expectedIllustrations))
    : null;

  const cacheFeedbackBoxClass = cacheCheckFeedback
    ? cacheCheckFeedback.status === 'ready'
      ? 'notice-box'
      : cacheCheckFeedback.status === 'unavailable' || cacheCheckFeedback.status === 'error'
        ? 'emergency-callout'
        : 'surface-card--subtle'
    : 'notice-box';

  const persistenceFeedbackBoxClass =
    persistenceFeedback === 'persisted'
      ? 'notice-box'
      : persistenceFeedback === 'error'
        ? 'emergency-callout'
        : 'surface-card--subtle';

  return (
    <div className="flow-container">
      <ScreenHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        onBack={onBack}
        onNavigate={onNavigate}
      />

      <section className="surface-card section-block" aria-labelledby="settings-lang-title">
        <div>
          <h2 id="settings-lang-title" className="card-title">
            {t.settings.languageSectionTitle}
          </h2>
          <p className="body-copy" style={{ marginBlockStart: '0.35rem' }}>
            {t.settings.languageSectionDesc}
          </p>
        </div>

        <div className="segmented-row" role="group" aria-label={t.settings.languageSectionTitle}>
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              className="segment-btn"
              aria-pressed={locale === item.code}
              onClick={() => setLocale(item.code)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="surface-card section-block" aria-labelledby="settings-profile-title">
        <div>
          <h2 id="settings-profile-title" className="card-title">
            {t.settings.profileSectionTitle}
          </h2>
          <p className="body-copy" style={{ marginBlockStart: '0.35rem' }}>
            {t.settings.profileSectionDesc}
          </p>
        </div>

        <div className="field-group">
          <label htmlFor="profile-name" className="field-label">
            {t.settings.displayNameLabel} ({t.common.optional})
          </label>
          <input
            id="profile-name"
            type="text"
            className="text-input"
            value={profile.displayName}
            placeholder={t.settings.displayNamePlaceholder}
            onChange={(e) =>
              onUpdateProfile((prev) => ({ ...prev, displayName: e.target.value }))
            }
          />
        </div>

        <div className="field-group">
          <label htmlFor="profile-ems-number" className="field-label">
            {t.settings.localNumberLabel} ({t.common.optional})
          </label>
          <p className="field-hint">{t.settings.localNumberHint}</p>
          <input
            id="profile-ems-number"
            type="tel"
            dir="ltr"
            className="text-input"
            value={profile.localEmergencyNumber}
            placeholder={t.settings.localNumberPlaceholder}
            onChange={(e) =>
              onUpdateProfile((prev) => ({
                ...prev,
                localEmergencyNumber: e.target.value,
              }))
            }
          />
        </div>

        <div className="field-group">
          <label htmlFor="profile-medical" className="field-label">
            {t.settings.medicalNotesLabel} ({t.common.optional})
          </label>
          <textarea
            id="profile-medical"
            className="text-area"
            style={{ minHeight: '96px' }}
            value={profile.medicalNotes}
            placeholder={t.settings.medicalNotesPlaceholder}
            onChange={(e) =>
              onUpdateProfile((prev) => ({ ...prev, medicalNotes: e.target.value }))
            }
          />
        </div>

        <label className="check-row">
          <input
            type="checkbox"
            checked={profile.includeMedicalNotesInHandoff}
            onChange={(e) =>
              onUpdateProfile((prev) => ({
                ...prev,
                includeMedicalNotesInHandoff: e.target.checked,
              }))
            }
          />
          <span>{t.settings.includeMedicalToggle}</span>
        </label>
      </section>

      <section className="surface-card section-block" aria-labelledby="settings-location-title">
        <div>
          <h2 id="settings-location-title" className="card-title">
            {t.settings.locationSectionTitle}
          </h2>
          <p className="body-copy" style={{ marginBlockStart: '0.35rem' }}>
            {t.settings.locationSectionDesc}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onRequestLocation}
            disabled={location.status === 'requesting'}
            aria-busy={location.status === 'requesting'}
          >
            <IconMapPin size={18} />
            <span>{t.handoff.detectGpsBtn}</span>
          </button>

          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClearLocation}
          >
            {t.settings.clearLocationBtn}
          </button>
        </div>

        <GpsStatusNote
          location={location}
          permissionSnapshot={locationPermission}
          showSharingDisabledHint
        />
      </section>

      <section
        id="settings-on-device-ai"
        ref={aiSectionRef}
        className="surface-card section-block"
        aria-labelledby="settings-ai-prep-title"
      >
        <div>
          <h2 id="settings-ai-prep-title" className="card-title">
            {t.aiPrep.title}
          </h2>
          <p className="body-copy" style={{ marginBlockStart: '0.35rem' }}>
            {t.aiPrep.subtitle}
          </p>
        </div>

        <div className="readiness-list">
          <div className="readiness-row">
            <span>{t.aiPrep.platformCapabilityLabel}</span>
            <PlatformCapabilityIndicator
              platformStatus={aiReadinessSummary.platformCapabilityIndicator}
            />
          </div>
          <div className="readiness-row">
            <span>{t.aiPrep.cloudStatusLabel}</span>
            <CloudCapabilityIndicator cloudStatus={aiReadinessSummary.cloudStatusIndicator} />
          </div>
          <div className="readiness-row">
            <span>{t.aiPrep.localGuidanceLabel}</span>
            <LocalGuidanceIndicator />
          </div>
          <div className="readiness-row">
            <span>{t.aiPrep.systemStatusLabel}</span>
            <AiStatusIndicator status={aiReadinessSummary.systemIndicator} />
          </div>
        </div>

        <ul className="ai-disclosure-list">
          {t.aiPrep.disclosures.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div role="status" aria-live="polite" className="section-block" style={{ gap: '0.75rem' }}>
          {onDeviceAiState.lifecycleState === 'downloading' && (
            <div className="progress-track">
              <div className="progress-meta">
                <span>
                  {progressPercent !== null
                    ? t.aiPrep.progressDownloadingWithPct.replace(
                        '{percent}',
                        String(progressPercent),
                      )
                    : t.aiPrep.progressDownloadingUnknown}
                </span>
                {progressPercent !== null && <span>{progressPercent}%</span>}
              </div>
              {progressPercent !== null ? (
                <>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ inlineSize: `${progressPercent}%` }}
                    />
                  </div>
                  <progress
                    className="sr-only"
                    value={onDeviceAiState.downloadProgress ?? 0}
                    max={1}
                  />
                </>
              ) : (
                <div className="progress-bar-bg progress-bar-bg--indeterminate" aria-hidden="true" />
              )}
            </div>
          )}

          {onDeviceAiState.lifecycleState === 'initializing' && (
            <div className="progress-track">
              <div className="progress-meta">
                <span>{t.aiPrep.progressInitializing}</span>
              </div>
              <div className="progress-bar-bg progress-bar-bg--indeterminate" aria-hidden="true" />
            </div>
          )}

          {aiReadinessSummary.isOnDeviceReady && (
            <div className="notice-box">
              <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                {t.aiPrep.readyDetail}
              </p>
            </div>
          )}

          {onDeviceAiState.lifecycleState === 'failed' && (
            <div className="emergency-callout">
              <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                {
                  t.aiPrep.errorMessages[
                    onDeviceAiState.errorCode === 'none'
                      ? 'initialization-failed'
                      : onDeviceAiState.errorCode
                  ]
                }
              </p>
            </div>
          )}

          {onDeviceAiState.lifecycleState === 'cancelled' && (
            <div className="notice-box">
              <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                {t.aiPrep.cancelledDetail}
              </p>
            </div>
          )}

          {isMobileNotIntegrated && (
            <div className="notice-box">
              <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                {t.aiPrep.mobileNotIntegratedDetail}
              </p>
            </div>
          )}

          {!isMobileNotIntegrated && onDeviceAiState.lifecycleState === 'unavailable' && (
            <div className="notice-box">
              <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                {t.aiPrep.unsupportedDetail}
              </p>
            </div>
          )}

          {(onDeviceAiState.lifecycleState === 'downloadable' ||
            onDeviceAiState.lifecycleState === 'not-checked') && (
            <p className="field-hint">
              {!isOnline
                ? t.aiPrep.errorMessages['offline-required']
                : aiConfigured
                  ? t.aiPrep.cloudFallbackNote
                  : t.aiPrep.errorMessages['firebase-unconfigured']}
            </p>
          )}
        </div>

        <div className="segmented-row">
          <button
            type="button"
            className="btn btn--primary"
            disabled={!canStartPreparation}
            aria-busy={isPreparing}
            onClick={onPrepareOnDeviceAi}
          >
            {prepareButtonLabel}
          </button>

          <button
            type="button"
            className="btn btn--secondary"
            disabled={isPreparing}
            onClick={onRefreshOnDeviceAi}
          >
            {t.aiPrep.checkBtn}
          </button>
        </div>
      </section>

      <section className="surface-card section-block" aria-labelledby="settings-system-title">
        <h2 id="settings-system-title" className="card-title">
          {t.settings.systemSectionTitle}
        </h2>

        <div className="readiness-list">
          <div className="readiness-row">
            <span>{t.home.readinessNetworkLabel}</span>
            <span className="readiness-state">
              {isOnline ? t.home.readinessOnline : t.home.readinessOffline}
            </span>
          </div>
          <div className="readiness-row">
            <span>{t.home.readinessCacheLabel}</span>
            <span className="readiness-state">{offlineStatusText}</span>
          </div>
          <div className="readiness-row">
            <span>{t.offlineReadiness.swControlLabel}</span>
            <span className="readiness-state">
              {offlineReadiness.serviceWorkerControlled
                ? t.offlineReadiness.swControlled
                : t.offlineReadiness.swNotControlling}
            </span>
          </div>
          <div className="readiness-row">
            <span>{t.offlineReadiness.shellCacheLabel}</span>
            <span className="readiness-state">
              {offlineReadiness.appShellCached
                ? t.offlineReadiness.shellCached
                : t.offlineReadiness.shellNotCached}
            </span>
          </div>
          <div className="readiness-row">
            <span>{t.offlineReadiness.protocolsLabel}</span>
            <LocalGuidanceIndicator />
          </div>
          <div className="readiness-row">
            <span>{t.offlineReadiness.illustrationsLabel}</span>
            <span className="readiness-state">
              {formatRatio(
                t.offlineReadiness.countRatio,
                offlineReadiness.cachedIllustrationCount,
                offlineReadiness.expectedIllustrationCount,
              )}
            </span>
          </div>
          <div className="readiness-row">
            <span>{t.offlineReadiness.staticAssetsLabel}</span>
            <span className="readiness-state">
              {formatRatio(
                t.offlineReadiness.countRatio,
                offlineReadiness.staticAssetsCachedCount,
                offlineReadiness.expectedStaticAssetsCount,
              )}
            </span>
          </div>
          <div className="readiness-row">
            <span>{t.offlineReadiness.storagePersistenceLabel}</span>
            <span className="readiness-state">
              {t.offlineReadiness.storageStates[offlineReadiness.storagePersistence]}
            </span>
          </div>
          <div className="readiness-row">
            <span>{t.home.readinessDraftStorageLabel}</span>
            <span className="readiness-state">{draftStorageText}</span>
          </div>
          <div className="readiness-row">
            <span>{t.home.readinessAiLabel}</span>
            {aiConfigured || aiReadinessSummary.isOnDeviceReady || isPreparing ? (
              <AiStatusIndicator
                status={aiReadinessSummary.systemIndicator}
                suffix={aiSourceSuffix}
              />
            ) : (
              <span className="readiness-state">
                <span className="status-dot status-dot--warn" aria-hidden="true" />
                <span>
                  {isOnline
                    ? t.home.readinessAiUnconfigured
                    : t.aiPrep.indicators['offline-unavailable']}
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="section-block" style={{ gap: '0.5rem' }}>
          <p className="field-hint">{t.offlineReadiness.onlineFirstNote}</p>
          <p className="field-hint">{t.offlineReadiness.storageNotGuaranteedNote}</p>
          {offlineReadiness.quotaError && (
            <div className="emergency-callout" role="status">
              <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                {t.offlineReadiness.quotaWarningNote}
              </p>
            </div>
          )}
        </div>

        <div className="segmented-row">
          <button
            type="button"
            className="btn btn--secondary"
            disabled={isVerifyingCache}
            aria-busy={isVerifyingCache}
            onClick={() => void handleVerifyCacheClick()}
          >
            {isVerifyingCache ? t.offlineReadiness.verifyingBtn : t.offlineReadiness.verifyBtn}
          </button>

          {(offlineReadiness.storagePersistence === 'not-persisted' ||
            offlineReadiness.storagePersistence === 'error') && (
            <button
              type="button"
              className="btn btn--secondary"
              disabled={isRequestingPersistence}
              aria-busy={isRequestingPersistence}
              onClick={() => void handleRequestPersistenceClick()}
            >
              {isRequestingPersistence
                ? t.offlineReadiness.requestingPersistenceBtn
                : t.offlineReadiness.requestPersistenceBtn}
            </button>
          )}
        </div>

        {(cacheFeedbackMessage || persistenceFeedback) && (
          <div className="section-block" style={{ gap: '0.75rem' }}>
            {cacheCheckFeedback && cacheFeedbackMessage && (
              <div className={cacheFeedbackBoxClass} role="status" aria-live="polite">
                <span className="readiness-state">
                  <span
                    className={`status-dot ${
                      cacheCheckFeedback.status === 'ready'
                        ? 'status-dot--active'
                        : 'status-dot--warn'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{cacheFeedbackMessage}</span>
                </span>
              </div>
            )}

            {persistenceFeedback && (
              <div className={persistenceFeedbackBoxClass} role="status" aria-live="polite">
                <span className="readiness-state">
                  <span
                    className={`status-dot ${
                      persistenceFeedback === 'persisted'
                        ? 'status-dot--active'
                        : persistenceFeedback === 'unsupported'
                          ? ''
                          : 'status-dot--warn'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{t.offlineReadiness.persistenceFeedback[persistenceFeedback]}</span>
                </span>
              </div>
            )}
          </div>
        )}

        <div
          className="section-block"
          style={{
            paddingBlockStart: '1rem',
            borderBlockStart: '1px solid var(--color-border)',
          }}
        >
          <div>
            <h3 className="card-title">{t.settings.draftPrivacyTitle}</h3>
            <p className="body-copy" style={{ marginBlockStart: '0.35rem' }}>
              {t.settings.draftPrivacyDesc}
            </p>
          </div>

          <label className="check-row">
            <input
              type="checkbox"
              disabled={!draftStorageAvailable}
              checked={draftStorageAvailable && draftPersistenceEnabled}
              onChange={(e) => onToggleDraftPersistence(e.target.checked)}
            />
            <span>{t.settings.draftPersistenceToggle}</span>
          </label>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <button type="button" className="btn btn--secondary" onClick={handleReset}>
            {draftResetDone && <IconCheck size={18} />}
            <span>{draftResetDone ? t.settings.resetDraftDone : t.settings.resetDraftBtn}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
