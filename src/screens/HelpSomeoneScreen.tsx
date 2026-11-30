import { useState } from 'react';
import { EmergencyCallStrip } from '../components/EmergencyCallStrip.tsx';
import { IconAlert, IconCheck, IconChevronEnd } from '../components/Icons.tsx';
import { ScreenHeader } from '../components/ScreenHeader.tsx';
import { useI18n } from '../i18n/useI18n.ts';
import type {
  BreathingStatus,
  IncidentDraft,
  ResponsivenessStatus,
  ScreenId,
  TopicId,
} from '../types/app.ts';
import { makeObservedOptionToken, makeOnsetPresetToken } from '../utils/draftTokens.ts';
import { formatStepLabel } from '../utils/handoffSummary.ts';

interface HelpSomeoneScreenProps {
  draft: IncidentDraft;
  localEmergencyNumber?: string;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onUpdateDraft: (updater: (prev: IncidentDraft) => IncidentDraft) => void;
  onOpenGuidance: (topicId: TopicId) => void;
}

export function HelpSomeoneScreen({
  draft,
  localEmergencyNumber = '',
  onBack,
  onNavigate,
  onUpdateDraft,
  onOpenGuidance,
}: HelpSomeoneScreenProps) {
  const { t } = useI18n();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [sceneChecked, setSceneChecked] = useState(false);

  const needsImmediateCall =
    draft.responsiveness === 'unresponsive' || draft.normalBreathing === 'abnormal';

  const handleBackStep = () => {
    if (step > 1) {
      setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
    } else {
      onBack();
    }
  };

  const setResponsiveness = (responsiveness: ResponsivenessStatus) => {
    onUpdateDraft((prev) => ({
      ...prev,
      subject: 'someone',
      responsiveness,
      topicId:
        responsiveness === 'unresponsive'
          ? 'unresponsive'
          : prev.topicId === 'unresponsive'
            ? null
            : prev.topicId,
      customSummary: null,
    }));
  };

  const setBreathing = (normalBreathing: BreathingStatus) => {
    onUpdateDraft((prev) => ({
      ...prev,
      subject: 'someone',
      normalBreathing,
      topicId:
        normalBreathing === 'abnormal' && !prev.topicId
          ? 'breathing-difficulty'
          : prev.topicId,
      customSummary: null,
    }));
  };

  const toggleObserved = (optionId: string) => {
    const mappedTopic: Record<string, TopicId | undefined> = {
      bleeding: 'severe-bleeding',
      choking: 'choking',
      burn: 'burns',
      allergy: 'allergic-reaction',
      collapse: 'fainting',
    };

    const token = makeObservedOptionToken(optionId);
    onUpdateDraft((prev) => {
      const exists = prev.observedSigns.includes(token);
      const nextObserved = exists
        ? prev.observedSigns.filter((item) => item !== token)
        : [...prev.observedSigns, token];
      const nextTopic = prev.topicId ?? mappedTopic[optionId] ?? null;

      return {
        ...prev,
        subject: 'someone',
        observedSigns: nextObserved,
        topicId: nextTopic,
        customSummary: null,
      };
    });
  };

  const handleOpenGuidanceStep = () => {
    if (draft.topicId) {
      onOpenGuidance(draft.topicId);
      return;
    }
    if (draft.responsiveness === 'unresponsive') {
      onOpenGuidance('unresponsive');
      return;
    }
    onNavigate('library');
  };

  return (
    <div className="flow-container">
      <ScreenHeader
        title={t.helpSomeone.title}
        subtitle={t.helpSomeone.subtitle}
        onBack={handleBackStep}
        onNavigate={onNavigate}
      />

      <EmergencyCallStrip
        localEmergencyNumber={localEmergencyNumber}
        urgent={needsImmediateCall}
        onNavigateSettings={() => onNavigate('settings')}
      />

      <div className="progress-track">
        <div className="progress-meta">
          <span>{formatStepLabel(t.common.stepOf, step, 4)}</span>
          <span>{t.helpSomeone.stepTitles[step - 1]}</span>
        </div>
        <div
          className="progress-bar-bg"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={4}
        >
          <div className="progress-bar-fill" style={{ inlineSize: `${(step / 4) * 100}%` }} />
        </div>
      </div>

      {needsImmediateCall && (
        <div className="emergency-callout" role="alert">
          <div className="emergency-badge-row">
            <IconAlert size={20} />
            <span>{t.helpSomeone.urgentAlertTitle}</span>
          </div>
          <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
            {t.helpSomeone.urgentAlertBody}
          </p>
        </div>
      )}

      {step === 1 && (
        <section className="surface-card section-block" aria-labelledby="someone-step-1">
          <h2 id="someone-step-1" className="card-title">
            {t.helpSomeone.safetyPrompt}
          </h2>
          <p className="body-copy">{t.helpSomeone.safetyHint}</p>
          <label className="check-row">
            <input
              type="checkbox"
              checked={sceneChecked}
              onChange={(e) => setSceneChecked(e.target.checked)}
            />
            <span className="choice-title">{t.helpSomeone.safetyConfirmLabel}</span>
          </label>
        </section>
      )}

      {step === 2 && (
        <section className="surface-card section-block" aria-labelledby="someone-step-2">
          <h2 id="someone-step-2" className="card-title">
            {t.helpSomeone.responsivePrompt}
          </h2>
          <div className="choice-grid">
            <button
              type="button"
              className="choice-btn"
              aria-pressed={draft.responsiveness === 'responsive'}
              onClick={() => setResponsiveness('responsive')}
            >
              <span className="choice-title">{t.helpSomeone.responsiveYes}</span>
              {draft.responsiveness === 'responsive' && <IconCheck size={20} />}
            </button>
            <button
              type="button"
              className="choice-btn choice-btn--urgent"
              aria-pressed={draft.responsiveness === 'unresponsive'}
              onClick={() => setResponsiveness('unresponsive')}
            >
              <span className="choice-title">{t.helpSomeone.responsiveNo}</span>
              {draft.responsiveness === 'unresponsive' && <IconCheck size={20} />}
            </button>
            <button
              type="button"
              className="choice-btn"
              aria-pressed={draft.responsiveness === 'unknown'}
              onClick={() => setResponsiveness('unknown')}
            >
              <span className="choice-title">{t.helpSomeone.responsiveUnsure}</span>
              {draft.responsiveness === 'unknown' && <IconCheck size={20} />}
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="surface-card section-block" aria-labelledby="someone-step-3">
          <h2 id="someone-step-3" className="card-title">
            {t.helpSomeone.breathingPrompt}
          </h2>
          <div className="choice-grid">
            <button
              type="button"
              className="choice-btn"
              aria-pressed={draft.normalBreathing === 'normal'}
              onClick={() => setBreathing('normal')}
            >
              <span className="choice-title">{t.helpSomeone.breathingNormal}</span>
              {draft.normalBreathing === 'normal' && <IconCheck size={20} />}
            </button>
            <button
              type="button"
              className="choice-btn choice-btn--urgent"
              aria-pressed={draft.normalBreathing === 'abnormal'}
              onClick={() => setBreathing('abnormal')}
            >
              <span className="choice-title">{t.helpSomeone.breathingAbnormal}</span>
              {draft.normalBreathing === 'abnormal' && <IconCheck size={20} />}
            </button>
            <button
              type="button"
              className="choice-btn"
              aria-pressed={draft.normalBreathing === 'unknown'}
              onClick={() => setBreathing('unknown')}
            >
              <span className="choice-title">{t.helpSomeone.breathingUnsure}</span>
              {draft.normalBreathing === 'unknown' && <IconCheck size={20} />}
            </button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="surface-card section-block" aria-labelledby="someone-step-4">
          <h2 id="someone-step-4" className="card-title">
            {t.helpSomeone.observedPrompt}
          </h2>
          <div className="choice-grid">
            {t.helpSomeone.observedOptions.map((option) => {
              const selected = draft.observedSigns.includes(makeObservedOptionToken(option.id));
              return (
                <button
                  key={option.id}
                  type="button"
                  className="choice-btn"
                  aria-pressed={selected}
                  onClick={() => toggleObserved(option.id)}
                >
                  <span className="choice-title">{option.label}</span>
                  {selected && <IconCheck size={20} />}
                </button>
              );
            })}
          </div>

          <div className="field-group">
            <span className="field-label">{t.helpSomeone.onsetPrompt}</span>
            <div className="segmented-row">
              {t.helpSomeone.onsetPresets.map((preset, index) => {
                const token = makeOnsetPresetToken(index);
                return (
                  <button
                    key={token || preset}
                    type="button"
                    className="segment-btn"
                    aria-pressed={draft.incidentTime === token || draft.incidentTime === preset}
                    onClick={() =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        incidentTime: token || preset,
                        customSummary: null,
                      }))
                    }
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <div className="flow-footer-nav">
        <button type="button" className="btn btn--lg btn--secondary" onClick={handleBackStep}>
          {t.common.previousStep}
        </button>

        <div className="screen-topbar-actions">
          {step < 4 ? (
            <button
              type="button"
              className="btn btn--lg btn--primary"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
            >
              <span>{t.common.nextStep}</span>
              <IconChevronEnd size={18} />
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn--lg btn--secondary"
                onClick={handleOpenGuidanceStep}
              >
                {t.helpSomeone.finishToGuidance}
              </button>
              <button
                type="button"
                className="btn btn--lg btn--primary"
                onClick={() => onNavigate('handoff')}
              >
                <span>{t.helpSomeone.finishToHandoff}</span>
                <IconChevronEnd size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
