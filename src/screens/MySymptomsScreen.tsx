import { useState } from 'react';
import { EmergencyCallStrip } from '../components/EmergencyCallStrip.tsx';
import { IconAlert, IconCheck, IconChevronEnd } from '../components/Icons.tsx';
import { ScreenHeader } from '../components/ScreenHeader.tsx';
import { TOPICS } from '../data/topics.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { BreathingStatus, IncidentDraft, ScreenId, TopicId } from '../types/app.ts';
import { makeOnsetPresetToken, makeRedFlagToken } from '../utils/draftTokens.ts';
import { formatStepLabel } from '../utils/handoffSummary.ts';

interface MySymptomsScreenProps {
  draft: IncidentDraft;
  localEmergencyNumber?: string;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onUpdateDraft: (updater: (prev: IncidentDraft) => IncidentDraft) => void;
  onOpenGuidance: (topicId: TopicId) => void;
}

export function MySymptomsScreen({
  draft,
  localEmergencyNumber = '',
  onBack,
  onNavigate,
  onUpdateDraft,
  onOpenGuidance,
}: MySymptomsScreenProps) {
  const { t } = useI18n();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const selfTopics = TOPICS.filter((item) => item.id !== 'unresponsive');
  const hasUrgentRedFlag = draft.observedSigns.length > 0 || draft.normalBreathing === 'abnormal';
  const selectedTopicId = draft.topicId;

  const toggleSign = (optionId: string) => {
    const token = makeRedFlagToken(optionId);
    onUpdateDraft((prev) => {
      const exists = prev.observedSigns.includes(token);
      return {
        ...prev,
        subject: 'self',
        responsiveness: 'responsive',
        observedSigns: exists
          ? prev.observedSigns.filter((s) => s !== token)
          : [...prev.observedSigns, token],
        customSummary: null,
      };
    });
  };

  const setBreathing = (normalBreathing: BreathingStatus) => {
    onUpdateDraft((prev) => ({
      ...prev,
      subject: 'self',
      responsiveness: 'responsive',
      normalBreathing,
      customSummary: null,
    }));
  };

  const handleBackStep = () => {
    if (step > 1) {
      setStep((s) => (s - 1) as 1 | 2 | 3);
    } else {
      onBack();
    }
  };

  return (
    <div className="flow-container">
      <ScreenHeader
        title={t.mySymptoms.title}
        subtitle={t.mySymptoms.subtitle}
        onBack={handleBackStep}
        onNavigate={onNavigate}
      />

      <EmergencyCallStrip
        localEmergencyNumber={localEmergencyNumber}
        urgent={hasUrgentRedFlag}
        onNavigateSettings={() => onNavigate('settings')}
      />

      <div className="progress-track">
        <div className="progress-meta">
          <span>{formatStepLabel(t.common.stepOf, step, 3)}</span>
          <span>{t.mySymptoms.stepTitles[step - 1]}</span>
        </div>
        <div
          className="progress-bar-bg"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={3}
        >
          <div className="progress-bar-fill" style={{ inlineSize: `${(step / 3) * 100}%` }} />
        </div>
      </div>

      {hasUrgentRedFlag && (
        <div className="emergency-callout" role="alert">
          <div className="emergency-badge-row">
            <IconAlert size={20} />
            <span>{t.mySymptoms.urgentAlertTitle}</span>
          </div>
          <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
            {t.mySymptoms.urgentAlertBody}
          </p>
        </div>
      )}

      {step === 1 && (
        <section className="surface-card section-block" aria-labelledby="self-step-1">
          <h2 id="self-step-1" className="card-title">
            {t.mySymptoms.symptomPrompt}
          </h2>
          <div className="choice-grid">
            {selfTopics.map((topic) => {
              const meta = t.topics[topic.id];
              const selected = draft.topicId === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  className="choice-btn"
                  aria-pressed={selected}
                  onClick={() =>
                    onUpdateDraft((prev) => ({
                      ...prev,
                      subject: 'self',
                      responsiveness: 'responsive',
                      topicId: topic.id,
                      customSummary: null,
                    }))
                  }
                >
                  <span className="choice-label">
                    <span className="choice-title">{meta.title}</span>
                    <span className="choice-sub">{meta.shortDesc}</span>
                  </span>
                  {selected && <IconCheck size={20} />}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="surface-card section-block" aria-labelledby="self-step-2">
          <h2 id="self-step-2" className="card-title">
            {t.mySymptoms.redFlagsPrompt}
          </h2>
          <div className="choice-grid choice-grid--single">
            {t.mySymptoms.redFlagOptions.map((option) => {
              const selected = draft.observedSigns.includes(makeRedFlagToken(option.id));
              return (
                <button
                  key={option.id}
                  type="button"
                  className="choice-btn choice-btn--urgent"
                  aria-pressed={selected}
                  onClick={() => toggleSign(option.id)}
                >
                  <span className="choice-title">{option.label}</span>
                  {selected && <IconCheck size={20} />}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="surface-card section-block" aria-labelledby="self-step-3">
          <h2 id="self-step-3" className="card-title">
            {t.mySymptoms.breathingPrompt}
          </h2>
          <div className="choice-grid">
            <button
              type="button"
              className="choice-btn"
              aria-pressed={draft.normalBreathing === 'normal'}
              onClick={() => setBreathing('normal')}
            >
              <span className="choice-title">{t.mySymptoms.breathingNormal}</span>
              {draft.normalBreathing === 'normal' && <IconCheck size={20} />}
            </button>
            <button
              type="button"
              className="choice-btn choice-btn--urgent"
              aria-pressed={draft.normalBreathing === 'abnormal'}
              onClick={() => setBreathing('abnormal')}
            >
              <span className="choice-title">{t.mySymptoms.breathingAbnormal}</span>
              {draft.normalBreathing === 'abnormal' && <IconCheck size={20} />}
            </button>
            <button
              type="button"
              className="choice-btn"
              aria-pressed={draft.normalBreathing === 'unknown'}
              onClick={() => setBreathing('unknown')}
            >
              <span className="choice-title">{t.mySymptoms.breathingUnsure}</span>
              {draft.normalBreathing === 'unknown' && <IconCheck size={20} />}
            </button>
          </div>

          <div className="field-group">
            <span className="field-label">{t.mySymptoms.onsetPrompt}</span>
            <div className="segmented-row">
              {t.mySymptoms.onsetPresets.map((preset, index) => {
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

          <div className="field-group">
            <label htmlFor="self-notes" className="field-label">
              {t.mySymptoms.notesLabel} ({t.common.optional})
            </label>
            <textarea
              id="self-notes"
              className="text-area"
              style={{ minHeight: '96px' }}
              value={draft.notes}
              placeholder={t.mySymptoms.notesPlaceholder}
              onChange={(e) =>
                onUpdateDraft((prev) => ({
                  ...prev,
                  notes: e.target.value,
                  customSummary: null,
                }))
              }
            />
          </div>
        </section>
      )}

      <div className="flow-footer-nav">
        <button type="button" className="btn btn--lg btn--secondary" onClick={handleBackStep}>
          {t.common.previousStep}
        </button>

        <div className="screen-topbar-actions">
          {step < 3 ? (
            <button
              type="button"
              className="btn btn--lg btn--primary"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
            >
              <span>{t.common.nextStep}</span>
              <IconChevronEnd size={18} />
            </button>
          ) : (
            <>
              {selectedTopicId && (
                <button
                  type="button"
                  className="btn btn--lg btn--secondary"
                  onClick={() => onOpenGuidance(selectedTopicId)}
                >
                  {t.mySymptoms.finishToGuidance}
                </button>
              )}
              <button
                type="button"
                className="btn btn--lg btn--primary"
                onClick={() => onNavigate('handoff')}
              >
                <span>{t.mySymptoms.finishToHandoff}</span>
                <IconChevronEnd size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
