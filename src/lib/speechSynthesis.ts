import type { Locale } from '../types/app.ts';

export interface SpeechVoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export interface SpeechUtteranceLike {
  text: string;
  lang: string;
  rate: number;
  pitch: number;
  voice: SpeechVoiceLike | null;
  onstart: (() => void) | null;
  onpause: (() => void) | null;
  onresume: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
}

export interface SpeechSynthesisRuntimeLike {
  speaking: boolean;
  paused: boolean;
  getVoices: () => readonly SpeechVoiceLike[];
  speak: (utterance: SpeechUtteranceLike) => void;
  pause?: () => void;
  resume?: () => void;
  cancel: () => void;
  addEventListener?: (type: 'voiceschanged', listener: () => void) => void;
  removeEventListener?: (type: 'voiceschanged', listener: () => void) => void;
}

export type SpeechVoiceAvailability =
  | 'ready'
  | 'missing-locale-voice'
  | 'no-voices-loaded'
  | 'unsupported';

export type SpeechPlaybackStatus = 'idle' | 'speaking' | 'paused' | 'error';

export interface SpeechVoiceInspection {
  availability: SpeechVoiceAvailability;
  matchedVoice: SpeechVoiceLike | null;
  matchedVoiceName: string | null;
  matchedVoiceLang: string | null;
  canPauseResume: boolean;
  totalVoicesCount: number;
}

export function getBrowserSpeechSynthesis(): SpeechSynthesisRuntimeLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    speechSynthesis?: SpeechSynthesisRuntimeLike;
    SpeechSynthesisUtterance?: unknown;
  };
  if (!win.speechSynthesis || typeof win.SpeechSynthesisUtterance !== 'function') {
    return null;
  }
  if (
    typeof win.speechSynthesis.getVoices !== 'function' ||
    typeof win.speechSynthesis.speak !== 'function' ||
    typeof win.speechSynthesis.cancel !== 'function'
  ) {
    return null;
  }
  return win.speechSynthesis;
}

export function createBrowserUtterance(text: string): SpeechUtteranceLike | null {
  if (typeof window === 'undefined' || typeof SpeechSynthesisUtterance !== 'function') {
    return null;
  }
  return new SpeechSynthesisUtterance(text) as unknown as SpeechUtteranceLike;
}

function normalizeBcp47Prefix(lang: string): string {
  return lang.trim().toLowerCase().replace(/_/g, '-');
}

export function doesVoiceMatchLocale(voiceLang: string, locale: Locale): boolean {
  const normalized = normalizeBcp47Prefix(voiceLang);
  return normalized === locale || normalized.startsWith(`${locale}-`);
}

/**
 * Selects the best available system voice for the active UI locale.
 * Never falls back silently to a different language voice.
 */
export function selectMatchingSystemVoice(
  voices: readonly SpeechVoiceLike[],
  locale: Locale,
): SpeechVoiceLike | null {
  const candidates = voices.filter((voice) => doesVoiceMatchLocale(voice.lang, locale));
  if (candidates.length === 0) {
    return null;
  }

  const sorted = [...candidates].sort((a, b) => {
    const aExact = normalizeBcp47Prefix(a.lang) === locale ? 1 : 0;
    const bExact = normalizeBcp47Prefix(b.lang) === locale ? 1 : 0;
    const aLocal = a.localService ? 1 : 0;
    const bLocal = b.localService ? 1 : 0;
    const aDefault = a.default ? 1 : 0;
    const bDefault = b.default ? 1 : 0;
    return bLocal + bDefault * 0.5 + bExact * 0.25 - (aLocal + aDefault * 0.5 + aExact * 0.25);
  });

  return sorted[0] ?? null;
}

/**
 * Truthfully inspects browser speech synthesis readiness for a target locale.
 * Reports 'unsupported', 'no-voices-loaded', 'missing-locale-voice', or 'ready'.
 */
export function inspectSpeechCapability(
  locale: Locale,
  synth: SpeechSynthesisRuntimeLike | null = getBrowserSpeechSynthesis(),
): SpeechVoiceInspection {
  if (!synth) {
    return {
      availability: 'unsupported',
      matchedVoice: null,
      matchedVoiceName: null,
      matchedVoiceLang: null,
      canPauseResume: false,
      totalVoicesCount: 0,
    };
  }

  let voices: readonly SpeechVoiceLike[] = [];
  try {
    voices = synth.getVoices() ?? [];
  } catch {
    voices = [];
  }

  const canPauseResume = typeof synth.pause === 'function' && typeof synth.resume === 'function';

  if (voices.length === 0) {
    return {
      availability: 'no-voices-loaded',
      matchedVoice: null,
      matchedVoiceName: null,
      matchedVoiceLang: null,
      canPauseResume,
      totalVoicesCount: 0,
    };
  }

  const matchedVoice = selectMatchingSystemVoice(voices, locale);
  if (!matchedVoice) {
    return {
      availability: 'missing-locale-voice',
      matchedVoice: null,
      matchedVoiceName: null,
      matchedVoiceLang: null,
      canPauseResume,
      totalVoicesCount: voices.length,
    };
  }

  return {
    availability: 'ready',
    matchedVoice,
    matchedVoiceName: matchedVoice.name,
    matchedVoiceLang: matchedVoice.lang,
    canPauseResume,
    totalVoicesCount: voices.length,
  };
}

export function startSpeechSynthesisPlayback(params: {
  text: string;
  locale: Locale;
  synth?: SpeechSynthesisRuntimeLike | null;
  createUtterance?: (text: string) => SpeechUtteranceLike | null;
  onStatusChange: (status: SpeechPlaybackStatus) => void;
}): { started: boolean; reason?: SpeechVoiceAvailability | 'empty-text' | 'utterance-unavailable' } {
  const cleanedText = params.text.trim();
  if (!cleanedText) {
    return { started: false, reason: 'empty-text' };
  }

  const synth = params.synth ?? getBrowserSpeechSynthesis();
  const inspection = inspectSpeechCapability(params.locale, synth);
  if (inspection.availability !== 'ready' || !inspection.matchedVoice || !synth) {
    return { started: false, reason: inspection.availability };
  }

  const factory = params.createUtterance ?? createBrowserUtterance;
  const utterance = factory(cleanedText);
  if (!utterance) {
    return { started: false, reason: 'utterance-unavailable' };
  }

  try {
    synth.cancel();
  } catch {
    // Ignore pre-cancel errors on idle engines.
  }

  utterance.voice = inspection.matchedVoice;
  utterance.lang = inspection.matchedVoice.lang;
  utterance.rate = 0.96;
  utterance.pitch = 1;

  utterance.onstart = () => params.onStatusChange('speaking');
  utterance.onpause = () => params.onStatusChange('paused');
  utterance.onresume = () => params.onStatusChange('speaking');
  utterance.onend = () => params.onStatusChange('idle');
  utterance.onerror = (event) => {
    const err = event?.error?.toLowerCase();
    if (err === 'canceled' || err === 'interrupted') {
      params.onStatusChange('idle');
      return;
    }
    params.onStatusChange('error');
  };

  try {
    params.onStatusChange('speaking');
    synth.speak(utterance);
    return { started: true };
  } catch {
    params.onStatusChange('error');
    return { started: false, reason: 'utterance-unavailable' };
  }
}

export function pauseSpeechPlayback(
  synth: SpeechSynthesisRuntimeLike | null = getBrowserSpeechSynthesis(),
): boolean {
  if (!synth || typeof synth.pause !== 'function') {
    return false;
  }
  try {
    synth.pause();
    return true;
  } catch {
    return false;
  }
}

export function resumeSpeechPlayback(
  synth: SpeechSynthesisRuntimeLike | null = getBrowserSpeechSynthesis(),
): boolean {
  if (!synth || typeof synth.resume !== 'function') {
    return false;
  }
  try {
    synth.resume();
    return true;
  } catch {
    return false;
  }
}

export function stopSpeechPlayback(
  synth: SpeechSynthesisRuntimeLike | null = getBrowserSpeechSynthesis(),
): void {
  if (!synth) {
    return;
  }
  try {
    synth.cancel();
  } catch {
    // Ignore speech cancel cleanup errors.
  }
}
