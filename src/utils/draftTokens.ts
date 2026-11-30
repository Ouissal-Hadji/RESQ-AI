import { TOPICS } from '../data/topics.ts';
import type { TranslationDictionary } from '../i18n/types.ts';
import type { TopicId } from '../types/app.ts';

export const ONSET_PRESET_IDS = [
  'just-now',
  'about-5-min',
  'about-15-min',
  'over-30-min',
] as const;

export type OnsetPresetId = (typeof ONSET_PRESET_IDS)[number];

const FLAG_PREFIX = 'flag:';
const SIGN_PREFIX = 'sign:';
const GUIDE_PREFIX = 'guide:';
const TIME_PREFIX = 'time:';

const VALID_TOPIC_SET = new Set<string>(TOPICS.map((item) => item.id));

export function makeRedFlagToken(id: string): string {
  return `${FLAG_PREFIX}${id}`;
}

export function makeObservedOptionToken(id: string): string {
  return `${SIGN_PREFIX}${id}`;
}

export function makeGuidePromptToken(topicId: TopicId, index: number): string {
  return `${GUIDE_PREFIX}${topicId}:${index}`;
}

export function makeOnsetPresetToken(presetIndex: number): string {
  const id = ONSET_PRESET_IDS[presetIndex];
  return id ? `${TIME_PREFIX}${id}` : '';
}

export function resolveObservedSignLabel(tokenOrText: string, t: TranslationDictionary): string {
  if (tokenOrText.startsWith(FLAG_PREFIX)) {
    const id = tokenOrText.slice(FLAG_PREFIX.length);
    const match = t.mySymptoms.redFlagOptions.find((item) => item.id === id);
    if (match) return match.label;
  }

  if (tokenOrText.startsWith(SIGN_PREFIX)) {
    const id = tokenOrText.slice(SIGN_PREFIX.length);
    const match = t.helpSomeone.observedOptions.find((item) => item.id === id);
    if (match) return match.label;
  }

  if (tokenOrText.startsWith(GUIDE_PREFIX)) {
    const rest = tokenOrText.slice(GUIDE_PREFIX.length);
    const sep = rest.lastIndexOf(':');
    if (sep > 0) {
      const topicId = rest.slice(0, sep);
      const index = Number.parseInt(rest.slice(sep + 1), 10);
      if (VALID_TOPIC_SET.has(topicId) && Number.isInteger(index) && index >= 0) {
        const prompt = t.topics[topicId as TopicId].observationPrompts[index];
        if (prompt) return prompt;
      }
    }
  }

  return tokenOrText;
}

export function formatObservedSignsList(
  entries: readonly string[],
  t: TranslationDictionary,
): string[] {
  return entries.map((entry) => resolveObservedSignLabel(entry, t));
}

function resolveLabelToCanonicalToken(
  rawPart: string,
  t: TranslationDictionary,
): string {
  const normalized = rawPart.trim();
  const lower = normalized.toLowerCase();

  for (const item of t.mySymptoms.redFlagOptions) {
    if (item.label.toLowerCase() === lower) {
      return makeRedFlagToken(item.id);
    }
  }

  for (const item of t.helpSomeone.observedOptions) {
    if (item.label.toLowerCase() === lower) {
      return makeObservedOptionToken(item.id);
    }
  }

  for (const topic of TOPICS) {
    const prompts = t.topics[topic.id].observationPrompts;
    for (let i = 0; i < prompts.length; i += 1) {
      if (prompts[i]?.toLowerCase() === lower) {
        return makeGuidePromptToken(topic.id, i);
      }
    }
  }

  return normalized;
}

export function parseObservedSignsInput(
  rawInput: string,
  t: TranslationDictionary,
): string[] {
  const parts = rawInput
    .split(/[,،]/)
    .map((part) => part.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of parts) {
    const token = resolveLabelToCanonicalToken(part, t);
    if (!seen.has(token)) {
      seen.add(token);
      result.push(token);
    }
  }

  return result;
}

export function resolveIncidentTimeLabel(
  tokenOrText: string,
  t: TranslationDictionary,
): string {
  if (tokenOrText.startsWith(TIME_PREFIX)) {
    const presetId = tokenOrText.slice(TIME_PREFIX.length);
    const index = ONSET_PRESET_IDS.indexOf(presetId as OnsetPresetId);
    if (index >= 0) {
      return t.mySymptoms.onsetPresets[index] ?? tokenOrText;
    }
  }
  return tokenOrText;
}
