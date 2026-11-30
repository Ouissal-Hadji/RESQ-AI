import { getProtocolGraph, PROTOCOL_GRAPHS } from '../data/protocolGraphs.ts';
import {
  createInitialProtocolSession,
  evaluateProtocolTransition,
  getNodeExecutionGateStatus,
  validateAiOptionMapping,
  type ProtocolSessionEngineState,
} from './protocolGraphEngine.ts';
import type {
  ActualInferenceSource,
  AiConfidenceLevel,
} from './protocolAiMapping.ts';
import type {
  BreathingStatus,
  IncidentDraft,
  IncidentSubject,
  Locale,
  ResponsivenessStatus,
  TopicId,
} from '../types/app.ts';
import type { TranslationDictionary } from '../i18n/types.ts';
import {
  getLocalizedNodeCopy,
  getLocalizedOptionCopy,
  getLocalizedUnknownKeyLabel,
} from '../i18n/protocolCompanion/index.ts';
import type {
  AiOptionMappingSuggestion,
  BlockedBranchSafeResponse,
  EmsEscalationLevel,
  OptionClinicalSignal,
  ProtocolNodeId,
  ProtocolNodeKind,
  ProtocolOptionId,
  ProtocolQuestionId,
  ProtocolSessionContext,
  TransitionConfirmationSource,
} from '../types/protocolGraph.ts';

export interface CompanionHistorySnapshot {
  topicId: TopicId;
  engineState: ProtocolSessionEngineState;
  timelineLength: number;
  redirectNotice: CompanionRedirectNotice | null;
}

export interface CompanionRedirectNotice {
  fromTopicId: TopicId;
  toTopicId: TopicId;
  viaOptionId: ProtocolOptionId;
}

export interface CompanionTimelineEntry {
  topicId: TopicId;
  nodeId: ProtocolNodeId;
  nodeKind: ProtocolNodeKind;
  questionId?: ProtocolQuestionId;
  optionId: ProtocolOptionId;
  optionSignal: OptionClinicalSignal;
  confirmationSource: TransitionConfirmationSource['source'];
  timestampMs: number;
  redirectedToTopicId: TopicId | null;
  triggeredEmsAction: EmsEscalationLevel;
  contradictionTriggered: boolean;
  blockedAttemptNodeId?: ProtocolNodeId;
}

export interface PendingAiOptionSuggestion {
  topicId: TopicId;
  nodeId: ProtocolNodeId;
  questionId: ProtocolQuestionId;
  optionId: ProtocolOptionId;
  confidence: AiConfidenceLevel;
  inferenceSource: ActualInferenceSource;
}

export interface ProtocolCompanionSessionState {
  activeTopicId: TopicId;
  startedAtMs: number;
  engineState: ProtocolSessionEngineState;
  history: readonly CompanionHistorySnapshot[];
  timeline: readonly CompanionTimelineEntry[];
  lastBlockedOutcome: {
    attemptedOptionId: ProtocolOptionId;
    blockedResponse: BlockedBranchSafeResponse;
  } | null;
  contradictionNoticeRuleIds: readonly string[];
  redirectNotice: CompanionRedirectNotice | null;
  pendingAiSuggestion: PendingAiOptionSuggestion | null;
}

export interface CompanionTransitionApplyResult {
  nextSession: ProtocolCompanionSessionState;
  outcome: ReturnType<typeof evaluateProtocolTransition>;
}

/**
 * Projects initial non-persisted ProtocolSessionContext fields from the current
 * IncidentDraft (intake answers or manual edits) without inventing clinical state.
 */
export function deriveInitialContextFromDraft(
  draft?: Pick<IncidentDraft, 'subject' | 'responsiveness' | 'normalBreathing'>,
): Partial<ProtocolSessionContext> {
  if (!draft) {
    return {};
  }

  const subject: IncidentSubject = draft.subject;
  const responsiveness: ResponsivenessStatus = draft.responsiveness;
  const normalBreathing: BreathingStatus = draft.normalBreathing;

  return {
    subject,
    responsiveness,
    normalBreathing,
  };
}

/**
 * Starts an interactive Emergency Companion session on the canonical entry node
 * of the given protocol graph. Keeps all Q&A state strictly in session memory.
 */
export function startProtocolCompanionSession(
  topicId: TopicId,
  draft?: Pick<IncidentDraft, 'subject' | 'responsiveness' | 'normalBreathing'>,
  nowMs = Date.now(),
): ProtocolCompanionSessionState {
  const graph = getProtocolGraph(topicId);
  const initialContext = deriveInitialContextFromDraft(draft);
  const engineState = createInitialProtocolSession(graph, initialContext);

  return {
    activeTopicId: topicId,
    startedAtMs: nowMs,
    engineState,
    history: [],
    timeline: [],
    lastBlockedOutcome: null,
    contradictionNoticeRuleIds: [],
    redirectNotice: null,
    pendingAiSuggestion: null,
  };
}

function applyConfirmedTransition(
  session: ProtocolCompanionSessionState,
  optionId: ProtocolOptionId,
  confirmationSource: TransitionConfirmationSource,
  nowMs = Date.now(),
): CompanionTransitionApplyResult {
  const graph = getProtocolGraph(session.activeTopicId);
  const previousNodeId = session.engineState.currentNodeId;
  const currentNode = graph.nodes[previousNodeId];
  const matchedOptionOnCurrent = (currentNode?.options ?? []).find(
    (opt) => opt.id === optionId,
  );
  const outcome = evaluateProtocolTransition(
    graph,
    session.engineState,
    optionId,
    confirmationSource,
  );

  if (!outcome.ok) {
    if (outcome.reason === 'blocked-destination' && outcome.blockedResponse) {
      const blockedEntry: CompanionTimelineEntry = {
        topicId: session.activeTopicId,
        nodeId: previousNodeId,
        nodeKind: currentNode?.kind ?? 'action',
        questionId: currentNode?.questionId,
        optionId,
        optionSignal: matchedOptionOnCurrent?.signal ?? 'uncertain',
        confirmationSource: confirmationSource.source,
        timestampMs: nowMs,
        redirectedToTopicId: null,
        triggeredEmsAction: outcome.blockedResponse.emsAction,
        contradictionTriggered: false,
        blockedAttemptNodeId: outcome.blockedResponse.blockedNodeId,
      };
      const existingBlocked = session.timeline.some(
        (entry) =>
          entry.topicId === blockedEntry.topicId &&
          entry.nodeId === blockedEntry.nodeId &&
          entry.optionId === blockedEntry.optionId &&
          entry.blockedAttemptNodeId === blockedEntry.blockedAttemptNodeId,
      );
      return {
        nextSession: {
          ...session,
          lastBlockedOutcome: {
            attemptedOptionId: optionId,
            blockedResponse: outcome.blockedResponse,
          },
          pendingAiSuggestion: null,
          timeline: existingBlocked ? session.timeline : [...session.timeline, blockedEntry],
        },
        outcome,
      };
    }

    return {
      nextSession: session,
      outcome,
    };
  }

  const snapshot: CompanionHistorySnapshot = {
    topicId: session.activeTopicId,
    engineState: session.engineState,
    timelineLength: session.timeline.length,
    redirectNotice: session.redirectNotice,
  };

  const timelineEntry: CompanionTimelineEntry = {
    topicId: session.activeTopicId,
    nodeId: previousNodeId,
    nodeKind: currentNode?.kind ?? 'decision',
    questionId: currentNode?.questionId,
    optionId,
    optionSignal: outcome.selectedOption.signal,
    confirmationSource: confirmationSource.source,
    timestampMs: nowMs,
    redirectedToTopicId: outcome.redirectProtocolId,
    triggeredEmsAction: outcome.triggeredEmsAction,
    contradictionTriggered: Boolean(outcome.contradictionRuleTriggered),
  };

  const nextTimeline = [...session.timeline, timelineEntry];

  if (outcome.redirectProtocolId && outcome.redirectProtocolId !== session.activeTopicId) {
    const targetGraph = getProtocolGraph(outcome.redirectProtocolId);
    const inheritedContext: Partial<ProtocolSessionContext> = {
      ...outcome.nextState.context,
    };
    const redirectedEngineState = createInitialProtocolSession(targetGraph, inheritedContext);

    return {
      nextSession: {
        activeTopicId: outcome.redirectProtocolId,
        startedAtMs: session.startedAtMs,
        engineState: redirectedEngineState,
        history: [...session.history, snapshot],
        timeline: nextTimeline,
        lastBlockedOutcome: null,
        contradictionNoticeRuleIds: [],
        redirectNotice: {
          fromTopicId: session.activeTopicId,
          toTopicId: outcome.redirectProtocolId,
          viaOptionId: optionId,
        },
        pendingAiSuggestion: null,
      },
      outcome,
    };
  }

  return {
    nextSession: {
      activeTopicId: session.activeTopicId,
      startedAtMs: session.startedAtMs,
      engineState: outcome.nextState,
      history: [...session.history, snapshot],
      timeline: nextTimeline,
      lastBlockedOutcome: null,
      contradictionNoticeRuleIds: outcome.contradictionRuleTriggered
        ? Array.from(
            new Set([
              outcome.contradictionRuleTriggered.ruleId,
              ...outcome.escalationRuleIdsTriggered,
            ]),
          )
        : [],
      redirectNotice: session.redirectNotice,
      pendingAiSuggestion: null,
    },
    outcome,
  };
}

/**
 * Advances the companion session using an explicit user click on a canonical option button.
 * Only direct UI interaction may invoke this path.
 */
export function submitExplicitOptionChoice(
  session: ProtocolCompanionSessionState,
  optionId: ProtocolOptionId,
  nowMs = Date.now(),
): CompanionTransitionApplyResult {
  const confirmation: TransitionConfirmationSource = {
    source: 'user-explicit',
    confirmedByUser: true,
  };
  return applyConfirmedTransition(session, optionId, confirmation, nowMs);
}

/**
 * Stages an unconfirmed AI mapping candidate onto the current session WITHOUT
 * advancing the protocol graph or mutating engineState.
 */
export function stageAiOptionSuggestion(
  session: ProtocolCompanionSessionState,
  candidate: {
    topicId: TopicId;
    nodeId: ProtocolNodeId;
    questionId: ProtocolQuestionId;
    optionId: ProtocolOptionId;
    confidence: AiConfidenceLevel;
    inferenceSource: ActualInferenceSource;
  },
): ProtocolCompanionSessionState {
  if (candidate.topicId !== session.activeTopicId) {
    return session;
  }

  const graph = getProtocolGraph(session.activeTopicId);
  if (candidate.nodeId !== session.engineState.currentNodeId) {
    return session;
  }

  const currentNode = graph.nodes[session.engineState.currentNodeId];
  if (!currentNode || currentNode.isTerminal || !currentNode.questionId) {
    return session;
  }

  if (getNodeExecutionGateStatus(currentNode.reviewStatus) !== 'executable') {
    return session;
  }

  const aiPayload: AiOptionMappingSuggestion = {
    topicId: candidate.topicId,
    questionId: candidate.questionId,
    suggestedOptionId: candidate.optionId,
    confidence: candidate.confidence,
    isUncertain: false,
  };

  const validation = validateAiOptionMapping(
    graph,
    currentNode.id,
    aiPayload,
    PROTOCOL_GRAPHS,
    session.engineState,
  );
  if (!validation.accepted) {
    return session;
  }

  return {
    ...session,
    pendingAiSuggestion: {
      topicId: validation.topicId,
      nodeId: currentNode.id,
      questionId: validation.questionId,
      optionId: validation.optionId,
      confidence: candidate.confidence,
      inferenceSource: candidate.inferenceSource,
    },
  };
}

export function dismissPendingAiSuggestion(
  session: ProtocolCompanionSessionState,
): ProtocolCompanionSessionState {
  if (!session.pendingAiSuggestion) {
    return session;
  }
  return {
    ...session,
    pendingAiSuggestion: null,
  };
}

/**
 * Executes a staged AI suggestion ONLY after the user explicitly clicks the
 * confirmation button bound to that suggestion.
 */
export function confirmPendingAiSuggestion(
  session: ProtocolCompanionSessionState,
  nowMs = Date.now(),
): CompanionTransitionApplyResult | null {
  const suggestion = session.pendingAiSuggestion;
  if (!suggestion) {
    return null;
  }
  if (suggestion.topicId !== session.activeTopicId) {
    return null;
  }

  const graph = getProtocolGraph(session.activeTopicId);
  const currentNode = graph.nodes[session.engineState.currentNodeId];
  if (!currentNode || currentNode.id !== suggestion.nodeId) {
    return null;
  }

  const validation = validateAiOptionMapping(
    graph,
    currentNode.id,
    {
      topicId: suggestion.topicId,
      questionId: suggestion.questionId,
      suggestedOptionId: suggestion.optionId,
      confidence: suggestion.confidence,
      isUncertain: false,
    },
    PROTOCOL_GRAPHS,
    session.engineState,
  );

  if (!validation.accepted) {
    return null;
  }

  const confirmation: TransitionConfirmationSource = {
    source: 'ai-suggestion-user-confirmed',
    confirmedByUser: true,
    confirmedOptionId: validation.optionId,
  };

  return applyConfirmedTransition(session, validation.optionId, confirmation, nowMs);
}

/**
 * Moves back one answered step inside the in-memory session history, restoring
 * prior protocol engine state and cross-protocol redirects cleanly.
 */
export function stepBackCompanionSession(
  session: ProtocolCompanionSessionState,
): ProtocolCompanionSessionState {
  if (session.history.length === 0) {
    return session;
  }

  const previous = session.history[session.history.length - 1];
  if (!previous) {
    return session;
  }

  return {
    activeTopicId: previous.topicId,
    startedAtMs: session.startedAtMs,
    engineState: previous.engineState,
    history: session.history.slice(0, -1),
    timeline: session.timeline.slice(0, previous.timelineLength),
    lastBlockedOutcome: null,
    contradictionNoticeRuleIds: [],
    redirectNotice: previous.redirectNotice,
    pendingAiSuggestion: null,
  };
}

export function clearBlockedOutcomeNotice(
  session: ProtocolCompanionSessionState,
): ProtocolCompanionSessionState {
  if (!session.lastBlockedOutcome) {
    return session;
  }
  return {
    ...session,
    lastBlockedOutcome: null,
  };
}

/**
 * Computes human-readable progress metrics without fixing a uniform step count
 * across different protocols or hidden loops.
 */
export function getCompanionProgressMetrics(session: ProtocolCompanionSessionState): {
  stepNumber: number;
  answeredCount: number;
  isTerminal: boolean;
  reassessmentLoopCount: number;
  urgentEscalationActive: boolean;
  highestEmsAction: EmsEscalationLevel;
} {
  const graph = getProtocolGraph(session.activeTopicId);
  const currentNode = graph.nodes[session.engineState.currentNodeId];

  const hasUrgentCall =
    session.engineState.context.urgentEscalationActive ||
    currentNode?.kind === 'escalation' ||
    session.timeline.some((entry) => entry.triggeredEmsAction === 'urgent-call-now');

  const hasPromptCall =
    hasUrgentCall ||
    session.timeline.some((entry) => entry.triggeredEmsAction === 'prompt-call');

  const highestEmsAction: EmsEscalationLevel = hasUrgentCall
    ? 'urgent-call-now'
    : hasPromptCall
      ? 'prompt-call'
      : 'none';

  const reassessmentLoopCount = session.timeline.filter(
    (entry) => getProtocolGraph(entry.topicId).nodes[entry.nodeId]?.kind === 'reassessment',
  ).length;

  return {
    stepNumber: session.history.length + 1,
    answeredCount: session.timeline.length,
    isTerminal: Boolean(currentNode?.isTerminal),
    reassessmentLoopCount,
    urgentEscalationActive: session.engineState.context.urgentEscalationActive || hasUrgentCall,
    highestEmsAction,
  };
}

export interface CompanionHandoffEntry {
  topicId: TopicId;
  nodeId: ProtocolNodeId;
  nodeTitle: string;
  optionId: ProtocolOptionId;
  optionLabel: string;
  nodeKind: ProtocolNodeKind;
  optionSignal: OptionClinicalSignal;
  confirmationSource: TransitionConfirmationSource['source'];
  timestampMs: number | null;
  formattedTime: string | null;
  blockedAttemptNodeId?: ProtocolNodeId;
}

export interface CompanionHandoffProjection {
  activeTopicId: TopicId;
  activeTopicTitle: string;
  startedAtMs: number | null;
  formattedStartTime: string | null;
  entries: readonly CompanionHandoffEntry[];
  confirmedChecks: readonly string[];
  confirmedActions: readonly string[];
  reportedChanges: readonly string[];
  unknownDetails: readonly string[];
  derivedResponsiveness: ResponsivenessStatus;
  derivedNormalBreathing: BreathingStatus;
  answeredStepsSummary: readonly string[];
  urgentEscalationFlag: boolean;
  highestEmsAction: EmsEscalationLevel;
  redirectNotes: readonly string[];
  blockedStopNotes: readonly string[];
}

export function formatReliableClockTime(
  timestampMs: number | null | undefined,
  locale: Locale,
): string | null {
  if (typeof timestampMs !== 'number' || !Number.isFinite(timestampMs) || timestampMs <= 0) {
    return null;
  }

  try {
    const localeTag = locale === 'fr' ? 'fr-FR' : locale === 'ar' ? 'ar-u-nu-latn' : 'en-GB';
    return new Intl.DateTimeFormat(localeTag, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(timestampMs));
  } catch {
    const date = new Date(timestampMs);
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }
}

/**
 * Formats an in-memory protocol companion session into localized handoff facts
 * without persisting answers or AI text to localStorage.
 * Distinguishes confirmed answers, confirmed attempted actions, reported changes,
 * unresolved unknown keys, and reliable session timestamps.
 */
export function buildCompanionHandoffProjection(
  session: ProtocolCompanionSessionState | null | undefined,
  locale: Locale,
  t: TranslationDictionary,
): CompanionHandoffProjection | null {
  if (!session) {
    return null;
  }

  const metrics = getCompanionProgressMetrics(session);
  const entries: CompanionHandoffEntry[] = [];
  const answeredStepsSummary: string[] = [];
  const confirmedChecks: string[] = [];
  const confirmedActions: string[] = [];
  const reportedChanges: string[] = [];
  const redirectNotes: string[] = [];
  const blockedStopNotes: string[] = [];

  for (const entry of session.timeline) {
    const graph = getProtocolGraph(entry.topicId);
    const node = graph.nodes[entry.nodeId];
    if (!node) {
      continue;
    }

    const localizedNode = getLocalizedNodeCopy(locale, node);
    const matchedOption = (node.options ?? []).find((opt) => opt.id === entry.optionId);
    const optionLabel = matchedOption
      ? getLocalizedOptionCopy(locale, node.id, matchedOption).label
      : entry.optionId;

    const validTimestampMs =
      typeof entry.timestampMs === 'number' &&
      Number.isFinite(entry.timestampMs) &&
      entry.timestampMs > 0
        ? entry.timestampMs
        : null;
    const formattedTime = formatReliableClockTime(validTimestampMs, locale);
    const timePrefix = formattedTime ? `[${formattedTime}] ` : '';

    entries.push({
      topicId: entry.topicId,
      nodeId: entry.nodeId,
      nodeTitle: localizedNode.title,
      optionId: entry.optionId,
      optionLabel,
      nodeKind: entry.nodeKind,
      optionSignal: entry.optionSignal,
      confirmationSource: entry.confirmationSource,
      timestampMs: validTimestampMs,
      formattedTime,
      blockedAttemptNodeId: entry.blockedAttemptNodeId,
    });

    if (entry.blockedAttemptNodeId) {
      const blockedNode = graph.nodes[entry.blockedAttemptNodeId];
      const blockedTitle = blockedNode
        ? getLocalizedNodeCopy(locale, blockedNode).title
        : entry.blockedAttemptNodeId;
      blockedStopNotes.push(
        t.companion.handoffCompanionBlockedNote.replace('{node}', blockedTitle),
      );
      answeredStepsSummary.push(`${timePrefix}${localizedNode.title}: ${optionLabel}`);
    } else {
      const summaryLine = `${timePrefix}${localizedNode.title}: ${optionLabel}`;
      answeredStepsSummary.push(summaryLine);

      if (
        entry.nodeKind === 'action' &&
        (entry.optionSignal === 'completed-action' || entry.optionSignal === 'confirm-safe')
      ) {
        confirmedActions.push(summaryLine);
      } else if (
        entry.nodeKind === 'reassessment' ||
        entry.optionSignal === 'worsened' ||
        entry.optionSignal === 'critical-red-flag' ||
        entry.optionSignal === 'stable-or-improved' ||
        entry.optionSignal === 'unchanged'
      ) {
        reportedChanges.push(summaryLine);
      } else if (entry.optionSignal !== 'uncertain') {
        confirmedChecks.push(summaryLine);
      }
    }

    if (entry.redirectedToTopicId && entry.redirectedToTopicId !== entry.topicId) {
      redirectNotes.push(
        t.companion.handoffCompanionRedirectNote
          .replace('{from}', t.topics[entry.topicId].title)
          .replace('{to}', t.topics[entry.redirectedToTopicId].title),
      );
    }
  }

  const unknownDetails = session.engineState.unknownKeys.map((key) =>
    getLocalizedUnknownKeyLabel(locale, key),
  );

  const validStartMs =
    typeof session.startedAtMs === 'number' &&
    Number.isFinite(session.startedAtMs) &&
    session.startedAtMs > 0
      ? session.startedAtMs
      : null;

  return {
    activeTopicId: session.activeTopicId,
    activeTopicTitle: t.topics[session.activeTopicId].title,
    startedAtMs: validStartMs,
    formattedStartTime: formatReliableClockTime(validStartMs, locale),
    entries,
    confirmedChecks,
    confirmedActions,
    reportedChanges,
    unknownDetails: Array.from(new Set(unknownDetails)),
    derivedResponsiveness: session.engineState.context.responsiveness,
    derivedNormalBreathing: session.engineState.context.normalBreathing,
    answeredStepsSummary,
    urgentEscalationFlag: metrics.urgentEscalationActive,
    highestEmsAction: metrics.highestEmsAction,
    redirectNotes: Array.from(new Set(redirectNotes)),
    blockedStopNotes: Array.from(new Set(blockedStopNotes)),
  };
}
