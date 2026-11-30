import { useEffect, useMemo, useState } from 'react';
import { Bdi } from '../components/Bdi.tsx';
import { CompanionAiHelperPanel } from '../components/CompanionAiHelperPanel.tsx';
import { EmergencyCallStrip } from '../components/EmergencyCallStrip.tsx';
import {
  IconAlert,
  IconChevronEnd,
} from '../components/Icons.tsx';
import { ScreenHeader } from '../components/ScreenHeader.tsx';
import {
  FIRST_AID_MEDIA_MANIFEST,
  getActionStepMedia,
} from '../data/firstAidMedia.ts';
import { getProtocolGraph } from '../data/protocolGraphs.ts';
import { SOURCE_ATTRIBUTION_REGISTRY } from '../data/protocolSources.ts';
import { getTopicDefinition } from '../data/topics.ts';
import {
  getLocalizedNodeCopy,
  getLocalizedOptionCopy,
  getLocalizedRuleDescription,
  getProtocolGraphBundle,
} from '../i18n/protocolCompanion/index.ts';
import { useI18n } from '../i18n/useI18n.ts';
import {
  clearBlockedOutcomeNotice,
  confirmPendingAiSuggestion,
  dismissPendingAiSuggestion,
  formatReliableClockTime,
  getCompanionProgressMetrics,
  stageAiOptionSuggestion,
  startProtocolCompanionSession,
  stepBackCompanionSession,
  submitExplicitOptionChoice,
  type ProtocolCompanionSessionState,
} from '../lib/protocolCompanionSession.ts';
import { getNodeExecutionGateStatus } from '../lib/protocolGraphEngine.ts';
import type {
  AiReadinessSummary,
  CompanionOptionSuggestionData,
} from '../services/hybridAi.ts';
import type {
  IncidentDraft,
  ScreenId,
  TopicId,
  UserProfile,
} from '../types/app.ts';
import type { ProtocolOptionId } from '../types/protocolGraph.ts';
import { makeGuidePromptToken } from '../utils/draftTokens.ts';

interface GuidedInstructionsScreenProps {
  topicId: TopicId | null;
  draft: IncidentDraft;
  profile: UserProfile;
  isOnline: boolean;
  aiReadinessSummary: AiReadinessSummary;
  cloudAiConsent?: boolean;
  onSetCloudAiConsent?: (allowed: boolean) => void;
  companionSession: ProtocolCompanionSessionState | null;
  onUpdateCompanionSession: (next: ProtocolCompanionSessionState) => void;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onUpdateDraft: (updater: (prev: IncidentDraft) => IncidentDraft) => void;
}

export function GuidedInstructionsScreen({
  topicId,
  draft,
  profile,
  isOnline,
  aiReadinessSummary,
  cloudAiConsent = false,
  onSetCloudAiConsent,
  companionSession,
  onUpdateCompanionSession,
  onBack,
  onNavigate,
  onUpdateDraft,
}: GuidedInstructionsScreenProps) {
  const { locale, t } = useI18n();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeTopicId = useMemo<TopicId | null>(() => {
    if (companionSession && (companionSession.activeTopicId === topicId || companionSession.redirectNotice?.toTopicId === topicId)) {
      return companionSession.activeTopicId;
    }
    return topicId;
  }, [companionSession, topicId]);

  const session = useMemo<ProtocolCompanionSessionState | null>(() => {
    if (!activeTopicId) {
      return null;
    }
    if (companionSession && companionSession.activeTopicId === activeTopicId) {
      return companionSession;
    }
    return startProtocolCompanionSession(activeTopicId, draft);
  }, [activeTopicId, companionSession, draft]);

  useEffect(() => {
    if (session && session !== companionSession) {
      onUpdateCompanionSession(session);
    }
  }, [session, companionSession, onUpdateCompanionSession]);

  const commitSessionUpdate = (nextSession: ProtocolCompanionSessionState) => {
    onUpdateCompanionSession(nextSession);

    const nextCtx = nextSession.engineState.context;
    const topicChanged = nextSession.activeTopicId !== draft.topicId;
    const respChanged =
      nextCtx.responsiveness !== 'unknown' && nextCtx.responsiveness !== draft.responsiveness;
    const breathChanged =
      nextCtx.normalBreathing !== 'unknown' && nextCtx.normalBreathing !== draft.normalBreathing;

    if (topicChanged || respChanged || breathChanged) {
      onUpdateDraft((prev) => ({
        ...prev,
        topicId: nextSession.activeTopicId,
        responsiveness:
          nextCtx.responsiveness !== 'unknown' ? nextCtx.responsiveness : prev.responsiveness,
        normalBreathing:
          nextCtx.normalBreathing !== 'unknown' ? nextCtx.normalBreathing : prev.normalBreathing,
        customSummary: null,
      }));
    }
  };

  if (!activeTopicId || !session) {
    return (
      <div className="flow-container">
        <ScreenHeader
          title={t.guided.title}
          onBack={onBack}
          onNavigate={onNavigate}
        />

        <section className="surface-card section-block">
          <h2 className="card-title">{t.guided.noTopicTitle}</h2>
          <p className="body-copy">{t.guided.noTopicBody}</p>
          <div>
            <button
              type="button"
              className="btn btn--lg btn--primary"
              onClick={() => onNavigate('library')}
            >
              <span>{t.guided.chooseTopicBtn}</span>
              <IconChevronEnd size={18} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  const graph = getProtocolGraph(activeTopicId);
  const currentNode =
    graph.nodes[session.engineState.currentNodeId] ?? graph.nodes[graph.entryNodeId];
  const nodeGateStatus = getNodeExecutionGateStatus(currentNode.reviewStatus);
  const isNodeExecutable = nodeGateStatus === 'executable';

  const bundle = getProtocolGraphBundle(locale);
  const localizedNode = getLocalizedNodeCopy(locale, currentNode);
  const topicMeta = t.topics[activeTopicId];
  const topicDef = getTopicDefinition(activeTopicId);
  const sources = topicDef.sources;

  const progressMetrics = getCompanionProgressMetrics(session);
  const isUrgentEms =
    progressMetrics.urgentEscalationActive ||
    progressMetrics.highestEmsAction === 'urgent-call-now';

  const emsBannerText = isUrgentEms
    ? t.companion.emsUrgentBanner
    : progressMetrics.highestEmsAction === 'prompt-call'
      ? t.companion.emsPrepareBanner
      : t.companion.emsStandardBanner;

  const currentMedia = isNodeExecutable
    ? (currentNode.linkedMediaStepId
      ? FIRST_AID_MEDIA_MANIFEST.find(
        (entry) => entry.stepId === currentNode.linkedMediaStepId,
      ) ?? null
      : typeof currentNode.linkedExistingStepIndex === 'number'
        ? getActionStepMedia(activeTopicId, currentNode.linkedExistingStepIndex)
        : null)
    : null;
  const isImageBroken = Boolean(currentMedia && failedImages[currentMedia.stepId]);

  const progressFillPercent = progressMetrics.isTerminal
    ? 100
    : Math.min(90, Math.max(15, progressMetrics.stepNumber * 18));

  const handleSelectOption = (optionId: ProtocolOptionId) => {
    const result = submitExplicitOptionChoice(session, optionId);
    commitSessionUpdate(result.nextSession);
  };

  const handleConfirmPendingAi = () => {
    const result = confirmPendingAiSuggestion(session);
    if (result) {
      commitSessionUpdate(result.nextSession);
    }
  };

  const handleDismissPendingAi = () => {
    onUpdateCompanionSession(dismissPendingAiSuggestion(session));
  };

  const handleStepBack = () => {
    const prevSession = stepBackCompanionSession(session);
    commitSessionUpdate(prevSession);
  };

  const handleRestartTopic = () => {
    const restarted = startProtocolCompanionSession(activeTopicId, draft);
    commitSessionUpdate(restarted);
  };

  const handleStageAiSuggestion = (data: CompanionOptionSuggestionData): boolean => {
    const staged = stageAiOptionSuggestion(session, data);
    if (!staged.pendingAiSuggestion) {
      return false;
    }
    onUpdateCompanionSession(staged);
    return true;
  };

  const togglePrompt = (token: string) => {
    onUpdateDraft((prev) => {
      const exists = prev.observedSigns.includes(token);
      return {
        ...prev,
        observedSigns: exists
          ? prev.observedSigns.filter((item) => item !== token)
          : [...prev.observedSigns, token],
        customSummary: null,
      };
    });
  };

  const blockedOutcome = session.lastBlockedOutcome;
  const blockedNode = blockedOutcome
    ? graph.nodes[blockedOutcome.blockedResponse.blockedNodeId]
    : undefined;
  const blockedLocalizedCopy = blockedNode
    ? getLocalizedNodeCopy(locale, blockedNode)
    : undefined;
  const blockedLimitationText =
    blockedOutcome?.blockedResponse.blockedGateStatus === 'blocked-unresolved'
      ? bundle.limitationNotices.unresolvedPendingReview
      : bundle.limitationNotices.pendingReview;
  const blockedSources = blockedOutcome
    ? blockedOutcome.blockedResponse.sourceIds
      .map((srcId) => SOURCE_ATTRIBUTION_REGISTRY[srcId])
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
    : [];

  const pendingSuggestion = session.pendingAiSuggestion;

  return (
    <div className="flow-container">
      <ScreenHeader
        title={topicMeta.title}
        subtitle={`${t.companion.sessionTitlePrefix} (${t.common.referenceGuideTag})`}
        onBack={onBack}
        onNavigate={onNavigate}
      />

      {/* Persistent emergency-call strip */}
      <EmergencyCallStrip
        localEmergencyNumber={profile.localEmergencyNumber}
        urgent={isUrgentEms}
        statusHeadline={t.companion.emsStatusLabels[progressMetrics.highestEmsAction]}
        bannerText={emsBannerText}
        onNavigateSettings={() => onNavigate('settings')}
        secondaryAction={
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => onNavigate('handoff')}
          >
            <span>{t.companion.openHandoffNowBtn}</span>
            <IconChevronEnd size={18} />
          </button>
        }
      />

      {/* Progress & session controls */}
      <section className="surface-card section-block" aria-label={t.companion.progressStepLabel}>
        <div className="progress-track">
          <div className="progress-meta">
            <span>
              {t.companion.progressStepLabel.replace(
                '{step}',
                String(progressMetrics.stepNumber),
              )}
            </span>
            <span>
              {t.companion.progressAnsweredCount.replace(
                '{count}',
                String(progressMetrics.answeredCount),
              )}
            </span>
          </div>
          <div
            className="progress-bar-bg"
            role="progressbar"
            aria-valuenow={progressFillPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="progress-bar-fill"
              style={{ inlineSize: `${progressFillPercent}%` }}
            />
          </div>
        </div>

        <div className="companion-status-row">
          <span
            className={`companion-status-tag ${isUrgentEms ? 'companion-status-tag--urgent' : ''}`}
          >
            {t.companion.nodeKindLabels[currentNode.kind]}
          </span>
          {progressMetrics.reassessmentLoopCount > 0 && (
            <span className="companion-status-tag">
              {t.companion.progressReassessmentCount.replace(
                '{count}',
                String(progressMetrics.reassessmentLoopCount),
              )}
            </span>
          )}
        </div>

        {session.history.length > 0 && (
          <div className="companion-action-row">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleStepBack}
            >
              {t.companion.backStepBtn}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={handleRestartTopic}
            >
              {t.companion.restartTopicBtn}
            </button>
          </div>
        )}
      </section>

      {/* Redirect banner across protocols */}
      {session.redirectNotice && session.redirectNotice.toTopicId === activeTopicId && (
        <div className="emergency-callout" role="status">
          <p className="field-label">
            {t.companion.redirectNoticeTitle.replace(
              '{target}',
              t.topics[session.redirectNotice.toTopicId].title,
            )}
          </p>
          <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
            {t.companion.redirectNoticeBody
              .replace('{from}', t.topics[session.redirectNotice.fromTopicId].title)
              .replace('{target}', t.topics[session.redirectNotice.toTopicId].title)}
          </p>
        </div>
      )}

      {/* Contradiction rule reconfirmation banner */}
      {session.contradictionNoticeRuleIds.length > 0 && (
        <div className="emergency-callout" role="alert">
          <p className="emergency-badge-row">
            <IconAlert size={18} />
            <span>{t.companion.contradictionNoticeTitle}</span>
          </p>
          <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
            {t.companion.contradictionNoticeBody}
          </p>
          <ul className="protocol-list">
            {session.contradictionNoticeRuleIds.map((ruleId) => (
              <li key={ruleId}>
                {getLocalizedRuleDescription(locale, ruleId, ruleId)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Explicit Blocked-Branch Safe Response Card */}
      {blockedOutcome && (
        <section className="emergency-callout" aria-labelledby="blocked-branch-heading" role="alert">
          <div className="emergency-badge-row">
            <IconAlert size={20} />
            <h2 id="blocked-branch-heading" className="card-title">
              {t.companion.blockedCardTitle}
            </h2>
          </div>

          <p className="body-copy" style={{ color: 'var(--color-ink)', fontWeight: 600 }}>
            {blockedLocalizedCopy?.blockedSafeGuidance ??
              blockedOutcome.blockedResponse.safeGuidanceText}
          </p>

          <div className="field-group">
            <p className="field-label">{t.companion.blockedLimitationHeading}</p>
            <p className="body-copy">{blockedLimitationText}</p>
          </div>

          {blockedSources.length > 0 && (
            <div className="field-group">
              <p className="field-label">{t.companion.blockedSourcesHeading}</p>
              <ul className="companion-timeline-list">
                {blockedSources.map((src) => (
                  <li key={src.sourceId}>
                    <strong>{src.organization}</strong>: {src.documentTitle} (
                    <Bdi>
                      <a href={src.url} target="_blank" rel="noopener noreferrer">
                        {src.url}
                      </a>
                    </Bdi>
                    )
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="field-hint">{t.companion.blockedContinueHint}</p>

          <div className="companion-action-row">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onUpdateCompanionSession(clearBlockedOutcomeNotice(session))}
            >
              {t.companion.blockedAcknowledgeBtn}
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onNavigate('handoff')}
            >
              <span>{t.companion.openHandoffNowBtn}</span>
              <IconChevronEnd size={18} />
            </button>
          </div>
        </section>
      )}

      {/* Active Protocol Graph Node Card (Never renders blocked unreviewed instructionText) */}
      {!isNodeExecutable ? (
        <section className="emergency-callout" role="alert">
          <h2 className="card-title">{t.companion.blockedCardTitle}</h2>
          <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
            {localizedNode.blockedSafeGuidance ?? currentNode.blockedSafeGuidance ?? emsBannerText}
          </p>
        </section>
      ) : (
        <section className="surface-card section-block" aria-labelledby="active-node-heading">
          <h2 id="active-node-heading" className="section-title">
            {localizedNode.title}
          </h2>

          <div className="field-group">
            <p className="meta-label">{t.companion.instructionHeading}</p>
            <p className="companion-instruction-text">{localizedNode.instructionText}</p>
          </div>

          {localizedNode.suggestedTimerLabel && (
            <p className="companion-timer-note" role="status">
              {t.companion.timerLabelPrefix}: {localizedNode.suggestedTimerLabel}
            </p>
          )}

          <div className="field-group">
            <p className="field-label">{t.companion.rationaleHeading}</p>
            <p className="body-copy">{localizedNode.rationaleText}</p>
          </div>

          {currentMedia && !isImageBroken && (
            <figure className="step-illustration-card">
              <img
                src={currentMedia.imagePath}
                alt={currentMedia.alt[locale]}
                className="step-illustration-img"
                loading="lazy"
                decoding="async"
                onError={() =>
                  setFailedImages((prev) => ({
                    ...prev,
                    [currentMedia.stepId]: true,
                  }))
                }
              />
              <figcaption className="step-illustration-caption">
                <Bdi>{t.guided.illustrationPendingReviewNote}</Bdi>
              </figcaption>
            </figure>
          )}

          {currentMedia && isImageBroken && (
            <div className="step-illustration-fallback">
              <p className="field-hint">{t.guided.illustrationUnavailableFallback}</p>
            </div>
          )}

          {!currentNode.isTerminal && currentNode.options && currentNode.options.length > 0 ? (
            <div className="section-block">
              <div className="field-group">
                <h3 className="card-title">
                  {localizedNode.questionPrompt ?? t.companion.questionHeading}
                </h3>
                <p className="field-hint">{t.companion.actionHintConfirm}</p>
              </div>

              <div className="companion-option-list">
                {currentNode.options.map((option) => {
                  const optCopy = getLocalizedOptionCopy(locale, currentNode.id, option);
                  const isUncertainOption = option.signal === 'uncertain';
                  const isCriticalOption = option.signal === 'critical-red-flag';
                  const isSuggested = pendingSuggestion?.optionId === option.id;

                  const classNames = ['choice-btn'];
                  if (isUncertainOption) {
                    classNames.push('choice-btn--uncertain');
                  }
                  if (isCriticalOption) {
                    classNames.push('choice-btn--urgent-option');
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={classNames.join(' ')}
                      aria-pressed={isSuggested}
                      onClick={() => handleSelectOption(option.id)}
                    >
                      <span className="choice-label">
                        <span className="choice-title">{optCopy.label}</span>
                        {isUncertainOption && !optCopy.uncertaintyNote && (
                          <span className="choice-sub">{t.companion.uncertaintyOptionTag}</span>
                        )}
                        {optCopy.uncertaintyNote && (
                          <span className="choice-sub">{optCopy.uncertaintyNote}</span>
                        )}
                      </span>
                      <IconChevronEnd size={18} />
                    </button>
                  );
                })}
              </div>

              {/* Optional Scoped Free-Text AI Option Mapper & Plain-Language Explainer */}
              <CompanionAiHelperPanel
                key={`${activeTopicId}:${currentNode.id}`}
                graph={graph}
                currentNode={currentNode}
                engineState={session.engineState}
                localizedTitle={localizedNode.title}
                localizedInstruction={localizedNode.instructionText}
                localizedRationale={localizedNode.rationaleText}
                localizedQuestion={localizedNode.questionPrompt}
                isOnline={isOnline}
                aiReadinessSummary={aiReadinessSummary}
                cloudAiConsent={cloudAiConsent}
                onSetCloudAiConsent={onSetCloudAiConsent}
                pendingSuggestion={pendingSuggestion}
                onStageSuggestion={handleStageAiSuggestion}
                onConfirmSuggestion={handleConfirmPendingAi}
                onDismissSuggestion={handleDismissPendingAi}
              />
            </div>
          ) : (
            <div className="section-block">
              <div className="notice-box">
                <p className="field-label">{t.companion.terminalHandoffHeading}</p>
                <p className="body-copy">{t.companion.progressTerminalNote}</p>
                <p className="field-hint">{t.companion.terminalHandoffBody}</p>
                <div className="companion-action-row">
                  <button
                    type="button"
                    className="btn btn--lg btn--primary"
                    onClick={() => onNavigate('handoff')}
                  >
                    <span>{t.guided.prepareHandoffBtn}</span>
                    <IconChevronEnd size={18} />
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={handleRestartTopic}
                  >
                    {t.companion.restartTopicBtn}
                  </button>
                </div>
              </div>

              <CompanionAiHelperPanel
                key={`${activeTopicId}:${currentNode.id}:terminal`}
                graph={graph}
                currentNode={currentNode}
                engineState={session.engineState}
                localizedTitle={localizedNode.title}
                localizedInstruction={localizedNode.instructionText}
                localizedRationale={localizedNode.rationaleText}
                isOnline={isOnline}
                aiReadinessSummary={aiReadinessSummary}
                cloudAiConsent={cloudAiConsent}
                onSetCloudAiConsent={onSetCloudAiConsent}
                pendingSuggestion={null}
                onStageSuggestion={handleStageAiSuggestion}
                onConfirmSuggestion={handleConfirmPendingAi}
                onDismissSuggestion={handleDismissPendingAi}
              />
            </div>
          )}
        </section>
      )}

      {/* Collapsible Full Topic Reference, Session Log, Observation Checklist, and Sources */}
      <details className="companion-details">
        <summary className="companion-details-summary">
          <span>{t.companion.referenceDrawerTitle}</span>
          <IconChevronEnd size={18} className="companion-details-chevron" />
        </summary>

        <div className="companion-details-body">
          <p className="field-hint">{t.companion.referenceDrawerSubtitle}</p>

          {/* Session progress log */}
          <section className="section-block" aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className="card-title">
              {t.companion.timelineHeading}
            </h2>
            {session.timeline.length === 0 ? (
              <p className="field-hint">{t.companion.timelineEmpty}</p>
            ) : (
              <ol className="companion-timeline-list">
                {session.timeline.map((entry, idx) => {
                  const entryGraph = getProtocolGraph(entry.topicId);
                  const entryNode = entryGraph.nodes[entry.nodeId];
                  const entryTitle = entryNode
                    ? getLocalizedNodeCopy(locale, entryNode).title
                    : entry.nodeId;
                  const entryOption = entryNode?.options?.find((opt) => opt.id === entry.optionId);
                  const entryOptionLabel = entryOption
                    ? getLocalizedOptionCopy(locale, entry.nodeId, entryOption).label
                    : entry.optionId;

                  const provenanceLabel = entry.blockedAttemptNodeId
                    ? t.companion.timelineBlockedBadge
                    : entry.confirmationSource === 'ai-suggestion-user-confirmed'
                      ? t.companion.timelineAiConfirmedBadge
                      : t.companion.timelineManualBadge;

                  const timeFormatted = formatReliableClockTime(entry.timestampMs, locale);

                  return (
                    <li key={`${entry.nodeId}-${entry.optionId}-${idx}`}>
                      {timeFormatted && (
                        <span className="field-hint">
                          [<Bdi>{timeFormatted}</Bdi>]{' '}
                        </span>
                      )}
                      <strong>{entryTitle}</strong>: {entryOptionLabel}{' '}
                      <span className="field-hint">({provenanceLabel})</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Static reference overview, danger signs, do-not-do, handover, checklist, and sources */}
          <div className="notice-box" role="note">
            <p className="field-label">{t.guided.guidanceNoticeTitle}</p>
            <p className="body-copy">{t.guided.guidanceNoticeBody}</p>
          </div>

          <section className="emergency-callout" aria-labelledby="ref-safety-heading">
            <div className="emergency-badge-row">
              <IconAlert size={20} />
              <h2 id="ref-safety-heading" className="card-title">
                {t.guided.immediateSafetyHeading}
              </h2>
            </div>
            <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
              {topicMeta.immediateSafety}
            </p>
          </section>

          <div className="protocol-grid">
            <section className="emergency-callout" aria-labelledby="ref-danger-heading">
              <h2 id="ref-danger-heading" className="card-title">
                {t.guided.dangerSignsHeading}
              </h2>
              <ul className="protocol-list">
                {topicMeta.dangerSigns.map((sign) => (
                  <li key={sign}>{sign}</li>
                ))}
              </ul>
            </section>

            <section className="surface-card section-block" aria-labelledby="ref-donot-heading">
              <h2 id="ref-donot-heading" className="card-title">
                {t.guided.doNotDoHeading}
              </h2>
              <ul className="protocol-list">
                {topicMeta.doNotDo.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="surface-card section-block" aria-labelledby="ref-steps-heading">
            <h2 id="ref-steps-heading" className="card-title">
              {t.guided.actionsHeading}
            </h2>
            <ol className="protocol-list">
              {topicMeta.actionSteps.map((stepText) => (
                <li key={stepText}>{stepText}</li>
              ))}
            </ol>
          </section>

          <section className="surface-card--subtle section-block" aria-labelledby="ref-handover-heading">
            <h2 id="ref-handover-heading" className="card-title">
              {t.guided.stopAndHandoverHeading}
            </h2>
            <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
              {topicMeta.stopAndHandover}
            </p>
          </section>

          <section className="surface-card section-block" aria-labelledby="ref-checklist-heading">
            <h2 id="ref-checklist-heading" className="card-title">
              {t.guided.checklistHeading}
            </h2>
            <div className="step-checklist">
              {topicMeta.observationPrompts.map((prompt, index) => {
                const token = makeGuidePromptToken(activeTopicId, index);
                const checked =
                  draft.observedSigns.includes(token) || draft.observedSigns.includes(prompt);
                return (
                  <label key={token} className="check-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePrompt(token)}
                    />
                    <span className="body-copy" style={{ color: 'var(--color-ink)' }}>
                      {prompt}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="surface-card section-block" aria-labelledby="ref-sources-heading">
            <h2 id="ref-sources-heading" className="card-title">
              {t.guided.sourcesHeading}
            </h2>
            <div className="source-cards">
              {sources.map((source) => (
                <dl key={source.url} className="source-entry">
                  <div className="source-row">
                    <dt>{t.guided.sourceOrgLabel}</dt>
                    <dd>{source.organization}</dd>
                  </div>
                  <div className="source-row">
                    <dt>{t.guided.sourceDocLabel}</dt>
                    <dd>{source.documentTitle}</dd>
                  </div>
                  <div className="source-row">
                    <dt>{t.guided.sourceUrlLabel}</dt>
                    <dd>
                      <Bdi>
                        <a href={source.url} target="_blank" rel="noopener noreferrer">
                          {source.url}
                        </a>
                      </Bdi>
                    </dd>
                  </div>
                  <div className="source-row">
                    <dt>{t.guided.sourceAccessedLabel}</dt>
                    <dd>
                      <Bdi>{source.accessDate}</Bdi>
                    </dd>
                  </div>
                </dl>
              ))}
            </div>
          </section>
        </div>
      </details>
    </div>
  );
}
