import {
  AiStatusIndicator,
  CloudCapabilityIndicator,
  LocalGuidanceIndicator,
  PlatformCapabilityIndicator,
} from '../components/AiStatusIndicator.tsx';
import {
  IconAlert,
  IconBook,
  IconChevronEnd,
  IconUser,
  IconUsers,
  TopicIcon,
} from '../components/Icons.tsx';
import { WelcomeEmblem } from '../components/WelcomeEmblem.tsx';
import { TOPICS } from '../data/topics.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { OfflineReadinessDetails, OfflineReadinessStatus } from '../lib/offlineCache.ts';
import type {
  ActualInferenceSource,
  AiReadinessSummary,
  OnDeviceAiStateSnapshot,
} from '../services/hybridAi.ts';
import type { ScreenId, TopicId } from '../types/app.ts';

interface HomeScreenProps {
  isOnline: boolean;
  offlineReadiness: OfflineReadinessDetails;
  draftStorageAvailable: boolean;
  draftPersistenceEnabled: boolean;
  aiConfigured: boolean;
  lastAiSource: ActualInferenceSource | null;
  onDeviceAiState: OnDeviceAiStateSnapshot;
  aiReadinessSummary: AiReadinessSummary;
  aiOnboardingDismissed: boolean;
  onDismissAiOnboarding: () => void;
  onOpenAiSetup: () => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenTopic: (topicId: TopicId) => void;
  onStartSelfFlow: () => void;
  onStartSomeoneFlow: () => void;
}

function getOfflineDotClass(status: OfflineReadinessStatus): string {
  if (status === 'ready') {
    return 'status-dot status-dot--active';
  }
  if (status === 'not-cached' || status === 'unsupported' || status === 'unavailable') {
    return 'status-dot status-dot--warn';
  }
  return 'status-dot';
}

export function HomeScreen({
  isOnline,
  offlineReadiness,
  draftStorageAvailable,
  draftPersistenceEnabled,
  aiConfigured,
  lastAiSource,
  onDeviceAiState,
  aiReadinessSummary,
  aiOnboardingDismissed,
  onDismissAiOnboarding,
  onOpenAiSetup,
  onNavigate,
  onOpenTopic,
  onStartSelfFlow,
  onStartSomeoneFlow,
}: HomeScreenProps) {
  const { t } = useI18n();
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
    onDeviceAiState.lifecycleState === 'downloading' ||
    onDeviceAiState.lifecycleState === 'initializing';
  const showOnboardingCard =
    isPreparing || (!aiOnboardingDismissed && !aiReadinessSummary.isOnDeviceReady);

  const isPlatformUnavailableOrMobile =
    aiReadinessSummary.platformCapabilityIndicator === 'native-not-integrated' ||
    aiReadinessSummary.platformCapabilityIndicator === 'on-device-unsupported';

  const onboardingMessage = isPreparing
    ? onDeviceAiState.lifecycleState === 'downloading'
      ? onDeviceAiState.downloadProgress !== null
        ? t.aiPrep.progressDownloadingWithPct.replace(
            '{percent}',
            String(Math.round(onDeviceAiState.downloadProgress * 100)),
          )
        : t.aiPrep.progressDownloadingUnknown
      : t.aiPrep.progressInitializing
    : aiReadinessSummary.platformCapabilityIndicator === 'native-not-integrated'
      ? t.aiPrep.mobileNotIntegratedDetail
      : aiReadinessSummary.platformCapabilityIndicator === 'on-device-unsupported'
        ? t.aiPrep.onboardingUnsupportedBody
        : t.aiPrep.onboardingSupportedBody;

  return (
    <div className="home-stack">
      <section className="hero-grid" aria-labelledby="home-hero-heading">
        <div className="welcome-panel">
          <div className="welcome-copy">
            <h1 id="home-hero-heading" className="hero-title">
              {t.home.headline}
            </h1>
            <p className="lead-copy">{t.home.intro}</p>
          </div>
          <WelcomeEmblem />
        </div>

        <aside className="emergency-card" aria-labelledby="emergency-action-heading">
          <div className="emergency-badge-row">
            <IconAlert size={20} />
            <span id="emergency-action-heading">{t.home.emergencyHeading}</span>
          </div>
          <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
            {t.home.emergencySupport}
          </p>
          <div className="emergency-card-actions">
            <button
              type="button"
              className="btn btn--lg btn--emergency"
              onClick={() => onNavigate('emergency-type')}
            >
              <IconAlert size={20} />
              <span>{t.home.emergencyButton}</span>
            </button>
            <p className="field-hint">{t.home.emergencyNote}</p>
          </div>
        </aside>
      </section>

      <section className="section-block" aria-labelledby="pathways-heading">
        <h2 id="pathways-heading" className="section-title">
          {t.home.pathwaysHeading}
        </h2>
        <div className="pathway-grid">
          <button type="button" className="pathway-card" onClick={onStartSelfFlow}>
            <span className="pathway-card-body">
              <IconUser size={24} className="pathway-icon" />
              <span className="pathway-text">
                <span className="card-title">{t.home.needHelpTitle}</span>
                <span className="body-copy">{t.home.needHelpDesc}</span>
              </span>
            </span>
            <IconChevronEnd size={20} className="pathway-chevron" />
          </button>

          <button type="button" className="pathway-card" onClick={onStartSomeoneFlow}>
            <span className="pathway-card-body">
              <IconUsers size={24} className="pathway-icon" />
              <span className="pathway-text">
                <span className="card-title">{t.home.helpSomeoneTitle}</span>
                <span className="body-copy">{t.home.helpSomeoneDesc}</span>
              </span>
            </span>
            <IconChevronEnd size={20} className="pathway-chevron" />
          </button>
        </div>
      </section>

      <section className="section-block" aria-labelledby="library-heading">
        <div className="section-header-row">
          <div>
            <h2 id="library-heading" className="section-title">
              {t.home.libraryHeading}
            </h2>
            <p className="body-copy" style={{ marginBlockStart: '0.5rem' }}>
              {t.home.librarySubtitle}
            </p>
          </div>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => onNavigate('library')}
          >
            <IconBook size={18} />
            <span>{t.home.viewAllLibrary}</span>
          </button>
        </div>

        <div className="library-grid">
          {TOPICS.map((topic) => {
            const meta = t.topics[topic.id];
            return (
              <button
                key={topic.id}
                type="button"
                className="topic-card"
                onClick={() => onOpenTopic(topic.id)}
              >
                <div className="topic-card-top">
                  <TopicIcon topicId={topic.id} size={22} />
                  <IconChevronEnd size={18} className="pathway-chevron" />
                </div>
                <div>
                  <div className="topic-card-title">{meta.title}</div>
                  <p className="topic-card-desc" style={{ marginBlockStart: '0.35rem' }}>
                    {meta.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="status-safety-grid" aria-label={t.home.readinessHeading}>
        <div className="surface-card">
          <h2 className="card-title">{t.home.readinessHeading}</h2>
          <div className="readiness-list">
            <div className="readiness-row">
              <span>{t.home.readinessNetworkLabel}</span>
              <span className="readiness-state">
                <span
                  className={`status-dot ${isOnline ? 'status-dot--active' : 'status-dot--warn'}`}
                  aria-hidden="true"
                />
                <span>{isOnline ? t.home.readinessOnline : t.home.readinessOffline}</span>
              </span>
            </div>
            <div className="readiness-row">
              <span>{t.home.readinessCacheLabel}</span>
              <span className="readiness-state">
                <span
                  className={getOfflineDotClass(offlineReadiness.status)}
                  aria-hidden="true"
                />
                <span>{offlineStatusText}</span>
              </span>
            </div>
            <div className="readiness-row">
              <span>{t.aiPrep.localGuidanceLabel}</span>
              <LocalGuidanceIndicator />
            </div>
            <div className="readiness-row">
              <span>{t.home.readinessDraftStorageLabel}</span>
              <span className="readiness-state">{draftStorageText}</span>
            </div>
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

          {showOnboardingCard && (
            <div className="ai-onboarding-box" role="region" aria-label={t.aiPrep.title}>
              <div className="ai-onboarding-head">
                <strong className="field-label">{t.aiPrep.title}</strong>
                <PlatformCapabilityIndicator
                  platformStatus={aiReadinessSummary.platformCapabilityIndicator}
                />
              </div>
              <p className="field-hint">{onboardingMessage}</p>
              <div className="segmented-row">
                {(isPreparing || !isPlatformUnavailableOrMobile) && (
                  <button type="button" className="btn btn--secondary" onClick={onOpenAiSetup}>
                    {isPreparing ? t.aiPrep.viewStatusBtn : t.aiPrep.openSetupBtn}
                  </button>
                )}
                {!isPreparing && (
                  <button type="button" className="btn btn--ghost" onClick={onDismissAiOnboarding}>
                    {t.aiPrep.dismissOnboardingBtn}
                  </button>
                )}
              </div>
            </div>
          )}

          <p className="field-hint" style={{ marginBlockStart: '1rem' }}>
            {t.offlineReadiness.onlineFirstNote}
          </p>
          {offlineReadiness.quotaError && (
            <p className="field-hint" role="status" style={{ marginBlockStart: '0.5rem', color: 'var(--color-coral-strong)' }}>
              {t.offlineReadiness.quotaWarningNote}
            </p>
          )}
        </div>

        <div className="surface-card">
          <h2 className="card-title">{t.home.safetyHeading}</h2>
          <p className="body-copy" style={{ marginBlockStart: '0.75rem' }}>
            {t.home.safetyBody}
          </p>
          <ul
            style={{
              marginBlockStart: '0.75rem',
              paddingInlineStart: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              color: 'var(--color-ink-muted)',
              fontSize: 'var(--text-14)',
            }}
          >
            {t.home.safetyBullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
