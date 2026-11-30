import { TOPICS } from '../data/topics.ts';
import type {
  BreathingStatus,
  IncidentDraft,
  IncidentSubject,
  ResponsivenessStatus,
  TopicId,
} from '../types/app.ts';

/**
 * IncidentDraft fields (`whatHappened`, `observedSigns`, `responsiveness`,
 * `normalBreathing`, `incidentTime`, `notes`, `customSummary`) may contain
 * sensitive health information and must be treated as sensitive local data.
 *
 * Retention policy: when enabled by the user, drafts are kept on this device
 * only and expire automatically 4 hours after the last update.
 * GPS coordinates, manual addresses, phone numbers, caller profile/medical
 * notes, AI prompts, and AI responses are never stored here.
 */
export const DRAFT_RETENTION_HOURS = 4;
const DRAFT_TTL_MS = DRAFT_RETENTION_HOURS * 60 * 60 * 1000;

const LEGACY_DRAFT_STORAGE_KEY = 'resq-ai:incident-draft:v1';
const DRAFT_STORAGE_KEY = 'resq-ai:incident-draft:v2';
const PREFERENCE_STORAGE_KEY = 'resq-ai:draft-persistence-enabled';
const DRAFT_SCHEMA_VERSION = 2;

const MAX_RAW_BYTES = 32_768;
const MAX_SHORT_TEXT = 120;
const MAX_LONG_TEXT = 2000;
const MAX_SUMMARY_TEXT = 4000;
const MAX_SIGNS = 24;
const FUTURE_CLOCK_SKEW_MS = 60_000;

const VALID_SUBJECTS = new Set<IncidentSubject>(['unknown', 'self', 'someone']);
const VALID_RESPONSIVENESS = new Set<ResponsivenessStatus>([
  'unknown',
  'responsive',
  'unresponsive',
]);
const VALID_BREATHING = new Set<BreathingStatus>(['unknown', 'normal', 'abnormal']);
const VALID_TOPIC_IDS = new Set<TopicId>(TOPICS.map((topic) => topic.id));

interface StoredDraftEnvelope {
  version: number;
  savedAt: number;
  draft: unknown;
}

export interface LoadedIncidentDraft {
  draft: IncidentDraft;
  hasSavedDraft: boolean;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.length <= maxLength ? value : value.slice(0, maxLength);
}

function sanitizeObservedSigns(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') {
      continue;
    }
    const normalized = item.trim().slice(0, MAX_SHORT_TEXT);
    if (!normalized || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    cleaned.push(normalized);
    if (cleaned.length >= MAX_SIGNS) {
      break;
    }
  }
  return cleaned;
}

function validateIncidentDraft(raw: unknown): IncidentDraft | null {
  if (!isPlainRecord(raw)) {
    return null;
  }

  const subject =
    typeof raw.subject === 'string' && VALID_SUBJECTS.has(raw.subject as IncidentSubject)
      ? (raw.subject as IncidentSubject)
      : 'unknown';

  const topicId =
    raw.topicId === null
      ? null
      : typeof raw.topicId === 'string' && VALID_TOPIC_IDS.has(raw.topicId as TopicId)
        ? (raw.topicId as TopicId)
        : null;

  const responsiveness =
    typeof raw.responsiveness === 'string' &&
    VALID_RESPONSIVENESS.has(raw.responsiveness as ResponsivenessStatus)
      ? (raw.responsiveness as ResponsivenessStatus)
      : 'unknown';

  const normalBreathing =
    typeof raw.normalBreathing === 'string' &&
    VALID_BREATHING.has(raw.normalBreathing as BreathingStatus)
      ? (raw.normalBreathing as BreathingStatus)
      : 'unknown';

  const customSummary =
    typeof raw.customSummary === 'string' && raw.customSummary.trim().length > 0
      ? sanitizeString(raw.customSummary, MAX_SUMMARY_TEXT)
      : null;

  return {
    subject,
    topicId,
    whatHappened: sanitizeString(raw.whatHappened, MAX_LONG_TEXT),
    observedSigns: sanitizeObservedSigns(raw.observedSigns),
    responsiveness,
    normalBreathing,
    incidentTime: sanitizeString(raw.incidentTime, MAX_SHORT_TEXT),
    notes: sanitizeString(raw.notes, MAX_LONG_TEXT),
    customSummary,
  };
}

function removeLegacyDraftKey(): void {
  try {
    window.localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore restricted storage environments.
  }
}

function isTimestampValid(savedAt: unknown, nowMs: number): savedAt is number {
  if (typeof savedAt !== 'number' || !Number.isFinite(savedAt)) {
    return false;
  }
  if (savedAt > nowMs + FUTURE_CLOCK_SKEW_MS) {
    return false;
  }
  return nowMs - savedAt <= DRAFT_TTL_MS;
}

export function hasDraftContent(draft: IncidentDraft): boolean {
  return (
    draft.subject !== 'unknown' ||
    draft.topicId !== null ||
    draft.whatHappened.trim().length > 0 ||
    draft.observedSigns.length > 0 ||
    draft.responsiveness !== 'unknown' ||
    draft.normalBreathing !== 'unknown' ||
    draft.incidentTime.trim().length > 0 ||
    draft.notes.trim().length > 0 ||
    draft.customSummary !== null
  );
}

export function isDraftStorageAvailable(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const probeKey = 'resq-ai:storage-probe';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function isDraftPersistenceEnabled(): boolean {
  if (!isDraftStorageAvailable()) {
    return false;
  }
  try {
    return window.localStorage.getItem(PREFERENCE_STORAGE_KEY) !== 'false';
  } catch {
    return false;
  }
}

export function setDraftPersistenceEnabled(enabled: boolean): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  if (!enabled) {
    clearSavedIncidentDraft();
  }
  try {
    window.localStorage.setItem(PREFERENCE_STORAGE_KEY, enabled ? 'true' : 'false');
    return true;
  } catch {
    return false;
  }
}

export function clearSavedIncidentDraft(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted environments.
  }
}

export function loadSavedIncidentDraft(fallback: IncidentDraft): LoadedIncidentDraft {
  if (typeof window === 'undefined') {
    return { draft: fallback, hasSavedDraft: false };
  }

  removeLegacyDraftKey();

  if (!isDraftPersistenceEnabled()) {
    clearSavedIncidentDraft();
    return { draft: fallback, hasSavedDraft: false };
  }

  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw === null) {
      return { draft: fallback, hasSavedDraft: false };
    }

    if (raw.length > MAX_RAW_BYTES) {
      clearSavedIncidentDraft();
      return { draft: fallback, hasSavedDraft: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) {
      clearSavedIncidentDraft();
      return { draft: fallback, hasSavedDraft: false };
    }

    const envelope = parsed as unknown as Partial<StoredDraftEnvelope>;
    if (envelope.version !== DRAFT_SCHEMA_VERSION || !isTimestampValid(envelope.savedAt, Date.now())) {
      clearSavedIncidentDraft();
      return { draft: fallback, hasSavedDraft: false };
    }

    const validated = validateIncidentDraft(envelope.draft);
    if (!validated) {
      clearSavedIncidentDraft();
      return { draft: fallback, hasSavedDraft: false };
    }

    return {
      draft: validated,
      hasSavedDraft: hasDraftContent(validated),
    };
  } catch {
    clearSavedIncidentDraft();
    return { draft: fallback, hasSavedDraft: false };
  }
}

export function saveIncidentDraft(draft: IncidentDraft): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  if (!isDraftPersistenceEnabled()) {
    clearSavedIncidentDraft();
    return false;
  }

  try {
    if (!hasDraftContent(draft)) {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      return true;
    }

    const sanitized = validateIncidentDraft(draft);
    if (!sanitized) {
      return false;
    }

    const payload: StoredDraftEnvelope = {
      version: DRAFT_SCHEMA_VERSION,
      savedAt: Date.now(),
      draft: sanitized,
    };
    const serialized = JSON.stringify(payload);
    if (serialized.length > MAX_RAW_BYTES) {
      return false;
    }

    window.localStorage.setItem(DRAFT_STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}
