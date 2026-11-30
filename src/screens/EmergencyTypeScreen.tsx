import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AiStatusIndicator,
  LocalGuidanceIndicator,
  PlatformCapabilityIndicator,
} from '../components/AiStatusIndicator.tsx';
import { CloudAiConsentCheck } from '../components/CloudAiConsentCheck.tsx';
import { IconAlert, IconCheck, IconChevronEnd, TopicIcon } from '../components/Icons.tsx';
import { EmergencyCallStrip } from '../components/EmergencyCallStrip.tsx';
import { ScreenHeader } from '../components/ScreenHeader.tsx';
import { TOPICS } from '../data/topics.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { analyzeEmergencyDescription } from '../services/hybridAi.ts';
import type {
  ActualInferenceSource,
  AiReadinessSummary,
  HybridAiResult,
} from '../services/hybridAi.ts';
import type { IncidentDraft, IncidentSubject, ScreenId, SessionAiAssist, TopicId } from '../types/app.ts';

interface EmergencyTypeScreenProps {
  draft: IncidentDraft;
  localEmergencyNumber?: string;
  isOnline: boolean;
  aiReadinessSummary: AiReadinessSummary;
  cloudAiConsent?: boolean;
  onSetCloudAiConsent?: (allowed: boolean) => void;
  onRefreshOnDeviceAi: () => void;
  onOpenAiSetup: () => void;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onUpdateDraft: (updater: (prev: IncidentDraft) => IncidentDraft) => void;
  onSelectTopicForGuidance: (topicId: TopicId) => void;
  onAiInferenceSource: (source: ActualInferenceSource) => void;
  onSetSessionAiAssist: (assist: SessionAiAssist | null) => void;
}

export function EmergencyTypeScreen({
  draft,
  localEmergencyNumber = '',
  isOnline,
  aiReadinessSummary,
  cloudAiConsent = false,
  onSetCloudAiConsent,
  onRefreshOnDeviceAi,
  onOpenAiSetup,
  onBack,
  onNavigate,
  onUpdateDraft,
  onSelectTopicForGuidance,
  onAiInferenceSource,
  onSetSessionAiAssist,
}: EmergencyTypeScreenProps) {
  const { locale, t } = useI18n();
  const [description, setDescription] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [aiResult, setAiResult] = useState<HybridAiResult | null>(null);
  const [aiTopicConfirmed, setAiTopicConfirmed] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    onRefreshOnDeviceAi();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [onRefreshOnDeviceAi]);

  const handleSubjectChange = (subject: IncidentSubject) => {
    onUpdateDraft((prev) => ({
      ...prev,
      subject,
      responsiveness: subject === 'self' ? 'responsive' : prev.responsiveness,
    }));
  };

  const handleTopicPick = (topicId: TopicId) => {
    onUpdateDraft((prev) => ({
      ...prev,
      topicId,
      customSummary: null,
    }));
  };

  const handleAnalyzeSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!aiReadinessSummary.isOnDeviceReady && isOnline && !cloudAiConsent) {
      setAiResult({ ok: false, reason: 'cloud-consent-required' });
      return;
    }

    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsMatching(true);
    setAiResult(null);
    setAiTopicConfirmed(false);

    const result = await analyzeEmergencyDescription({
      description,
      locale,
      allowCloudFallback: cloudAiConsent,
      signal: controller.signal,
    });

    if (abortControllerRef.current !== controller) {
      return;
    }

    setIsMatching(false);
    setAiResult(result);

    if (result.ok) {
      onAiInferenceSource(result.data.inferenceSource);
    }
  };

  const handleConfirmSuggestedTopic = (openGuideAfterConfirm: boolean) => {
    if (!aiResult || !aiResult.ok || aiResult.data.isUncertain || aiResult.data.topicId === 'uncertain') {
      return;
    }
    const { data } = aiResult;
    const confirmedTopicId = data.topicId as TopicId;

    onSetSessionAiAssist(
      data.structuredSummary || data.observedFacts.length > 0
        ? {
            summary: data.structuredSummary,
            facts: data.observedFacts,
          }
        : null,
    );

    onUpdateDraft((prev) => ({
      ...prev,
      topicId: confirmedTopicId,
      customSummary: null,
    }));
    setAiTopicConfirmed(true);

    if (openGuideAfterConfirm) {
      onSelectTopicForGuidance(confirmedTopicId);
    }
  };

  const handleClearAi = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsMatching(false);
    setDescription('');
    setAiResult(null);
    setAiTopicConfirmed(false);
    onSetSessionAiAssist(null);
  };

  return (
    <div className="flow-container">
      <ScreenHeader
        title={t.emergencyType.title}
        subtitle={t.emergencyType.subtitle}
        onBack={onBack}
        onNavigate={onNavigate}
      />

      <EmergencyCallStrip
        localEmergencyNumber={localEmergencyNumber}
        urgent
        statusHeadline={t.emergencyType.callFirstTitle}
        bannerText={t.emergencyType.callFirstBody}
        onNavigateSettings={() => onNavigate('settings')}
      />

      <section className="surface-card section-block" aria-labelledby="who-heading">
        <h2 id="who-heading" className="card-title">
          {t.emergencyType.whoHeading}
        </h2>
        <div className="segmented-row">
          <button
            type="button"
            className="segment-btn"
            aria-pressed={draft.subject === 'self'}
            onClick={() => handleSubjectChange('self')}
          >
            {t.emergencyType.whoSelf}
          </button>
          <button
            type="button"
            className="segment-btn"
            aria-pressed={draft.subject === 'someone'}
            onClick={() => handleSubjectChange('someone')}
          >
            {t.emergencyType.whoSomeone}
          </button>
        </div>
      </section>

      <section className="surface-card section-block" aria-labelledby="ai-triage-heading">
        <div>
          <div className="ai-status-strip">
            <h2 id="ai-triage-heading" className="card-title">
              {t.emergencyType.aiSectionTitle}
            </h2>
            <AiStatusIndicator status={aiReadinessSummary.systemIndicator} />
          </div>
          <div className="ai-status-strip" style={{ marginBlockStart: '0.5rem' }}>
            <PlatformCapabilityIndicator
              platformStatus={aiReadinessSummary.platformCapabilityIndicator}
            />
            <LocalGuidanceIndicator />
          </div>
          <p className="body-copy" style={{ marginBlockStart: '0.35rem' }}>
            {t.emergencyType.aiSectionHint}
          </p>
          {!isOnline && !aiReadinessSummary.isOnDeviceReady && (
            <p className="field-hint" style={{ marginBlockStart: '0.35rem' }}>
              {t.aiPrep.offlineUnavailableTriageNote}
            </p>
          )}
          {isOnline && aiReadinessSummary.onDeviceIndicator === 'download-required' && (
            <div style={{ marginBlockStart: '0.35rem' }}>
              <button
                type="button"
                className="btn btn--ghost"
                style={{ paddingInline: 0 }}
                onClick={onOpenAiSetup}
              >
                {t.aiPrep.title}
              </button>
            </div>
          )}
        </div>

        <form className="section-block" style={{ gap: '1rem' }} onSubmit={handleAnalyzeSubmit}>
          <div className="field-group">
            <label htmlFor="ai-incident-description" className="field-label">
              {t.emergencyType.aiInputLabel} ({t.common.optional})
            </label>
            <textarea
              id="ai-incident-description"
              className="text-area"
              style={{ minHeight: '88px' }}
              maxLength={400}
              value={description}
              placeholder={t.emergencyType.aiInputPlaceholder}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p className="field-hint">{t.emergencyType.aiPrivacyNote}</p>
          </div>

          {onSetCloudAiConsent && (
            <CloudAiConsentCheck
              visible={
                !aiReadinessSummary.isOnDeviceReady && aiReadinessSummary.canUseCloudOnline
              }
              checked={cloudAiConsent}
              onChange={(allowed) => {
                onSetCloudAiConsent(allowed);
                if (allowed && aiResult && !aiResult.ok && aiResult.reason === 'cloud-consent-required') {
                  setAiResult(null);
                }
              }}
            />
          )}

          <div className="segmented-row">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={isMatching || !description.trim()}
              aria-busy={isMatching}
            >
              {isMatching ? t.emergencyType.aiAnalyzingBtn : t.emergencyType.aiAnalyzeBtn}
            </button>

            {(description.length > 0 || aiResult !== null) && (
              <button type="button" className="btn btn--secondary" onClick={handleClearAi}>
                {t.common.clear}
              </button>
            )}
          </div>
        </form>

        {aiResult && !aiResult.ok && (
          <div className="notice-box" role="status" aria-live="polite">
            <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
              {t.emergencyType.aiUnavailableMessages[aiResult.reason]}
            </p>
          </div>
        )}

        {aiResult && aiResult.ok && (
          <div className="notice-box" role="status" aria-live="polite">
            {aiResult.data.urgentEscalationRecommended && (
              <div className="emergency-badge-row">
                <IconAlert size={18} />
                <span>{t.emergencyType.aiEscalationNote}</span>
              </div>
            )}

            {!aiResult.data.isUncertain && aiResult.data.topicId !== 'uncertain' ? (
              <div className="field-group">
                <span className="meta-label">{t.emergencyType.aiMatchedTitle}</span>
                <strong className="card-title">{t.topics[aiResult.data.topicId].title}</strong>
              </div>
            ) : (
              <div className="field-group">
                <strong className="card-title">{t.emergencyType.aiUncertainTitle}</strong>
                <p className="body-copy">{t.emergencyType.aiUncertainBody}</p>
              </div>
            )}

            {aiResult.data.structuredSummary && (
              <div className="field-group">
                <span className="field-label">{t.emergencyType.aiSummaryLabel}</span>
                <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
                  {aiResult.data.structuredSummary}
                </p>
              </div>
            )}

            {aiResult.data.observedFacts.length > 0 && (
              <div className="field-group">
                <span className="field-label">{t.emergencyType.aiObservedLabel}</span>
                <p className="body-copy">{aiResult.data.observedFacts.join(', ')}</p>
              </div>
            )}

            <dl className="handoff-facts-list">
              <div className="fact-tile">
                <dt>{t.emergencyType.aiConfidenceLabel}</dt>
                <dd>{t.emergencyType.aiConfidenceValues[aiResult.data.confidence]}</dd>
              </div>
              <div className="fact-tile">
                <dt>{t.emergencyType.aiSourceLabel}</dt>
                <dd>{t.emergencyType.aiSourceValues[aiResult.data.inferenceSource]}</dd>
              </div>
            </dl>

            {!aiResult.data.isUncertain && aiResult.data.topicId !== 'uncertain' && (
              <div className="section-block">
                <p className="field-hint">
                  {aiTopicConfirmed
                    ? t.emergencyType.aiSuggestionConfirmedNote
                    : t.emergencyType.aiSuggestionPendingNote}
                </p>
                <div className="companion-action-row">
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => handleConfirmSuggestedTopic(true)}
                  >
                    <IconCheck size={18} />
                    <span>{t.emergencyType.aiConfirmAndGuideBtn}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => handleConfirmSuggestedTopic(false)}
                  >
                    {t.emergencyType.aiConfirmTopicBtn}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => {
                      setAiResult(null);
                      setAiTopicConfirmed(false);
                    }}
                  >
                    {t.emergencyType.aiDismissTopicBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="section-block" aria-labelledby="topic-select-heading">
        <h2 id="topic-select-heading" className="section-title">
          {t.emergencyType.selectTopicHeading}
        </h2>
        <div className="choice-grid">
          {TOPICS.map((topic) => {
            const meta = t.topics[topic.id];
            const selected = draft.topicId === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                className={`choice-btn ${topic.urgentByDefault ? 'choice-btn--urgent' : ''}`}
                aria-pressed={selected}
                onClick={() => handleTopicPick(topic.id)}
              >
                <span className="choice-label">
                  <span className="choice-title">{meta.title}</span>
                  <span className="choice-sub">{meta.shortDesc}</span>
                </span>
                {selected ? (
                  <IconCheck size={20} />
                ) : (
                  <TopicIcon topicId={topic.id} size={20} />
                )}
              </button>
            );
          })}

          <button
            type="button"
            className="choice-btn"
            aria-pressed={false}
            onClick={() => onNavigate('handoff')}
          >
            <span className="choice-label">
              <span className="choice-title">{t.emergencyType.otherOptionTitle}</span>
              <span className="choice-sub">{t.emergencyType.otherOptionDesc}</span>
            </span>
            <IconChevronEnd size={20} />
          </button>
        </div>
      </section>

      <div className="flow-footer-nav">
        <button
          type="button"
          className="btn btn--lg btn--secondary"
          onClick={() => onNavigate('handoff')}
        >
          <span>{t.emergencyType.goToHandoff}</span>
        </button>

        <button
          type="button"
          className="btn btn--lg btn--primary"
          disabled={!draft.topicId}
          onClick={() => {
            if (draft.topicId) {
              onSelectTopicForGuidance(draft.topicId);
            }
          }}
        >
          <span>{t.emergencyType.goToGuidance}</span>
          <IconChevronEnd size={18} />
        </button>
      </div>
    </div>
  );
}
