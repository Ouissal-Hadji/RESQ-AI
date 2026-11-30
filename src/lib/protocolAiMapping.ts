import { PROTOCOL_GRAPHS } from '../data/protocolGraphs.ts';
import {
  getNodeExecutionGateStatus,
  validateAiOptionMapping,
  type AiMappingValidationResult,
  type ProtocolSessionEngineState,
} from './protocolGraphEngine.ts';
import type { TopicId } from '../types/app.ts';
import type {
  ProtocolGraph,
  ProtocolNodeId,
  ProtocolOptionId,
  ProtocolQuestionId,
} from '../types/protocolGraph.ts';

export type AiConfidenceLevel = 'high' | 'medium' | 'low';
export type ActualInferenceSource = 'ON_DEVICE' | 'IN_CLOUD';
export type MatchedTopicResult = TopicId | 'uncertain';

export type AiMappingRejectionReason = Extract<
  AiMappingValidationResult,
  { accepted: false }
>['reason'];

export interface IncidentTriageAiData {
  topicId: MatchedTopicResult;
  confidence: AiConfidenceLevel;
  isUncertain: boolean;
  structuredSummary: string;
  observedFacts: string[];
  urgentEscalationRecommended: boolean;
  inferenceSource: ActualInferenceSource;
}

export interface CompanionOptionSuggestionData {
  topicId: TopicId;
  nodeId: ProtocolNodeId;
  questionId: ProtocolQuestionId;
  optionId: ProtocolOptionId;
  confidence: AiConfidenceLevel;
  inferenceSource: ActualInferenceSource;
}

export interface CompanionClarificationData {
  topicId: TopicId;
  nodeId: ProtocolNodeId;
  questionId: ProtocolQuestionId;
  clarificationPrompt: string;
  confidence: AiConfidenceLevel;
  inferenceSource: ActualInferenceSource;
}

export interface CompanionStepExplanationData {
  topicId: TopicId;
  nodeId: ProtocolNodeId;
  simpleExplanation: string;
  whatIsBeingAsked: string;
  confidence: AiConfidenceLevel;
  inferenceSource: ActualInferenceSource;
}

export interface CompanionHandoffSummaryData {
  topicId: TopicId;
  conciseSummary: string;
  keyFacts: string[];
  confidence: AiConfidenceLevel;
  inferenceSource: ActualInferenceSource;
}

export type CompanionAiFailureReason =
  | 'empty-input'
  | 'firebase-unconfigured'
  | 'offline'
  | 'cloud-consent-required'
  | 'timeout'
  | 'aborted'
  | 'invalid-response'
  | 'unavailable'
  | 'blocked-node'
  | 'non-question-node'
  | 'rejected-by-validator';

export type CompanionAiResult =
  | { ok: true; kind: 'suggestion'; data: CompanionOptionSuggestionData }
  | { ok: true; kind: 'clarification'; data: CompanionClarificationData }
  | {
      ok: false;
      reason: CompanionAiFailureReason;
      validationReason?: AiMappingRejectionReason;
    };

export type StepExplanationAiResult =
  | { ok: true; data: CompanionStepExplanationData }
  | { ok: false; reason: CompanionAiFailureReason };

export type HandoffSummaryAiResult =
  | { ok: true; data: CompanionHandoffSummaryData }
  | { ok: false; reason: CompanionAiFailureReason };

export const MAX_AI_INPUT_CHARS = 400;

const TOPIC_CLASSIFICATION_REQUIRED_KEYS = [
  'topicId',
  'confidence',
  'isUncertain',
  'structuredSummary',
  'observedFacts',
  'urgentEscalationRecommended',
] as const;

const OPTION_MAPPING_REQUIRED_KEYS = [
  'topicId',
  'questionId',
  'confidence',
  'isUncertain',
] as const;

const OPTION_MAPPING_ALLOWED_KEYS = new Set<string>([
  'responseKind',
  'topicId',
  'questionId',
  'suggestedOptionId',
  'confidence',
  'isUncertain',
  'clarificationPrompt',
]);

const STEP_EXPLANATION_KEYS = [
  'topicId',
  'nodeId',
  'simpleExplanation',
  'whatIsBeingAsked',
  'confidence',
] as const;

const HANDOFF_SUMMARY_KEYS = [
  'topicId',
  'conciseSummary',
  'keyFacts',
  'confidence',
] as const;

function stripControlChars(value: string): string {
  let result = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    result += code < 32 || code === 127 ? ' ' : value[i];
  }
  return result;
}

/**
 * Best-effort scrubbing of direct identifiers before text leaves the browser.
 * Reduces emails, URLs, handles, IPs, coordinates, explicit self-introductions,
 * and phone/ID digit runs. Does not replace caller-side data minimization.
 */
export function scrubDirectIdentifiers(rawText: string, maxChars = MAX_AI_INPUT_CHARS): string {
  const trimmed = stripControlChars(rawText).trim().slice(0, maxChars);
  return trimmed
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
    .replace(/\b(?:https?:\/\/|www\.|mailto:|tel:)\S+/gi, '[link]')
    .replace(/(^|\s)@[A-Za-z0-9_.-]{2,}/g, '$1[handle]')
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[ip]')
    .replace(/-?\d{1,2}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}/g, '[coordinates]')
    .replace(/\b\d{1,3}\s*°\s*\d{1,2}['′]?\s*[NS]\s*,?\s*\d{1,3}\s*°\s*\d{1,2}['′]?\s*[EW]\b/gi, '[coordinates]')
    .replace(/\b(?:my name is|i'?m called|called)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}/gi, '[name]')
    .replace(/\b(?:je m'appelle|prénom\s*:|nom\s*:)\s*[A-Za-zÀ-ÖØ-öø-ÿ-]+(?:\s+[A-Za-zÀ-ÖØ-öø-ÿ-]+){0,2}/gi, '[nom]')
    .replace(/(?:اسمي|الاسم\s*:)\s*[\u0600-\u06FF]+(?:\s+[\u0600-\u06FF]+){0,2}/g, '[الاسم]')
    .replace(/(?:\+?\d[\d\s().-]{6,}\d)/g, '[number]');
}

export function sanitizeModelOutputText(value: string, maxLength: number): string {
  return stripControlChars(value)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted]')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[redacted]')
    .trim()
    .slice(0, maxLength);
}

export function stripAiJsonFence(text: string): string {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

function parsePlainJsonObject(rawText: string): Record<string, unknown> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripAiJsonFence(rawText));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }
  return parsed as Record<string, unknown>;
}

function hasOnlyAllowedAndRequiredKeys(
  record: Record<string, unknown>,
  requiredKeys: readonly string[],
  allowedKeys: ReadonlySet<string>,
): boolean {
  const keys = Object.keys(record);
  if (keys.some((key) => !allowedKeys.has(key))) {
    return false;
  }
  return requiredKeys.every((key) => key in record);
}

function isStrictConfidence(value: unknown): value is AiConfidenceLevel {
  return value === 'high' || value === 'medium' || value === 'low';
}

/**
 * Strictly validates initial emergency topic classification responses.
 * Rejects malformed JSON, extra unexpected properties, invalid confidence values,
 * and unknown topic identifiers.
 */
export function validateRawTopicClassificationPayload(params: {
  rawText: string;
  actualSource: ActualInferenceSource | null;
  allowedTopicIds: readonly TopicId[];
}): IncidentTriageAiData | null {
  if (!params.actualSource) {
    return null;
  }

  const record = parsePlainJsonObject(params.rawText);
  if (!record) {
    return null;
  }

  const allowedSet = new Set<string>(TOPIC_CLASSIFICATION_REQUIRED_KEYS);
  if (!hasOnlyAllowedAndRequiredKeys(record, TOPIC_CLASSIFICATION_REQUIRED_KEYS, allowedSet)) {
    return null;
  }

  if (
    typeof record.topicId !== 'string' ||
    !isStrictConfidence(record.confidence) ||
    typeof record.isUncertain !== 'boolean' ||
    typeof record.structuredSummary !== 'string' ||
    !Array.isArray(record.observedFacts) ||
    typeof record.urgentEscalationRecommended !== 'boolean'
  ) {
    return null;
  }

  if (!record.observedFacts.every((item) => typeof item === 'string')) {
    return null;
  }

  const rawTopic = record.topicId.trim();
  const isKnownTopic = (params.allowedTopicIds as readonly string[]).includes(rawTopic);
  if (rawTopic !== 'uncertain' && !isKnownTopic) {
    return null;
  }

  const isUncertain =
    record.isUncertain || rawTopic === 'uncertain' || record.confidence === 'low';
  const finalTopic: MatchedTopicResult = isUncertain ? 'uncertain' : (rawTopic as TopicId);

  const structuredSummary = sanitizeModelOutputText(record.structuredSummary, 240);
  const observedFacts = Array.from(
    new Set(
      record.observedFacts
        .map((item) => sanitizeModelOutputText(item as string, 80))
        .filter(Boolean),
    ),
  ).slice(0, 4);

  return {
    topicId: finalTopic,
    confidence: record.confidence,
    isUncertain,
    structuredSummary,
    observedFacts,
    urgentEscalationRecommended: record.urgentEscalationRecommended,
    inferenceSource: params.actualSource,
  };
}

/**
 * Parses and validates raw AI option-mapping or clarification JSON strictly against
 * the Phase A protocol graph validator and live session context.
 * Rejects extra unexpected properties, invalid confidence values, unknown IDs,
 * blocked nodes/destinations, and state contradictions.
 */
export function validateRawAiOptionMappingPayload(params: {
  rawText: string;
  actualSource: ActualInferenceSource | null;
  graph: ProtocolGraph;
  currentNodeId: ProtocolNodeId;
  engineState?: ProtocolSessionEngineState;
  allGraphs?: Readonly<Record<TopicId, ProtocolGraph>>;
}): CompanionAiResult {
  if (!params.actualSource) {
    return { ok: false, reason: 'invalid-response' };
  }

  const node = params.graph.nodes[params.currentNodeId];
  if (!node) {
    return { ok: false, reason: 'rejected-by-validator', validationReason: 'node-not-found' };
  }
  if (getNodeExecutionGateStatus(node.reviewStatus) !== 'executable') {
    return { ok: false, reason: 'blocked-node', validationReason: 'blocked-destination' };
  }
  if (node.isTerminal || !node.questionId || !node.options || node.options.length === 0) {
    return { ok: false, reason: 'non-question-node' };
  }

  const record = parsePlainJsonObject(params.rawText);
  if (!record) {
    return { ok: false, reason: 'invalid-response' };
  }

  if (
    !hasOnlyAllowedAndRequiredKeys(
      record,
      OPTION_MAPPING_REQUIRED_KEYS,
      OPTION_MAPPING_ALLOWED_KEYS,
    )
  ) {
    return { ok: false, reason: 'invalid-response' };
  }

  if (
    typeof record.topicId !== 'string' ||
    typeof record.questionId !== 'string' ||
    !isStrictConfidence(record.confidence) ||
    typeof record.isUncertain !== 'boolean'
  ) {
    return { ok: false, reason: 'invalid-response' };
  }

  const rawResponseKind = record.responseKind;
  if (
    rawResponseKind !== undefined &&
    rawResponseKind !== 'option-suggestion' &&
    rawResponseKind !== 'clarification-needed'
  ) {
    return { ok: false, reason: 'invalid-response' };
  }

  const responseKind = rawResponseKind ?? 'option-suggestion';
  const rawSuggestedOption = record.suggestedOptionId;
  if (
    rawSuggestedOption !== undefined &&
    rawSuggestedOption !== null &&
    typeof rawSuggestedOption !== 'string'
  ) {
    return { ok: false, reason: 'invalid-response' };
  }

  const rawClarification = record.clarificationPrompt;
  if (rawClarification !== undefined && rawClarification !== null && typeof rawClarification !== 'string') {
    return { ok: false, reason: 'invalid-response' };
  }

  const topicId = record.topicId.trim();
  const questionId = record.questionId.trim();
  const suggestedOptionId = typeof rawSuggestedOption === 'string' ? rawSuggestedOption.trim() : '';

  if (topicId !== params.graph.id) {
    return {
      ok: false,
      reason: 'rejected-by-validator',
      validationReason: 'topic-mismatch',
    };
  }
  if (questionId !== node.questionId) {
    return {
      ok: false,
      reason: 'rejected-by-validator',
      validationReason: 'question-mismatch',
    };
  }

  // If a concrete option ID was included even alongside uncertain/clarification, validate whether it is even a known or blocked option first
  if (suggestedOptionId.length > 0) {
    const matchedOpt = node.options.find((opt) => opt.id === suggestedOptionId);
    if (!matchedOpt) {
      return {
        ok: false,
        reason: 'rejected-by-validator',
        validationReason: 'unknown-option',
      };
    }
    const destId = matchedOpt.nextNodeId ?? node.id;
    const destNode = params.graph.nodes[destId];
    if (!destNode || getNodeExecutionGateStatus(destNode.reviewStatus) !== 'executable') {
      return {
        ok: false,
        reason: 'rejected-by-validator',
        validationReason: 'blocked-destination',
      };
    }
  }

  const clarificationText =
    typeof rawClarification === 'string' ? sanitizeModelOutputText(rawClarification, 220) : '';

  if (responseKind === 'clarification-needed' || record.isUncertain || record.confidence === 'low') {
    if (clarificationText.length > 0) {
      return {
        ok: true,
        kind: 'clarification',
        data: {
          topicId: params.graph.id,
          nodeId: params.currentNodeId,
          questionId: node.questionId,
          clarificationPrompt: clarificationText,
          confidence: record.confidence,
          inferenceSource: params.actualSource,
        },
      };
    }
    return {
      ok: false,
      reason: 'rejected-by-validator',
      validationReason: 'uncertain-or-low-confidence-requires-human-confirmation',
    };
  }

  if (suggestedOptionId.length === 0) {
    return { ok: false, reason: 'invalid-response' };
  }

  const validation = validateAiOptionMapping(
    params.graph,
    params.currentNodeId,
    {
      topicId,
      questionId,
      suggestedOptionId,
      confidence: record.confidence,
      isUncertain: record.isUncertain,
    },
    params.allGraphs ?? PROTOCOL_GRAPHS,
    params.engineState,
  );

  if (!validation.accepted) {
    return {
      ok: false,
      reason: 'rejected-by-validator',
      validationReason: validation.reason,
    };
  }

  return {
    ok: true,
    kind: 'suggestion',
    data: {
      topicId: validation.topicId,
      nodeId: params.currentNodeId,
      questionId: validation.questionId,
      optionId: validation.optionId,
      confidence: record.confidence,
      inferenceSource: params.actualSource,
    },
  };
}

/**
 * Validates plain-language explanation JSON scoped strictly to an approved executable node.
 */
export function validateRawStepExplanationPayload(params: {
  rawText: string;
  actualSource: ActualInferenceSource | null;
  expectedTopicId: TopicId;
  expectedNodeId: ProtocolNodeId;
}): StepExplanationAiResult {
  if (!params.actualSource) {
    return { ok: false, reason: 'invalid-response' };
  }

  const record = parsePlainJsonObject(params.rawText);
  if (!record) {
    return { ok: false, reason: 'invalid-response' };
  }

  const allowedSet = new Set<string>(STEP_EXPLANATION_KEYS);
  if (!hasOnlyAllowedAndRequiredKeys(record, STEP_EXPLANATION_KEYS, allowedSet)) {
    return { ok: false, reason: 'invalid-response' };
  }

  if (
    typeof record.topicId !== 'string' ||
    typeof record.nodeId !== 'string' ||
    typeof record.simpleExplanation !== 'string' ||
    typeof record.whatIsBeingAsked !== 'string' ||
    !isStrictConfidence(record.confidence)
  ) {
    return { ok: false, reason: 'invalid-response' };
  }

  if (
    record.topicId.trim() !== params.expectedTopicId ||
    record.nodeId.trim() !== params.expectedNodeId
  ) {
    return { ok: false, reason: 'rejected-by-validator' };
  }

  const simpleExplanation = sanitizeModelOutputText(record.simpleExplanation, 360);
  const whatIsBeingAsked = sanitizeModelOutputText(record.whatIsBeingAsked, 220);

  if (!simpleExplanation || !whatIsBeingAsked) {
    return { ok: false, reason: 'invalid-response' };
  }

  return {
    ok: true,
    data: {
      topicId: params.expectedTopicId,
      nodeId: params.expectedNodeId,
      simpleExplanation,
      whatIsBeingAsked,
      confidence: record.confidence,
      inferenceSource: params.actualSource,
    },
  };
}

/**
 * Validates concise AI-generated handoff summary output.
 */
export function validateRawHandoffSummaryPayload(params: {
  rawText: string;
  actualSource: ActualInferenceSource | null;
  expectedTopicId: TopicId;
}): HandoffSummaryAiResult {
  if (!params.actualSource) {
    return { ok: false, reason: 'invalid-response' };
  }

  const record = parsePlainJsonObject(params.rawText);
  if (!record) {
    return { ok: false, reason: 'invalid-response' };
  }

  const allowedSet = new Set<string>(HANDOFF_SUMMARY_KEYS);
  if (!hasOnlyAllowedAndRequiredKeys(record, HANDOFF_SUMMARY_KEYS, allowedSet)) {
    return { ok: false, reason: 'invalid-response' };
  }

  if (
    typeof record.topicId !== 'string' ||
    typeof record.conciseSummary !== 'string' ||
    !Array.isArray(record.keyFacts) ||
    !isStrictConfidence(record.confidence)
  ) {
    return { ok: false, reason: 'invalid-response' };
  }

  if (!record.keyFacts.every((item) => typeof item === 'string')) {
    return { ok: false, reason: 'invalid-response' };
  }

  if (record.topicId.trim() !== params.expectedTopicId) {
    return { ok: false, reason: 'rejected-by-validator' };
  }

  const conciseSummary = sanitizeModelOutputText(record.conciseSummary, 320);
  const keyFacts = Array.from(
    new Set(
      record.keyFacts
        .map((item) => sanitizeModelOutputText(item as string, 100))
        .filter(Boolean),
    ),
  ).slice(0, 5);

  if (!conciseSummary) {
    return { ok: false, reason: 'invalid-response' };
  }

  return {
    ok: true,
    data: {
      topicId: params.expectedTopicId,
      conciseSummary,
      keyFacts,
      confidence: record.confidence,
      inferenceSource: params.actualSource,
    },
  };
}

export interface PrivacySafeHandoffAiInput {
  topicId: TopicId;
  topicTitle: string;
  scrubbedWhatHappened: string;
  scrubbedNotes: string;
  confirmedSteps: readonly string[];
}

/**
 * Builds a minimal, scrubbed prompt payload for AI handoff summarization.
 * Structurally accepts ONLY explicit session-only topic details, confirmed answers,
 * and scrubbed user incident notes; never reads GPS coordinates, manual addresses,
 * profile fields, persisted drafts, or unconfirmed AI chats.
 */
export function buildPrivacySafeHandoffAiInput(params: {
  topicId: TopicId;
  topicTitle: string;
  whatHappened: string;
  notes: string;
  confirmedStepSummaries: readonly string[];
}): PrivacySafeHandoffAiInput {
  return {
    topicId: params.topicId,
    topicTitle: scrubDirectIdentifiers(params.topicTitle, 100),
    scrubbedWhatHappened: scrubDirectIdentifiers(params.whatHappened, 240),
    scrubbedNotes: scrubDirectIdentifiers(params.notes, 240),
    confirmedSteps: params.confirmedStepSummaries
      .map((line) => scrubDirectIdentifiers(line, 120))
      .filter(Boolean)
      .slice(0, 12),
  };
}
