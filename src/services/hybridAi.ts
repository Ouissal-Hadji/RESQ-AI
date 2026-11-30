import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  InferenceSource,
  Schema,
} from 'firebase/ai';
import type { AI, GenerativeModel, ObjectSchema } from 'firebase/ai';
import { PROTOCOL_GRAPHS } from '../data/protocolGraphs.ts';
import { TOPICS } from '../data/topics.ts';
import { initializeFirebaseServices } from '../lib/firebase.ts';
import {
  buildPrivacySafeHandoffAiInput,
  MAX_AI_INPUT_CHARS,
  scrubDirectIdentifiers,
  validateRawAiOptionMappingPayload,
  validateRawHandoffSummaryPayload,
  validateRawStepExplanationPayload,
  validateRawTopicClassificationPayload,
  type ActualInferenceSource,
  type AiConfidenceLevel,
  type AiMappingRejectionReason,
  type CompanionAiFailureReason,
  type CompanionAiResult,
  type CompanionClarificationData,
  type CompanionHandoffSummaryData,
  type CompanionOptionSuggestionData,
  type CompanionStepExplanationData,
  type HandoffSummaryAiResult,
  type IncidentTriageAiData,
  type MatchedTopicResult,
  type StepExplanationAiResult,
} from '../lib/protocolAiMapping.ts';
import {
  getNodeExecutionGateStatus,
  type ProtocolSessionEngineState,
} from '../lib/protocolGraphEngine.ts';
import type { Locale, TopicId } from '../types/app.ts';
import type { ProtocolGraph, ProtocolNode } from '../types/protocolGraph.ts';
import {
  computeAiReadinessSummary,
  detectRuntimePlatformKind,
  executeOfflineGuardedInference,
  INITIAL_ON_DEVICE_AI_SNAPSHOT,
  loadOnDeviceAiPreferenceMetadata,
  OnDeviceAiController,
  saveOnDeviceAiPreferenceMetadata,
} from './onDeviceAiController.ts';
import type {
  AiReadinessSummary,
  AiStatusIndicatorKey,
  CloudAiCapabilityStatusKey,
  GuardedInferenceResult,
  LanguageModelAvailabilityProvider,
  LocalGuidanceStatusKey,
  OnDeviceAiErrorCode,
  OnDeviceAiLifecycleState,
  OnDeviceAiListener,
  OnDeviceAiPreferenceMetadata,
  OnDeviceAiStateSnapshot,
  PlatformAiCapabilityStatusKey,
  PromptApiCreateOptionsConfig,
  RuntimePlatformKind,
} from './onDeviceAiController.ts';

export type {
  AiReadinessSummary,
  AiStatusIndicatorKey,
  CloudAiCapabilityStatusKey,
  LocalGuidanceStatusKey,
  OnDeviceAiErrorCode,
  OnDeviceAiLifecycleState,
  OnDeviceAiListener,
  OnDeviceAiPreferenceMetadata,
  OnDeviceAiStateSnapshot,
  PlatformAiCapabilityStatusKey,
  RuntimePlatformKind,
};
export { INITIAL_ON_DEVICE_AI_SNAPSHOT, computeAiReadinessSummary, detectRuntimePlatformKind };

export type {
  ActualInferenceSource,
  AiConfidenceLevel,
  AiMappingRejectionReason,
  CompanionAiFailureReason,
  CompanionAiResult,
  CompanionClarificationData,
  CompanionHandoffSummaryData,
  CompanionOptionSuggestionData,
  CompanionStepExplanationData,
  HandoffSummaryAiResult,
  IncidentTriageAiData,
  MatchedTopicResult,
  StepExplanationAiResult,
};
export {
  buildPrivacySafeHandoffAiInput,
  scrubDirectIdentifiers,
  validateRawAiOptionMappingPayload,
  validateRawHandoffSummaryPayload,
  validateRawStepExplanationPayload,
  validateRawTopicClassificationPayload,
};

export type HybridAiFailureReason =
  | 'empty-input'
  | 'firebase-unconfigured'
  | 'offline'
  | 'cloud-consent-required'
  | 'timeout'
  | 'aborted'
  | 'invalid-response'
  | 'unavailable';

export type HybridAiResult =
  | { ok: true; data: IncidentTriageAiData }
  | { ok: false; reason: HybridAiFailureReason };

export interface HybridAiCapabilityStatus {
  firebaseReady: boolean;
  hasBrowserPromptApi: boolean;
}

type AiTaskKey = 'topic-classification' | 'option-mapping' | 'step-explanation' | 'handoff-summary';

interface AiTaskModelSpec {
  systemInstruction: string;
  cloudSchema: ObjectSchema;
  onDeviceSchema: Record<string, unknown>;
  maxOutputTokens: number;
}

const ALLOWED_TOPIC_IDS: readonly TopicId[] = TOPICS.map((topic) => topic.id);
const AI_REQUEST_TIMEOUT_MS = 12000;
const HYBRID_CLOUD_MODEL = 'gemini-3.5-flash-lite';

const TOPIC_CLASSIFICATION_SPEC: AiTaskModelSpec = {
  systemInstruction: [
    'You are a strict incident classification and factual extraction assistant for RESQ AI.',
    `Allowed topicId values: ${ALLOWED_TOPIC_IDS.join(', ')}, uncertain.`,
    'Rules:',
    '1. Match the incident description ONLY to one of the 8 allowed topicId values, or return "uncertain" with isUncertain=true and confidence="low" if ambiguous, unclear, or outside those 8 topics. Never guess.',
    '2. Never diagnose medical conditions or name diseases.',
    '3. Never generate, modify, or invent first-aid instructions, medication recommendations, or emergency phone numbers.',
    '4. Write structuredSummary and observedFacts using only neutral, factual details stated in the user text, in the requested output language.',
    '5. Set urgentEscalationRecommended=true when severe danger signs such as unresponsiveness, breathing difficulty, heavy bleeding, choking, or chest pressure appear.',
    '6. Output strictly valid JSON matching ONLY the defined schema properties with no extra properties.',
  ].join('\n'),
  cloudSchema: Schema.object({
    properties: {
      topicId: Schema.enumString({
        enum: [...ALLOWED_TOPIC_IDS, 'uncertain'],
        description: 'Closest matching topic ID from the allowed list, or "uncertain".',
      }),
      confidence: Schema.enumString({
        enum: ['high', 'medium', 'low'],
        description: 'Match confidence level.',
      }),
      isUncertain: Schema.boolean({
        description: 'True when the description cannot be confidently matched to one topic.',
      }),
      structuredSummary: Schema.string({
        description: 'Concise neutral one-sentence factual summary of what happened.',
      }),
      observedFacts: Schema.array({
        items: Schema.string(),
        description: 'Up to 4 brief factual observations stated in the description.',
      }),
      urgentEscalationRecommended: Schema.boolean({
        description: 'True if potentially urgent or life-threatening signs are described.',
      }),
    },
  }),
  onDeviceSchema: {
    type: 'object',
    properties: {
      topicId: {
        type: 'string',
        enum: [...ALLOWED_TOPIC_IDS, 'uncertain'],
      },
      confidence: {
        type: 'string',
        enum: ['high', 'medium', 'low'],
      },
      isUncertain: { type: 'boolean' },
      structuredSummary: { type: 'string' },
      observedFacts: {
        type: 'array',
        items: { type: 'string' },
      },
      urgentEscalationRecommended: { type: 'boolean' },
    },
    required: [
      'topicId',
      'confidence',
      'isUncertain',
      'structuredSummary',
      'observedFacts',
      'urgentEscalationRecommended',
    ],
    additionalProperties: false,
  },
  maxOutputTokens: 300,
};

const OPTION_MAPPING_SPEC: AiTaskModelSpec = {
  systemInstruction: [
    'You are a strict answer-interpretation assistant inside a deterministic emergency protocol for RESQ AI.',
    'Rules:',
    '1. Interpret the user explanation ONLY against the listed allowedOptionIds for the exact topicId and questionId.',
    '2. Never diagnose, invent first-aid instructions, modify clinical rules, suggest medication doses, or invent emergency phone numbers.',
    '3. Never invent option IDs or node IDs.',
    '4. If the user text clearly matches one option, set responseKind="option-suggestion", isUncertain=false, confidence="high" or "medium", suggestedOptionId=exact optionId, and clarificationPrompt="".',
    '5. If the user explanation is ambiguous, unclear, expresses uncertainty, or mentions conflicting details, set responseKind="clarification-needed", isUncertain=true, confidence="low", suggestedOptionId="", and provide one short clarificationPrompt in the user language asking for the specific detail needed to choose among the allowed options.',
    '6. Output strictly valid JSON containing ONLY the 7 schema keys with no extra properties.',
  ].join('\n'),
  cloudSchema: Schema.object({
    properties: {
      responseKind: Schema.enumString({
        enum: ['option-suggestion', 'clarification-needed'],
        description: 'Whether a confident canonical option matches or clarification is needed.',
      }),
      topicId: Schema.string({ description: 'Exact topicId provided in prompt.' }),
      questionId: Schema.string({ description: 'Exact questionId provided in prompt.' }),
      suggestedOptionId: Schema.string({
        description: 'Exact matching optionId from allowedOptionIds, or empty string if clarifying.',
      }),
      confidence: Schema.enumString({
        enum: ['high', 'medium', 'low'],
        description: 'Interpretation confidence.',
      }),
      isUncertain: Schema.boolean({
        description: 'True whenever ambiguous, low confidence, or clarification-needed.',
      }),
      clarificationPrompt: Schema.string({
        description: 'Short clarifying question in userLanguage when ambiguous, else empty string.',
      }),
    },
  }),
  onDeviceSchema: {
    type: 'object',
    properties: {
      responseKind: { type: 'string', enum: ['option-suggestion', 'clarification-needed'] },
      topicId: { type: 'string' },
      questionId: { type: 'string' },
      suggestedOptionId: { type: 'string' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
      isUncertain: { type: 'boolean' },
      clarificationPrompt: { type: 'string' },
    },
    required: [
      'responseKind',
      'topicId',
      'questionId',
      'suggestedOptionId',
      'confidence',
      'isUncertain',
      'clarificationPrompt',
    ],
    additionalProperties: false,
  },
  maxOutputTokens: 260,
};

const STEP_EXPLANATION_SPEC: AiTaskModelSpec = {
  systemInstruction: [
    'You explain an already approved first-aid protocol step in plain, calm everyday wording for RESQ AI.',
    'Rules:',
    '1. Base your explanation strictly and exclusively on the approvedInstruction, approvedRationale, and approvedQuestion provided in the prompt.',
    '2. Never add new medical maneuvers, timings, drugs, dosages, diagnoses, or exceptions that are not explicitly stated in the provided text.',
    '3. Keep simpleExplanation concise and explain whatIsBeingAsked in simple everyday terms.',
    '4. Output strictly valid JSON with ONLY the 5 schema properties and exact topicId and nodeId.',
  ].join('\n'),
  cloudSchema: Schema.object({
    properties: {
      topicId: Schema.string({ description: 'Exact topicId from prompt.' }),
      nodeId: Schema.string({ description: 'Exact nodeId from prompt.' }),
      simpleExplanation: Schema.string({
        description: 'Plain-language rephrasing strictly faithful to approvedInstruction.',
      }),
      whatIsBeingAsked: Schema.string({
        description: 'Clear summary of what information or check the current question asks for.',
      }),
      confidence: Schema.enumString({
        enum: ['high', 'medium', 'low'],
        description: 'Grounding fidelity confidence.',
      }),
    },
  }),
  onDeviceSchema: {
    type: 'object',
    properties: {
      topicId: { type: 'string' },
      nodeId: { type: 'string' },
      simpleExplanation: { type: 'string' },
      whatIsBeingAsked: { type: 'string' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    },
    required: ['topicId', 'nodeId', 'simpleExplanation', 'whatIsBeingAsked', 'confidence'],
    additionalProperties: false,
  },
  maxOutputTokens: 280,
};

const HANDOFF_SUMMARY_SPEC: AiTaskModelSpec = {
  systemInstruction: [
    'You summarize strictly user-provided emergency session facts for first responders on RESQ AI.',
    'Rules:',
    '1. Summarize ONLY the stated details supplied in the prompt without extrapolating, diagnosing, or adding medical advice or phone numbers.',
    '2. Write conciseSummary and up to 5 brief factual bullets in keyFacts in the requested userLanguage.',
    '3. Output strictly valid JSON with ONLY the 4 schema properties and exact topicId.',
  ].join('\n'),
  cloudSchema: Schema.object({
    properties: {
      topicId: Schema.string({ description: 'Exact topicId from prompt.' }),
      conciseSummary: Schema.string({
        description: 'Brief neutral summary strictly grounded in user-provided details.',
      }),
      keyFacts: Schema.array({
        items: Schema.string(),
        description: 'Up to 5 short factual points derived strictly from prompt inputs.',
      }),
      confidence: Schema.enumString({
        enum: ['high', 'medium', 'low'],
        description: 'Factual grounding confidence.',
      }),
    },
  }),
  onDeviceSchema: {
    type: 'object',
    properties: {
      topicId: { type: 'string' },
      conciseSummary: { type: 'string' },
      keyFacts: { type: 'array', items: { type: 'string' } },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    },
    required: ['topicId', 'conciseSummary', 'keyFacts', 'confidence'],
    additionalProperties: false,
  },
  maxOutputTokens: 280,
};

const TASK_MODEL_SPECS: Record<AiTaskKey, AiTaskModelSpec> = {
  'topic-classification': TOPIC_CLASSIFICATION_SPEC,
  'option-mapping': OPTION_MAPPING_SPEC,
  'step-explanation': STEP_EXPLANATION_SPEC,
  'handoff-summary': HANDOFF_SUMMARY_SPEC,
};

function createPromptApiOptions(systemInstruction: string): PromptApiCreateOptionsConfig {
  return {
    expectedInputs: [{ type: 'text', languages: ['en'] }],
    expectedOutputs: [{ type: 'text', languages: ['en'] }],
    initialPrompts: [
      {
        role: 'system',
        content: [{ type: 'text', value: systemInstruction }],
      },
    ],
  };
}

let cachedAi: AI | null = null;
const cachedTaskModels = new Map<string, GenerativeModel>();

export function evaluateCloudSubmissionGate(params: {
  isOnline: boolean;
  isOnDeviceReady: boolean;
  allowCloudFallback?: boolean;
}): { allowed: true; executionMode: 'hybrid' | 'on-device-only' } | { allowed: false; reason: 'offline' | 'cloud-consent-required' } {
  if (!params.isOnline && !params.isOnDeviceReady) {
    return { allowed: false, reason: 'offline' };
  }
  if (!params.isOnDeviceReady && params.allowCloudFallback !== true) {
    return { allowed: false, reason: 'cloud-consent-required' };
  }
  return {
    allowed: true,
    executionMode: params.allowCloudFallback === true ? 'hybrid' : 'on-device-only',
  };
}

function getOrCreateTaskModel(
  taskKey: AiTaskKey,
  executionMode: 'hybrid' | 'on-device-only' = 'hybrid',
): {
  model: GenerativeModel | null;
  failureReason?: HybridAiFailureReason;
} {
  const firebaseState = initializeFirebaseServices();
  if (firebaseState.status === 'missing-config' || firebaseState.status === 'missing-app-check-key') {
    return { model: null, failureReason: 'firebase-unconfigured' };
  }
  if (firebaseState.status !== 'ready' || !firebaseState.app) {
    return { model: null, failureReason: 'unavailable' };
  }

  if (!cachedAi) {
    cachedAi = getAI(firebaseState.app, {
      backend: new GoogleAIBackend(),
    });
  }

  const cacheKey = `${taskKey}:${executionMode}`;
  const existing = cachedTaskModels.get(cacheKey);
  if (existing) {
    return { model: existing };
  }

  const spec = TASK_MODEL_SPECS[taskKey];
  const model = getGenerativeModel(cachedAi, {
    mode:
      executionMode === 'on-device-only'
        ? InferenceMode.ONLY_ON_DEVICE
        : InferenceMode.PREFER_ON_DEVICE,
    inCloudParams: {
      model: HYBRID_CLOUD_MODEL,
      systemInstruction: spec.systemInstruction,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: spec.cloudSchema,
        maxOutputTokens: spec.maxOutputTokens,
      },
    },
    onDeviceParams: {
      createOptions: createPromptApiOptions(spec.systemInstruction),
      promptOptions: {
        responseConstraint: spec.onDeviceSchema,
      },
    },
  });

  cachedTaskModels.set(cacheKey, model);
  return { model };
}

function getBrowserLanguageModelProvider(): LanguageModelAvailabilityProvider | null {
  if (typeof window === 'undefined' || !('LanguageModel' in window)) {
    return null;
  }
  const candidate = (window as { LanguageModel?: unknown }).LanguageModel;
  if (!candidate || typeof candidate !== 'object') {
    return null;
  }
  const provider = candidate as Partial<LanguageModelAvailabilityProvider>;
  return typeof provider.availability === 'function'
    ? (provider as LanguageModelAvailabilityProvider)
    : null;
}

function isBrowserOnline(): boolean {
  return typeof navigator === 'undefined' || navigator.onLine !== false;
}

const onDeviceController = new OnDeviceAiController({
  createOptions: createPromptApiOptions(TOPIC_CLASSIFICATION_SPEC.systemInstruction),
  getLanguageModelProvider: getBrowserLanguageModelProvider,
  getModelForInitialization: () => {
    const resolved = getOrCreateTaskModel('topic-classification', 'on-device-only');
    return {
      model: resolved.model,
      failureReason:
        resolved.failureReason === 'firebase-unconfigured'
          ? 'firebase-unconfigured'
          : resolved.failureReason === 'unavailable'
            ? 'unavailable'
            : undefined,
    };
  },
  isOnline: isBrowserOnline,
});

function getOutputLanguageName(locale: Locale): string {
  if (locale === 'fr') return 'French';
  if (locale === 'ar') return 'Arabic';
  return 'English';
}

function mapActualInferenceSource(
  source: InferenceSource | undefined,
): ActualInferenceSource | null {
  if (source === InferenceSource.ON_DEVICE) {
    return 'ON_DEVICE';
  }
  if (source === InferenceSource.IN_CLOUD) {
    return 'IN_CLOUD';
  }
  return null;
}

async function runGuardedTaskInference<TValidated extends { inferenceSource: ActualInferenceSource }>(params: {
  taskKey: AiTaskKey;
  prompt: string;
  allowCloudFallback?: boolean;
  signal?: AbortSignal;
  parseValidated: (rawText: string, source: InferenceSource | undefined) => TValidated | null;
}): Promise<GuardedInferenceResult<TValidated> | { ok: false; reason: HybridAiFailureReason }> {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (params.signal) {
    if (params.signal.aborted) {
      return { ok: false, reason: 'aborted' };
    }
    params.signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timeoutId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, AI_REQUEST_TIMEOUT_MS);

  try {
    const allowCloud = params.allowCloudFallback === true;
    await onDeviceController.waitForFinalInitializationIfActive(controller.signal);
    if (controller.signal.aborted) {
      return { ok: false, reason: timedOut ? 'timeout' : 'aborted' };
    }

    let snapshot = onDeviceController.getSnapshot();
    if (!allowCloud && snapshot.lifecycleState !== 'ready' && snapshot.nativeAvailability !== 'available') {
      snapshot = await onDeviceController.checkAvailability();
    }

    const onDeviceReadyNow =
      snapshot.lifecycleState === 'ready' || snapshot.nativeAvailability === 'available';
    const gate = evaluateCloudSubmissionGate({
      isOnline: isBrowserOnline(),
      isOnDeviceReady: onDeviceReadyNow,
      allowCloudFallback: allowCloud,
    });
    if (!gate.allowed) {
      return { ok: false, reason: gate.reason };
    }

    const modelResolution = getOrCreateTaskModel(params.taskKey, gate.executionMode);
    if (!modelResolution.model) {
      return { ok: false, reason: modelResolution.failureReason ?? 'firebase-unconfigured' };
    }
    const model = modelResolution.model;

    const guarded = await executeOfflineGuardedInference<TValidated, InferenceSource>({
      isOnline: isBrowserOnline,
      controller: onDeviceController,
      onDeviceSource: InferenceSource.ON_DEVICE,
      signal: controller.signal,
      isTimedOut: () => timedOut,
      parseValidated: params.parseValidated,
      generate: async () => {
        const result = await model.generateContent(params.prompt, {
          signal: controller.signal,
          timeout: AI_REQUEST_TIMEOUT_MS,
        });
        return {
          text: result.response.text(),
          inferenceSource: result.response.inferenceSource,
        };
      },
    });

    if (guarded.ok && !allowCloud && guarded.data.inferenceSource !== 'ON_DEVICE') {
      return { ok: false, reason: 'cloud-consent-required' };
    }

    if (guarded.ok && guarded.data.inferenceSource === 'ON_DEVICE') {
      void onDeviceController.checkAvailability();
    }

    return guarded;
  } finally {
    globalThis.clearTimeout(timeoutId);
    if (params.signal) {
      params.signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export function getHybridAiCapabilities(): HybridAiCapabilityStatus {
  const firebaseState = initializeFirebaseServices();
  const hasBrowserPromptApi = getBrowserLanguageModelProvider() !== null;

  return {
    firebaseReady: firebaseState.status === 'ready',
    hasBrowserPromptApi,
  };
}

export function getOnDeviceAiState(): OnDeviceAiStateSnapshot {
  return onDeviceController.getSnapshot();
}

export function subscribeOnDeviceAiState(listener: OnDeviceAiListener): () => void {
  return onDeviceController.subscribe(listener);
}

export function checkOnDeviceAiAvailability(): Promise<OnDeviceAiStateSnapshot> {
  return onDeviceController.checkAvailability();
}

export function prepareOnDeviceAiModel(): Promise<OnDeviceAiStateSnapshot> {
  return onDeviceController.prepareModel();
}

export function getOnDeviceAiPreferenceMetadata(): OnDeviceAiPreferenceMetadata {
  return loadOnDeviceAiPreferenceMetadata();
}

export function dismissOnDeviceAiOnboarding(): OnDeviceAiPreferenceMetadata {
  return saveOnDeviceAiPreferenceMetadata({ onboardingDismissed: true });
}

export function getAiReadinessSummary(
  snapshot: OnDeviceAiStateSnapshot,
  isOnline: boolean,
): AiReadinessSummary {
  const capabilities = getHybridAiCapabilities();
  return computeAiReadinessSummary(snapshot, {
    isOnline,
    firebaseReady: capabilities.firebaseReady,
    platform: detectRuntimePlatformKind(),
    hasBrowserPromptApi: capabilities.hasBrowserPromptApi,
  });
}

/**
 * Classifies a short free-text emergency description into one of the 8 existing
 * deterministic topic IDs (or "uncertain") and extracts a concise factual summary.
 */
export async function analyzeEmergencyDescription(params: {
  description: string;
  locale: Locale;
  allowCloudFallback?: boolean;
  signal?: AbortSignal;
}): Promise<HybridAiResult> {
  const sanitizedInput = scrubDirectIdentifiers(params.description, MAX_AI_INPUT_CHARS);
  if (!sanitizedInput) {
    return { ok: false, reason: 'empty-input' };
  }

  const prompt = [
    `Output language for structuredSummary and observedFacts: ${getOutputLanguageName(params.locale)}.`,
    `Allowed topicId values: ${ALLOWED_TOPIC_IDS.join(', ')}, uncertain.`,
    'User incident description:',
    sanitizedInput,
  ].join('\n');

  return runGuardedTaskInference<IncidentTriageAiData>({
    taskKey: 'topic-classification',
    prompt,
    allowCloudFallback: params.allowCloudFallback,
    signal: params.signal,
    parseValidated: (rawText, source) =>
      validateRawTopicClassificationPayload({
        rawText,
        actualSource: mapActualInferenceSource(source),
        allowedTopicIds: ALLOWED_TOPIC_IDS,
      }),
  });
}

/**
 * Interprets a free-text answer for an executable protocol question node.
 * Returns either a canonical suggestion (requiring explicit user confirmation)
 * or a plain-language clarification question when ambiguous.
 */
export async function suggestProtocolOption(params: {
  graph: ProtocolGraph;
  currentNode: ProtocolNode;
  userExplanation: string;
  optionLabels: Readonly<Record<string, string>>;
  locale: Locale;
  engineState?: ProtocolSessionEngineState;
  nodeInstruction?: string;
  questionPrompt?: string;
  allowCloudFallback?: boolean;
  signal?: AbortSignal;
}): Promise<CompanionAiResult> {
  if (getNodeExecutionGateStatus(params.currentNode.reviewStatus) !== 'executable') {
    return { ok: false, reason: 'blocked-node' };
  }

  if (
    params.currentNode.isTerminal ||
    !params.currentNode.questionId ||
    !params.currentNode.options ||
    params.currentNode.options.length === 0
  ) {
    return { ok: false, reason: 'non-question-node' };
  }

  const sanitizedInput = scrubDirectIdentifiers(params.userExplanation, MAX_AI_INPUT_CHARS);
  if (!sanitizedInput) {
    return { ok: false, reason: 'empty-input' };
  }

  const allowedOptionsPrompt = params.currentNode.options
    .map((option) => `- ${option.id}: ${params.optionLabels[option.id] ?? option.label}`)
    .join('\n');

  const prompt = [
    `topicId: ${params.graph.id}`,
    `questionId: ${params.currentNode.questionId}`,
    `userLanguage: ${getOutputLanguageName(params.locale)}`,
    `approvedQuestion: ${scrubDirectIdentifiers(params.questionPrompt ?? params.currentNode.questionPrompt ?? '', 240)}`,
    `approvedInstruction: ${scrubDirectIdentifiers(params.nodeInstruction ?? params.currentNode.instructionText, 300)}`,
    'allowedOptionIds:',
    allowedOptionsPrompt,
    'User explanation:',
    sanitizedInput,
  ].join('\n');

  let validatedResult:
    | { kind: 'suggestion'; data: CompanionOptionSuggestionData }
    | { kind: 'clarification'; data: CompanionClarificationData }
    | null = null;
  let lastValidationReason: AiMappingRejectionReason | undefined;

  const guarded = await runGuardedTaskInference<
    CompanionOptionSuggestionData | CompanionClarificationData
  >({
    taskKey: 'option-mapping',
    prompt,
    allowCloudFallback: params.allowCloudFallback,
    signal: params.signal,
    parseValidated: (text, source) => {
      const result = validateRawAiOptionMappingPayload({
        rawText: text,
        actualSource: mapActualInferenceSource(source),
        graph: params.graph,
        currentNodeId: params.currentNode.id,
        engineState: params.engineState,
        allGraphs: PROTOCOL_GRAPHS,
      });
      if (!result.ok) {
        lastValidationReason = result.validationReason;
        return null;
      }
      validatedResult =
        result.kind === 'suggestion'
          ? { kind: 'suggestion', data: result.data }
          : { kind: 'clarification', data: result.data };
      return result.data;
    },
  });

  if (guarded.ok && validatedResult) {
    const resolved = validatedResult as
      | { kind: 'suggestion'; data: CompanionOptionSuggestionData }
      | { kind: 'clarification'; data: CompanionClarificationData };
    return resolved.kind === 'suggestion'
      ? { ok: true, kind: 'suggestion', data: resolved.data }
      : { ok: true, kind: 'clarification', data: resolved.data };
  }

  if (!guarded.ok && lastValidationReason) {
    return {
      ok: false,
      reason: 'rejected-by-validator',
      validationReason: lastValidationReason,
    };
  }

  return guarded.ok
    ? { ok: false, reason: 'invalid-response' }
    : { ok: false, reason: guarded.reason };
}

/**
 * Explains an already approved executable step in plain everyday wording
 * without adding new instructions, diagnoses, or medications.
 */
export async function explainApprovedStep(params: {
  graph: ProtocolGraph;
  currentNode: ProtocolNode;
  localizedTitle: string;
  localizedInstruction: string;
  localizedRationale: string;
  localizedQuestion?: string;
  locale: Locale;
  allowCloudFallback?: boolean;
  signal?: AbortSignal;
}): Promise<StepExplanationAiResult> {
  if (getNodeExecutionGateStatus(params.currentNode.reviewStatus) !== 'executable') {
    return { ok: false, reason: 'blocked-node' };
  }

  const prompt = [
    `topicId: ${params.graph.id}`,
    `nodeId: ${params.currentNode.id}`,
    `userLanguage: ${getOutputLanguageName(params.locale)}`,
    `approvedTitle: ${scrubDirectIdentifiers(params.localizedTitle, 160)}`,
    `approvedInstruction: ${scrubDirectIdentifiers(params.localizedInstruction, 400)}`,
    `approvedRationale: ${scrubDirectIdentifiers(params.localizedRationale, 280)}`,
    `approvedQuestion: ${scrubDirectIdentifiers(params.localizedQuestion ?? '', 220)}`,
  ].join('\n');

  let validatedData: CompanionStepExplanationData | null = null;

  const guarded = await runGuardedTaskInference<CompanionStepExplanationData>({
    taskKey: 'step-explanation',
    prompt,
    allowCloudFallback: params.allowCloudFallback,
    signal: params.signal,
    parseValidated: (rawText, source) => {
      const result = validateRawStepExplanationPayload({
        rawText,
        actualSource: mapActualInferenceSource(source),
        expectedTopicId: params.graph.id,
        expectedNodeId: params.currentNode.id,
      });
      if (!result.ok) {
        return null;
      }
      validatedData = result.data;
      return result.data;
    },
  });

  if (guarded.ok && validatedData) {
    return { ok: true, data: validatedData };
  }
  return guarded.ok
    ? { ok: false, reason: 'invalid-response' }
    : { ok: false, reason: guarded.reason };
}

/**
 * Summarizes strictly minimal, scrubbed user-provided incident and companion
 * session facts for handoff. Never sends GPS, addresses, profile details,
 * or stored localStorage drafts.
 */
export async function summarizeCompanionHandoff(params: {
  topicId: TopicId;
  topicTitle: string;
  whatHappened: string;
  notes: string;
  confirmedStepSummaries: readonly string[];
  locale: Locale;
  allowCloudFallback?: boolean;
  signal?: AbortSignal;
}): Promise<HandoffSummaryAiResult> {
  const safeInput = buildPrivacySafeHandoffAiInput(params);
  if (
    !safeInput.scrubbedWhatHappened &&
    !safeInput.scrubbedNotes &&
    safeInput.confirmedSteps.length === 0
  ) {
    return { ok: false, reason: 'empty-input' };
  }

  const prompt = [
    `topicId: ${safeInput.topicId}`,
    `userLanguage: ${getOutputLanguageName(params.locale)}`,
    `topicTitle: ${safeInput.topicTitle}`,
    `whatHappened: ${safeInput.scrubbedWhatHappened || 'none'}`,
    `additionalNotes: ${safeInput.scrubbedNotes || 'none'}`,
    'confirmedSessionSteps:',
    ...(safeInput.confirmedSteps.length > 0
      ? safeInput.confirmedSteps.map((s) => `- ${s}`)
      : ['- none']),
  ].join('\n');

  let validatedData: CompanionHandoffSummaryData | null = null;

  const guarded = await runGuardedTaskInference<CompanionHandoffSummaryData>({
    taskKey: 'handoff-summary',
    prompt,
    allowCloudFallback: params.allowCloudFallback,
    signal: params.signal,
    parseValidated: (rawText, source) => {
      const result = validateRawHandoffSummaryPayload({
        rawText,
        actualSource: mapActualInferenceSource(source),
        expectedTopicId: safeInput.topicId,
      });
      if (!result.ok) {
        return null;
      }
      validatedData = result.data;
      return result.data;
    },
  });

  if (guarded.ok && validatedData) {
    return { ok: true, data: validatedData };
  }
  return guarded.ok
    ? { ok: false, reason: 'invalid-response' }
    : { ok: false, reason: guarded.reason };
}
