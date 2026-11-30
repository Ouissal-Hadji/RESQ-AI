import { useEffect, useRef, useState } from 'react';
import { Bdi } from '../components/Bdi.tsx';
import { CloudAiConsentCheck } from '../components/CloudAiConsentCheck.tsx';
import { EmergencyCallStrip } from '../components/EmergencyCallStrip.tsx';
import { GpsStatusNote } from '../components/GpsStatusNote.tsx';
import { IconAlert, IconCheck, IconMapPin } from '../components/Icons.tsx';
import { ScreenHeader } from '../components/ScreenHeader.tsx';
import { SpeechReadAloudControls } from '../components/SpeechReadAloudControls.tsx';
import { useI18n } from '../i18n/useI18n.ts';
import type { GeolocationPermissionSnapshot } from '../lib/geolocation.ts';
import {
  buildCompanionHandoffProjection,
  type ProtocolCompanionSessionState,
} from '../lib/protocolCompanionSession.ts';
import {
  summarizeCompanionHandoff,
  type AiReadinessSummary,
  type HandoffSummaryAiResult,
} from '../services/hybridAi.ts';
import type {
  BreathingStatus,
  IncidentDraft,
  LocationState,
  ResponsivenessStatus,
  ScreenId,
  SessionAiAssist,
  UserProfile,
} from '../types/app.ts';
import {
  formatObservedSignsList,
  parseObservedSignsInput,
  resolveIncidentTimeLabel,
} from '../utils/draftTokens.ts';
import { copyHandoffText, shareHandoffText } from '../utils/handoffShare.ts';
import { buildHandoffSummary, resolveEffectiveStatuses } from '../utils/handoffSummary.ts';

interface HandoffScreenProps {
  draft: IncidentDraft;
  sessionAiAssist: SessionAiAssist | null;
  companionSession?: ProtocolCompanionSessionState | null;
  isOnline?: boolean;
  aiReadinessSummary?: AiReadinessSummary;
  cloudAiConsent?: boolean;
  onSetCloudAiConsent?: (allowed: boolean) => void;
  hasSavedDraft: boolean;
  location: LocationState;
  locationPermission: GeolocationPermissionSnapshot;
  profile: UserProfile;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onUpdateDraft: (updater: (prev: IncidentDraft) => IncidentDraft) => void;
  onUpdateLocation: (updater: (prev: LocationState) => LocationState) => void;
  onRequestLocation: () => void;
  onClearLocation: () => void;
  onResetDraft: () => void;
}

export function HandoffScreen({
  draft,
  sessionAiAssist,
  companionSession = null,
  isOnline = true,
  aiReadinessSummary,
  cloudAiConsent = false,
  onSetCloudAiConsent,
  hasSavedDraft,
  location,
  locationPermission,
  profile,
  onBack,
  onNavigate,
  onUpdateDraft,
  onUpdateLocation,
  onRequestLocation,
  onClearLocation,
  onResetDraft,
}: HandoffScreenProps) {
  const { locale, t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [readAloudMode, setReadAloudMode] = useState(false);
  const [draftCleared, setDraftCleared] = useState(false);
  const [handoffAiBusy, setHandoffAiBusy] = useState(false);
  const [handoffAiResult, setHandoffAiResult] = useState<HandoffSummaryAiResult | null>(null);
  const handoffAiAbortRef = useRef<AbortController | null>(null);

  const [observedInput, setObservedInput] = useState(() =>
    formatObservedSignsList(draft.observedSigns, t).join(', '),
  );
  const [timeInput, setTimeInput] = useState(() =>
    resolveIncidentTimeLabel(draft.incidentTime, t),
  );

  const lastCommittedObservedRef = useRef<string>(JSON.stringify(draft.observedSigns));
  const lastCommittedTimeRef = useRef<string>(draft.incidentTime);
  const lastLocaleRef = useRef(locale);
  const summaryTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const clearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
      handoffAiAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const serializedSigns = JSON.stringify(draft.observedSigns);
    const localeChanged = lastLocaleRef.current !== locale;
    if (localeChanged || serializedSigns !== lastCommittedObservedRef.current) {
      lastCommittedObservedRef.current = serializedSigns;
      setObservedInput(formatObservedSignsList(draft.observedSigns, t).join(', '));
    }
    if (localeChanged || draft.incidentTime !== lastCommittedTimeRef.current) {
      lastCommittedTimeRef.current = draft.incidentTime;
      setTimeInput(resolveIncidentTimeLabel(draft.incidentTime, t));
    }
    lastLocaleRef.current = locale;
  }, [draft.observedSigns, draft.incidentTime, locale, t]);

  const companionProjection = buildCompanionHandoffProjection(companionSession, locale, t);
  const generatedSummary = buildHandoffSummary(
    draft,
    location,
    profile,
    t,
    sessionAiAssist,
    companionProjection,
  );
  const summaryValue = draft.customSummary ?? generatedSummary;
  const isCustomSummaryStale =
    draft.customSummary !== null && draft.customSummary !== generatedSummary;

  const triggerCopySuccessFeedback = () => {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2500);
  };

  const handleCopy = async () => {
    setShareNote('');
    const outcome = await copyHandoffText(summaryValue);
    if (outcome === 'failed') {
      setCopied(false);
      setShareNote(t.handoff.copyFailedNote);
      summaryTextareaRef.current?.focus();
      summaryTextareaRef.current?.select();
      return;
    }
    triggerCopySuccessFeedback();
  };

  const handleShare = async () => {
    setShareNote('');
    const outcome = await shareHandoffText({
      title: t.handoff.title,
      text: summaryValue,
    });
    if (outcome === 'shared' || outcome === 'cancelled') {
      return;
    }
    if (outcome === 'fallback-copied') {
      triggerCopySuccessFeedback();
      setShareNote(t.handoff.shareFallbackCopied);
      return;
    }
    setShareNote(t.common.sharedUnavailable);
  };

  const effectiveStatuses = resolveEffectiveStatuses(draft, companionProjection);

  const responsiveLabel =
    effectiveStatuses.responsiveness === 'responsive'
      ? t.handoff.statusOptions.responsive.yes
      : effectiveStatuses.responsiveness === 'unresponsive'
        ? t.handoff.statusOptions.responsive.no
        : t.handoff.statusOptions.responsive.unknown;

  const breathingLabel =
    effectiveStatuses.normalBreathing === 'normal'
      ? t.handoff.statusOptions.breathing.normal
      : effectiveStatuses.normalBreathing === 'abnormal'
        ? t.handoff.statusOptions.breathing.abnormal
        : t.handoff.statusOptions.breathing.unknown;

  const isEmsUrgent =
    Boolean(companionProjection?.urgentEscalationFlag) ||
    companionProjection?.highestEmsAction === 'urgent-call-now' ||
    effectiveStatuses.responsiveness === 'unresponsive' ||
    effectiveStatuses.normalBreathing === 'abnormal';

  const resolvedTimeLabel = resolveIncidentTimeLabel(draft.incidentTime, t).trim();

  const selectedTopicId = companionProjection?.activeTopicId ?? draft.topicId;
  const displaySelectedTopic = selectedTopicId
    ? t.topics[selectedTopicId].title
    : t.common.notSelected;
  const displayWhatHappened = draft.whatHappened.trim() || t.common.notSelected;
  const displayAiWording = sessionAiAssist?.summary.trim() || '';

  return (
    <div className="section-block">
      <ScreenHeader
        title={t.handoff.title}
        subtitle={t.handoff.subtitle}
        onBack={onBack}
        onNavigate={onNavigate}
        showHandoffAction={false}
      />

      <div className="emergency-callout" role="note">
        <div className="emergency-badge-row">
          <IconAlert size={20} />
          <span>{t.handoff.disclaimer}</span>
        </div>
      </div>

      <EmergencyCallStrip
        localEmergencyNumber={profile.localEmergencyNumber}
        urgent={isEmsUrgent}
        onNavigateSettings={() => onNavigate('settings')}
      />

      {readAloudMode ? (
        <section className="handoff-summary-box" aria-labelledby="read-aloud-heading">
          <div className="section-header-row">
            <h2 id="read-aloud-heading" className="section-title" style={{ color: '#FFFFFF' }}>
              {t.handoff.readAloudTitle}
            </h2>
            <button
              type="button"
              className="btn btn--teal"
              onClick={() => setReadAloudMode(false)}
            >
              {t.handoff.readAloudToggleOn}
            </button>
          </div>

          <SpeechReadAloudControls
            key={`${locale}:${summaryValue}`}
            summaryText={summaryValue}
            onDarkSurface
          />

          <pre
            style={{
              margin: 0,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              fontFamily: 'inherit',
              fontSize: '1.25rem',
              lineHeight: 1.65,
            }}
          >
            {summaryValue}
          </pre>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button type="button" className="btn btn--teal" onClick={handleCopy}>
              {copied && <IconCheck size={18} />}
              <span>{copied ? t.common.copied : t.common.copy}</span>
            </button>

            <button type="button" className="btn btn--secondary" onClick={handleShare}>
              {t.common.share}
            </button>
          </div>

          {shareNote && (
            <p className="field-hint" role="status">
              {shareNote}
            </p>
          )}
        </section>
      ) : (
        <div className="handoff-grid">
          <section className="surface-card section-block" aria-labelledby="handoff-facts-heading">
            <h2 id="handoff-facts-heading" className="card-title">
              {t.handoff.factsHeading}
            </h2>

            <dl className="handoff-facts-list">
              <div className="fact-tile">
                <dt>{t.handoff.summaryTemplate.selectedTopic}</dt>
                <dd>{displaySelectedTopic}</dd>
              </div>
              <div className="fact-tile">
                <dt>{t.handoff.whatHappenedLabel}</dt>
                <dd>{displayWhatHappened}</dd>
              </div>
              <div className="fact-tile">
                <dt>{t.handoff.incidentTimeLabel}</dt>
                <dd>
                  <Bdi>{resolvedTimeLabel || t.common.notSelected}</Bdi>
                </dd>
              </div>
              <div className="fact-tile">
                <dt>{t.handoff.responsiveLabel}</dt>
                <dd>{responsiveLabel}</dd>
              </div>
              <div className="fact-tile">
                <dt>{t.handoff.breathingLabel}</dt>
                <dd>{breathingLabel}</dd>
              </div>
              {companionProjection?.formattedStartTime && (
                <div className="fact-tile">
                  <dt>{t.handoff.sessionStartedLabel}</dt>
                  <dd>
                    <Bdi>{companionProjection.formattedStartTime}</Bdi>
                  </dd>
                </div>
              )}
            </dl>

            {displayAiWording && (
              <div className="notice-box" role="region" aria-label={t.handoff.aiGeneratedWordingTag}>
                <div className="companion-status-row">
                  <span className="field-label">{t.handoff.summaryTemplate.aiDraftedWording}</span>
                  <span className="companion-status-tag">{t.handoff.aiGeneratedWordingTag}</span>
                </div>
                <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                  {displayAiWording}
                </p>
              </div>
            )}

            {companionProjection &&
              (companionProjection.entries.length > 0 ||
                companionProjection.unknownDetails.length > 0) && (
                <div
                  className="notice-box"
                  role="region"
                  aria-label={t.companion.handoffCompanionHeading}
                >
                  <p className="field-label">
                    {t.companion.handoffCompanionHeading} ({companionProjection.activeTopicTitle})
                  </p>
                  {companionProjection.urgentEscalationFlag && (
                    <p className="emergency-badge-row">
                      <IconAlert size={16} />
                      <span>{t.companion.handoffCompanionUrgentFlag}</span>
                    </p>
                  )}
                  {companionProjection.confirmedActions.length > 0 && (
                    <div className="field-group">
                      <span className="field-label">
                        {t.handoff.summaryTemplate.confirmedActions}
                      </span>
                      <ul className="companion-timeline-list">
                        {companionProjection.confirmedActions.map((item, index) => (
                          <li key={`${item}-${index}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {companionProjection.reportedChanges.length > 0 && (
                    <div className="field-group">
                      <span className="field-label">
                        {t.handoff.summaryTemplate.reportedChanges}
                      </span>
                      <ul className="companion-timeline-list">
                        {companionProjection.reportedChanges.map((item, index) => (
                          <li key={`${item}-${index}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {companionProjection.unknownDetails.length > 0 && (
                    <div className="field-group">
                      <span className="field-label">
                        {t.handoff.summaryTemplate.unknownOrUnanswered}
                      </span>
                      <ul className="companion-timeline-list">
                        {companionProjection.unknownDetails.map((item, index) => (
                          <li key={`${item}-${index}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {companionProjection.redirectNotes.map((note) => (
                    <p key={note} className="field-hint">
                      {note}
                    </p>
                  ))}
                  {companionProjection.entries.length > 0 && (
                    <ul className="companion-timeline-list">
                      {companionProjection.entries.map((entry, index) => (
                        <li key={`${entry.nodeId}-${entry.optionId}-${index}`}>
                          {entry.formattedTime && (
                            <span>
                              [<Bdi>{entry.formattedTime}</Bdi>]{' '}
                            </span>
                          )}
                          {entry.nodeTitle}: {entry.optionLabel}
                          {entry.blockedAttemptNodeId
                            ? ` (${t.companion.timelineBlockedBadge})`
                            : ''}
                        </li>
                      ))}
                    </ul>
                  )}
                  {companionProjection.blockedStopNotes.map((note) => (
                    <p key={note} className="field-hint">
                      {note}
                    </p>
                  ))}
                </div>
              )}

            {(companionProjection?.activeTopicId || draft.topicId) && (
              <div className="field-group">
                {onSetCloudAiConsent && (
                  <CloudAiConsentCheck
                    visible={
                      !aiReadinessSummary?.isOnDeviceReady &&
                      Boolean(aiReadinessSummary?.canUseCloudOnline)
                    }
                    checked={cloudAiConsent}
                    onChange={(allowed) => {
                      onSetCloudAiConsent(allowed);
                      if (
                        allowed &&
                        handoffAiResult &&
                        !handoffAiResult.ok &&
                        handoffAiResult.reason === 'cloud-consent-required'
                      ) {
                        setHandoffAiResult(null);
                      }
                    }}
                  />
                )}
                <div className="companion-action-row">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    disabled={
                      handoffAiBusy ||
                      (!draft.whatHappened.trim() &&
                        !draft.notes.trim() &&
                        (companionProjection?.answeredStepsSummary.length ?? 0) === 0)
                    }
                    onClick={async () => {
                      const targetTopicId = companionProjection?.activeTopicId ?? draft.topicId;
                      if (!targetTopicId) {
                        return;
                      }
                      if (!isOnline && !aiReadinessSummary?.isOnDeviceReady) {
                        setHandoffAiResult({ ok: false, reason: 'offline' });
                        return;
                      }
                      if (!aiReadinessSummary?.isOnDeviceReady && !cloudAiConsent) {
                        setHandoffAiResult({ ok: false, reason: 'cloud-consent-required' });
                        return;
                      }
                      handoffAiAbortRef.current?.abort();
                      const controller = new AbortController();
                      handoffAiAbortRef.current = controller;
                      setHandoffAiBusy(true);
                      setHandoffAiResult(null);

                      const result = await summarizeCompanionHandoff({
                        topicId: targetTopicId,
                        topicTitle: t.topics[targetTopicId].title,
                        whatHappened: draft.whatHappened,
                        notes: draft.notes,
                        confirmedStepSummaries: companionProjection?.answeredStepsSummary ?? [],
                        locale,
                        allowCloudFallback: cloudAiConsent,
                        signal: controller.signal,
                      });
                      if (controller.signal.aborted) {
                        return;
                      }
                      setHandoffAiBusy(false);
                      setHandoffAiResult(result);
                    }}
                  >
                    {handoffAiBusy
                      ? t.companion.handoffAiSummaryLoadingBtn
                      : t.companion.handoffAiSummaryBtn}
                  </button>
                  {handoffAiBusy && (
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => {
                        handoffAiAbortRef.current?.abort();
                        handoffAiAbortRef.current = null;
                        setHandoffAiBusy(false);
                      }}
                    >
                      {t.companion.aiCancelRequestBtn}
                    </button>
                  )}
                </div>
                <p className="field-hint">{t.companion.handoffAiSummaryPrivacyNote}</p>

                {handoffAiResult && !handoffAiResult.ok && (
                  <p className="field-hint" role="status">
                    {handoffAiResult.reason === 'cloud-consent-required'
                      ? t.companion.aiCloudConsentRequiredNote
                      : handoffAiResult.reason === 'timeout'
                        ? t.companion.aiHelperTimeoutNote
                        : t.companion.handoffAiSummaryUnavailableNote}
                  </p>
                )}

                {handoffAiResult && handoffAiResult.ok && (
                  <div className="notice-box" role="region" aria-live="polite">
                    <div className="companion-status-row">
                      <span className="field-label">{t.companion.handoffAiSummaryCardTitle}</span>
                      <span className="companion-status-tag">
                        {handoffAiResult.data.inferenceSource === 'ON_DEVICE'
                          ? t.companion.aiHelperSourceOnDevice
                          : t.companion.aiHelperSourceCloud}
                      </span>
                    </div>
                    <p className="body-copy" style={{ color: 'var(--color-ink)', fontWeight: 600 }}>
                      {handoffAiResult.data.conciseSummary}
                    </p>
                    {handoffAiResult.data.keyFacts.length > 0 && (
                      <div className="field-group">
                        <span className="field-label">{t.companion.handoffAiSummaryFactsLabel}</span>
                        <ul className="companion-timeline-list">
                          {handoffAiResult.data.keyFacts.map((fact) => (
                            <li key={fact}>{fact}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="companion-action-row">
                      <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => {
                          const headerBlock = [
                            `${t.handoff.aiGeneratedWordingTag}:`,
                            handoffAiResult.data.conciseSummary,
                            ...handoffAiResult.data.keyFacts.map((item) => `- ${item}`),
                          ].join('\n');
                          onUpdateDraft((prev) => ({
                            ...prev,
                            customSummary: `${headerBlock}\n\n${generatedSummary}`,
                          }));
                          setHandoffAiResult(null);
                        }}
                      >
                        <IconCheck size={18} />
                        <span>{t.companion.handoffAiSummaryApplyBtn}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => setHandoffAiResult(null)}
                      >
                        {t.companion.handoffAiSummaryDismissBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="field-group">
              <label htmlFor="handoff-what" className="field-label">
                {t.handoff.whatHappenedLabel}
              </label>
              <input
                id="handoff-what"
                type="text"
                className="text-input"
                value={draft.whatHappened}
                placeholder={
                  draft.topicId ? t.topics[draft.topicId].title : t.handoff.whatHappenedPlaceholder
                }
                onChange={(e) =>
                  onUpdateDraft((prev) => ({
                    ...prev,
                    whatHappened: e.target.value,
                    customSummary: null,
                  }))
                }
              />
            </div>

            <div className="field-group">
              <label htmlFor="handoff-observed" className="field-label">
                {t.handoff.observedLabel}
              </label>
              <input
                id="handoff-observed"
                type="text"
                className="text-input"
                value={observedInput}
                placeholder={t.handoff.observedPlaceholder}
                onChange={(e) => {
                  const raw = e.target.value;
                  setObservedInput(raw);
                  const items = parseObservedSignsInput(raw, t);
                  lastCommittedObservedRef.current = JSON.stringify(items);
                  onUpdateDraft((prev) => ({
                    ...prev,
                    observedSigns: items,
                    customSummary: null,
                  }));
                }}
                onBlur={() => {
                  setObservedInput(formatObservedSignsList(draft.observedSigns, t).join(', '));
                }}
              />
            </div>

            <div className="field-group">
              <span className="field-label">{t.handoff.responsiveLabel}</span>
              <div className="segmented-row">
                {(
                  [
                    ['responsive', t.handoff.statusOptions.responsive.yes],
                    ['unresponsive', t.handoff.statusOptions.responsive.no],
                    ['unknown', t.handoff.statusOptions.responsive.unknown],
                  ] as const satisfies readonly [ResponsivenessStatus, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className="segment-btn"
                    aria-pressed={draft.responsiveness === value}
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        responsiveness: value,
                        customSummary: null,
                      }))
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">{t.handoff.breathingLabel}</span>
              <div className="segmented-row">
                {(
                  [
                    ['normal', t.handoff.statusOptions.breathing.normal],
                    ['abnormal', t.handoff.statusOptions.breathing.abnormal],
                    ['unknown', t.handoff.statusOptions.breathing.unknown],
                  ] as const satisfies readonly [BreathingStatus, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className="segment-btn"
                    aria-pressed={draft.normalBreathing === value}
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        normalBreathing: value,
                        customSummary: null,
                      }))
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="handoff-time" className="field-label">
                {t.handoff.incidentTimeLabel}
              </label>
              <input
                id="handoff-time"
                type="text"
                className="text-input"
                value={timeInput}
                placeholder={t.handoff.incidentTimePlaceholder}
                onChange={(e) => {
                  const next = e.target.value;
                  setTimeInput(next);
                  lastCommittedTimeRef.current = next;
                  onUpdateDraft((prev) => ({
                    ...prev,
                    incidentTime: next,
                    customSummary: null,
                  }));
                }}
                onBlur={() => {
                  setTimeInput(resolveIncidentTimeLabel(draft.incidentTime, t));
                }}
              />
            </div>

            <div
              className="section-block"
              style={{
                paddingBlockStart: '1rem',
                borderBlockStart: '1px solid var(--color-border)',
              }}
            >
              <h3 className="card-title">{t.handoff.locationHeading}</h3>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={location.shareInHandoff}
                  onChange={(e) =>
                    onUpdateLocation((prev) => ({
                      ...prev,
                      shareInHandoff: e.target.checked,
                    }))
                  }
                />
                <span>{t.handoff.shareLocationToggle}</span>
              </label>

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

                {(location.latitude !== null ||
                  location.status === 'denied' ||
                  location.status === 'timeout' ||
                  location.status === 'unavailable' ||
                  location.status === 'unsupported') && (
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={onClearLocation}
                  >
                    {t.settings.clearLocationBtn}
                  </button>
                )}
              </div>

              <GpsStatusNote
                location={location}
                permissionSnapshot={locationPermission}
                showSharingDisabledHint
              />

              <div className="field-group">
                <label htmlFor="handoff-manual-location" className="field-label">
                  {t.handoff.manualLocationLabel}
                </label>
                <input
                  id="handoff-manual-location"
                  type="text"
                  className="text-input"
                  value={location.manualLocation}
                  placeholder={t.handoff.manualLocationPlaceholder}
                  onChange={(e) =>
                    onUpdateLocation((prev) => ({
                      ...prev,
                      manualLocation: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          </section>

          <aside className="handoff-summary-box" aria-labelledby="handoff-summary-heading">
            <h2 id="handoff-summary-heading" className="card-title">
              {t.handoff.summaryHeading}
            </h2>
            <p className="field-hint">{t.handoff.summaryHint}</p>

            {isCustomSummaryStale && (
              <p className="field-hint" role="status">
                {t.handoff.customSummaryStaleNote}
              </p>
            )}

            <div className="field-group">
              <label htmlFor="handoff-editable-summary" className="sr-only">
                {t.handoff.summaryHeading}
              </label>
              <textarea
                ref={summaryTextareaRef}
                id="handoff-editable-summary"
                className="text-area"
                style={{ minHeight: '260px' }}
                value={summaryValue}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({
                    ...prev,
                    customSummary: e.target.value,
                  }))
                }
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button type="button" className="btn btn--lg btn--teal" onClick={handleCopy}>
                {copied && <IconCheck size={18} />}
                <span>{copied ? t.common.copied : t.common.copy}</span>
              </button>

              <button type="button" className="btn btn--lg btn--secondary" onClick={handleShare}>
                {t.common.share}
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setReadAloudMode(true)}
              >
                {t.handoff.readAloudToggleOff}
              </button>

              {draft.customSummary !== null && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      customSummary: null,
                    }))
                  }
                >
                  {t.handoff.summaryRegenerate}
                </button>
              )}

              {(hasSavedDraft || draftCleared) && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => {
                    onResetDraft();
                    setDraftCleared(true);
                    if (clearTimerRef.current !== null) {
                      window.clearTimeout(clearTimerRef.current);
                    }
                    clearTimerRef.current = window.setTimeout(() => {
                      setDraftCleared(false);
                      clearTimerRef.current = null;
                    }, 2500);
                  }}
                >
                  {draftCleared && <IconCheck size={18} />}
                  <span>{draftCleared ? t.handoff.clearDraftDone : t.handoff.clearDraftBtn}</span>
                </button>
              )}
            </div>

            {shareNote && (
              <p className="field-hint" role="status">
                {shareNote}
              </p>
            )}

            <SpeechReadAloudControls
              key={`${locale}:${summaryValue}`}
              summaryText={summaryValue}
              onDarkSurface
            />
          </aside>
        </div>
      )}
    </div>
  );
}
