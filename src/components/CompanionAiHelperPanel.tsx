import { useEffect, useRef, useState } from 'react';
import { AiStatusIndicator } from './AiStatusIndicator.tsx';
import { CloudAiConsentCheck } from './CloudAiConsentCheck.tsx';
import { IconCheck } from './Icons.tsx';
import { getLocalizedOptionCopy } from '../i18n/protocolCompanion/index.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { PendingAiOptionSuggestion } from '../lib/protocolCompanionSession.ts';
import type { ProtocolSessionEngineState } from '../lib/protocolGraphEngine.ts';
import {
  explainApprovedStep,
  suggestProtocolOption,
  type AiReadinessSummary,
  type CompanionClarificationData,
  type CompanionOptionSuggestionData,
  type CompanionStepExplanationData,
} from '../services/hybridAi.ts';
import type { ProtocolGraph, ProtocolNode } from '../types/protocolGraph.ts';

type AiHelperFeedbackKind =
  | 'offline'
  | 'cloud-consent-required'
  | 'timeout'
  | 'no-match'
  | 'empty'
  | 'error';

interface CompanionAiHelperPanelProps {
  graph: ProtocolGraph;
  currentNode: ProtocolNode;
  engineState: ProtocolSessionEngineState;
  localizedTitle: string;
  localizedInstruction: string;
  localizedRationale: string;
  localizedQuestion?: string;
  isOnline: boolean;
  aiReadinessSummary: AiReadinessSummary;
  cloudAiConsent?: boolean;
  onSetCloudAiConsent?: (allowed: boolean) => void;
  pendingSuggestion: PendingAiOptionSuggestion | null;
  onStageSuggestion: (data: CompanionOptionSuggestionData) => boolean;
  onConfirmSuggestion: () => void;
  onDismissSuggestion: () => void;
}

export function CompanionAiHelperPanel({
  graph,
  currentNode,
  engineState,
  localizedTitle,
  localizedInstruction,
  localizedRationale,
  localizedQuestion,
  isOnline,
  aiReadinessSummary,
  cloudAiConsent = false,
  onSetCloudAiConsent,
  pendingSuggestion,
  onStageSuggestion,
  onConfirmSuggestion,
  onDismissSuggestion,
}: CompanionAiHelperPanelProps) {
  const { locale, t } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [inputText, setInputText] = useState('');
  const [busy, setBusy] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [feedback, setFeedback] = useState<AiHelperFeedbackKind | null>(null);
  const [clarification, setClarification] = useState<CompanionClarificationData | null>(null);
  const [explanation, setExplanation] = useState<CompanionStepExplanationData | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const explainAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      explainAbortRef.current?.abort();
    };
  }, []);

  const hasQuestionOptions = Boolean(
    currentNode.questionId && currentNode.options && currentNode.options.length > 0,
  );

  const handleCancelAi = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
  };

  const handleExplainStep = async () => {
    if (!isOnline && !aiReadinessSummary.isOnDeviceReady) {
      setFeedback('offline');
      return;
    }

    if (!aiReadinessSummary.isOnDeviceReady && !cloudAiConsent) {
      setFeedback('cloud-consent-required');
      return;
    }

    explainAbortRef.current?.abort();
    const controller = new AbortController();
    explainAbortRef.current = controller;

    setExplaining(true);
    setFeedback(null);

    const result = await explainApprovedStep({
      graph,
      currentNode,
      localizedTitle,
      localizedInstruction,
      localizedRationale,
      localizedQuestion,
      locale,
      allowCloudFallback: cloudAiConsent,
      signal: controller.signal,
    });

    if (controller.signal.aborted) {
      return;
    }

    setExplaining(false);

    if (!result.ok) {
      if (result.reason === 'offline') {
        setFeedback('offline');
      } else if (result.reason === 'cloud-consent-required') {
        setFeedback('cloud-consent-required');
      } else if (result.reason === 'timeout') {
        setFeedback('timeout');
      } else if (result.reason === 'rejected-by-validator') {
        setFeedback('no-match');
      } else if (result.reason !== 'aborted') {
        setFeedback('error');
      }
      return;
    }

    setExplanation(result.data);
  };

  const handleSubmit = async () => {
    if (!hasQuestionOptions) {
      return;
    }

    if (!inputText.trim()) {
      setFeedback('empty');
      return;
    }

    if (!isOnline && !aiReadinessSummary.isOnDeviceReady) {
      setFeedback('offline');
      return;
    }

    if (!aiReadinessSummary.isOnDeviceReady && !cloudAiConsent) {
      setFeedback('cloud-consent-required');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setBusy(true);
    setFeedback(null);
    setClarification(null);

    const optionLabels: Record<string, string> = {};
    for (const option of currentNode.options ?? []) {
      optionLabels[option.id] = getLocalizedOptionCopy(locale, currentNode.id, option).label;
    }

    const result = await suggestProtocolOption({
      graph,
      currentNode,
      userExplanation: inputText,
      optionLabels,
      locale,
      engineState,
      nodeInstruction: localizedInstruction,
      questionPrompt: localizedQuestion,
      allowCloudFallback: cloudAiConsent,
      signal: controller.signal,
    });

    if (controller.signal.aborted) {
      return;
    }

    setBusy(false);

    if (!result.ok) {
      if (result.reason === 'offline') {
        setFeedback('offline');
      } else if (result.reason === 'cloud-consent-required') {
        setFeedback('cloud-consent-required');
      } else if (result.reason === 'timeout') {
        setFeedback('timeout');
      } else if (result.reason === 'empty-input') {
        setFeedback('empty');
      } else if (result.reason === 'rejected-by-validator') {
        setFeedback('no-match');
      } else if (result.reason !== 'aborted') {
        setFeedback('error');
      }
      return;
    }

    if (result.kind === 'clarification') {
      onDismissSuggestion();
      setClarification(result.data);
      return;
    }

    const accepted = onStageSuggestion(result.data);
    if (!accepted) {
      setFeedback('no-match');
    }
  };

  const pendingOption = pendingSuggestion
    ? (currentNode.options ?? []).find((opt) => opt.id === pendingSuggestion.optionId)
    : undefined;
  const pendingOptionCopy = pendingOption
    ? getLocalizedOptionCopy(locale, currentNode.id, pendingOption)
    : undefined;

  return (
    <div className="companion-ai-box">
      {onSetCloudAiConsent && (
        <CloudAiConsentCheck
          visible={!aiReadinessSummary.isOnDeviceReady && aiReadinessSummary.canUseCloudOnline}
          checked={cloudAiConsent}
          onChange={(allowed) => {
            onSetCloudAiConsent(allowed);
            if (allowed && feedback === 'cloud-consent-required') {
              setFeedback(null);
            }
          }}
        />
      )}

      <div className="companion-action-row">
        <button
          type="button"
          className="btn btn--secondary"
          disabled={explaining}
          onClick={handleExplainStep}
        >
          {explaining ? t.companion.aiExplainLoadingBtn : t.companion.aiExplainStepBtn}
        </button>

        {hasQuestionOptions && (
          <button
            type="button"
            className="btn btn--secondary"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? t.companion.aiHelperToggleHide : t.companion.aiHelperToggleShow}
          </button>
        )}
      </div>

      {explanation && (
        <div className="notice-box" role="region" aria-live="polite">
          <div className="companion-status-row">
            <span className="field-label">{t.companion.aiExplainTitle}</span>
            <span className="companion-status-tag">
              {explanation.inferenceSource === 'ON_DEVICE'
                ? t.companion.aiHelperSourceOnDevice
                : t.companion.aiHelperSourceCloud}
            </span>
          </div>
          <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
            {explanation.simpleExplanation}
          </p>
          <p className="field-label">{t.companion.aiExplainAskingLabel}</p>
          <p className="body-copy">{explanation.whatIsBeingAsked}</p>
          <div>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setExplanation(null)}
            >
              {t.companion.aiExplainDismissBtn}
            </button>
          </div>
        </div>
      )}

      {!expanded && feedback && (
        <p className="field-hint" role="status">
          {feedback === 'offline'
            ? t.companion.aiHelperOfflineNote
            : feedback === 'cloud-consent-required'
              ? t.companion.aiCloudConsentRequiredNote
              : feedback === 'timeout'
                ? t.companion.aiHelperTimeoutNote
                : feedback === 'no-match'
                  ? t.companion.aiHelperNoMatchNote
                  : t.companion.aiHelperErrorNote}
        </p>
      )}

      {hasQuestionOptions && expanded && (
        <div className="section-block">
          <div className="ai-status-strip">
            <span className="field-label">{t.companion.aiHelperTitle}</span>
            <AiStatusIndicator status={aiReadinessSummary.systemIndicator} />
          </div>

          <p className="field-hint">{t.companion.aiHelperDesc}</p>

          {!isOnline && !aiReadinessSummary.isOnDeviceReady && (
            <p className="field-hint" role="status">
              {t.companion.aiHelperOfflineNote}
            </p>
          )}

          <div className="field-group">
            <label htmlFor="companion-ai-input" className="sr-only">
              {t.companion.aiHelperTitle}
            </label>
            <textarea
              id="companion-ai-input"
              className="text-area"
              style={{ minHeight: '88px' }}
              maxLength={400}
              value={inputText}
              placeholder={t.companion.aiHelperPlaceholder}
              onChange={(e) => {
                setInputText(e.target.value);
                if (feedback) {
                  setFeedback(null);
                }
              }}
            />
          </div>

          <div className="companion-action-row">
            <button
              type="button"
              className="btn btn--secondary"
              disabled={busy}
              onClick={handleSubmit}
            >
              {busy ? t.companion.aiHelperAnalyzingBtn : t.companion.aiHelperSubmitBtn}
            </button>
            {busy && (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={handleCancelAi}
              >
                {t.companion.aiCancelRequestBtn}
              </button>
            )}
          </div>

          {feedback === 'offline' && (
            <p className="field-hint" role="status">
              {t.companion.aiHelperOfflineNote}
            </p>
          )}
          {feedback === 'cloud-consent-required' && (
            <p className="field-hint" role="status">
              {t.companion.aiCloudConsentRequiredNote}
            </p>
          )}
          {feedback === 'timeout' && (
            <p className="field-hint" role="status">
              {t.companion.aiHelperTimeoutNote}
            </p>
          )}
          {feedback === 'no-match' && (
            <p className="field-hint" role="status">
              {t.companion.aiHelperNoMatchNote}
            </p>
          )}
          {feedback === 'empty' && (
            <p className="field-hint" role="status">
              {t.companion.aiHelperEmptyNote}
            </p>
          )}
          {feedback === 'error' && (
            <p className="field-hint" role="status">
              {t.companion.aiHelperErrorNote}
            </p>
          )}

          {clarification && (
            <div className="notice-box" role="region" aria-live="polite">
              <div className="companion-status-row">
                <span className="field-label">{t.companion.aiClarificationTitle}</span>
                <span className="companion-status-tag">
                  {clarification.inferenceSource === 'ON_DEVICE'
                    ? t.companion.aiHelperSourceOnDevice
                    : t.companion.aiHelperSourceCloud}
                </span>
              </div>
              <p className="body-copy" style={{ color: 'var(--color-ink)', fontWeight: 600 }}>
                {clarification.clarificationPrompt}
              </p>
              <p className="field-hint">{t.companion.aiClarificationHint}</p>
            </div>
          )}

          {pendingSuggestion && pendingOptionCopy && (
            <div className="notice-box" role="region" aria-live="polite">
              <div className="companion-status-row">
                <span className="field-label">{t.companion.aiHelperSuggestionTitle}</span>
                <span className="companion-status-tag">
                  {pendingSuggestion.inferenceSource === 'ON_DEVICE'
                    ? t.companion.aiHelperSourceOnDevice
                    : t.companion.aiHelperSourceCloud}
                </span>
                <span className="companion-status-tag">
                  {t.companion.aiHelperConfidence[pendingSuggestion.confidence]}
                </span>
              </div>

              <p className="body-copy" style={{ color: 'var(--color-ink)', fontWeight: 600 }}>
                {pendingOptionCopy.label}
              </p>
              <p className="field-hint">{t.companion.aiHelperSuggestionWarning}</p>

              <div className="companion-action-row">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={onConfirmSuggestion}
                >
                  <IconCheck size={18} />
                  <span>{t.companion.aiHelperConfirmBtn}</span>
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={onDismissSuggestion}
                >
                  {t.companion.aiHelperDismissBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
