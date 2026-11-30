import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/useI18n.ts';
import {
  getBrowserSpeechSynthesis,
  inspectSpeechCapability,
  pauseSpeechPlayback,
  resumeSpeechPlayback,
  startSpeechSynthesisPlayback,
  stopSpeechPlayback,
  type SpeechPlaybackStatus,
} from '../lib/speechSynthesis.ts';

interface SpeechReadAloudControlsProps {
  summaryText: string;
  onDarkSurface?: boolean;
}

export function SpeechReadAloudControls({
  summaryText,
  onDarkSurface = false,
}: SpeechReadAloudControlsProps) {
  const { locale, t } = useI18n();
  const [, setVoicesTick] = useState(0);
  const [playbackStatus, setPlaybackStatus] = useState<SpeechPlaybackStatus>('idle');

  useEffect(() => {
    const synth = getBrowserSpeechSynthesis();
    if (!synth || typeof synth.addEventListener !== 'function') {
      return () => {
        stopSpeechPlayback(synth);
      };
    }

    const handleVoicesChanged = () => {
      setVoicesTick((tick) => tick + 1);
    };

    synth.addEventListener('voiceschanged', handleVoicesChanged);
    return () => {
      synth.removeEventListener?.('voiceschanged', handleVoicesChanged);
      stopSpeechPlayback(synth);
    };
  }, []);

  const inspection = inspectSpeechCapability(locale);
  const isReady = inspection.availability === 'ready' && Boolean(summaryText.trim());

  const handlePlay = () => {
    const res = startSpeechSynthesisPlayback({
      text: summaryText,
      locale,
      onStatusChange: setPlaybackStatus,
    });
    if (!res.started) {
      setPlaybackStatus('idle');
    }
  };

  const handlePause = () => {
    if (pauseSpeechPlayback()) {
      setPlaybackStatus('paused');
    }
  };

  const handleResume = () => {
    if (resumeSpeechPlayback()) {
      setPlaybackStatus('speaking');
    }
  };

  const handleStop = () => {
    stopSpeechPlayback();
    setPlaybackStatus('idle');
  };

  const hintStyle = onDarkSurface ? { color: '#C7D4D9' } : undefined;
  const labelStyle = onDarkSurface ? { color: '#FFFFFF' } : undefined;

  let availabilityMessage: string;
  if (inspection.availability === 'ready' && inspection.matchedVoiceName) {
    availabilityMessage = t.handoff.speechControls.voiceReadyNote.replace(
      '{voice}',
      inspection.matchedVoiceName,
    );
  } else if (inspection.availability === 'missing-locale-voice') {
    availabilityMessage = t.handoff.speechControls.missingLocaleVoiceNote;
  } else if (inspection.availability === 'no-voices-loaded') {
    availabilityMessage = t.handoff.speechControls.noVoicesLoadedNote;
  } else {
    availabilityMessage = t.handoff.speechControls.unsupportedNote;
  }

  return (
    <div className="section-block" aria-label={t.handoff.speechControls.heading}>
      <div className="companion-action-row">
        {playbackStatus === 'idle' || playbackStatus === 'error' ? (
          <button
            type="button"
            className="btn btn--teal"
            disabled={!isReady}
            onClick={handlePlay}
          >
            {t.handoff.speechControls.playBtn}
          </button>
        ) : (
          <>
            {inspection.canPauseResume && playbackStatus === 'speaking' && (
              <button type="button" className="btn btn--teal" onClick={handlePause}>
                {t.handoff.speechControls.pauseBtn}
              </button>
            )}
            {inspection.canPauseResume && playbackStatus === 'paused' && (
              <button type="button" className="btn btn--teal" onClick={handleResume}>
                {t.handoff.speechControls.resumeBtn}
              </button>
            )}
            <button type="button" className="btn btn--secondary" onClick={handleStop}>
              {t.handoff.speechControls.stopBtn}
            </button>
          </>
        )}
      </div>

      <p className="field-hint" style={labelStyle ? hintStyle : undefined} role="status">
        {playbackStatus === 'error'
          ? t.handoff.speechControls.playbackErrorNote
          : availabilityMessage}
      </p>
    </div>
  );
}
