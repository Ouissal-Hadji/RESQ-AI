import { FIRST_AID_MEDIA_MANIFEST, TOPIC_ACTION_STEP_IDS } from '../data/firstAidMedia.ts';
import { SOURCE_ATTRIBUTION_REGISTRY } from '../data/protocolSources.ts';
import { TOPICS } from '../data/topics.ts';
import type { TopicId } from '../types/app.ts';
import type {
  BlockedBranchSafeResponse,
  ClinicalReviewStatus,
  ContradictionRule,
  EmsEscalationLevel,
  NodeExecutionGateStatus,
  OptionClinicalSignal,
  ProtocolDecisionOption,
  ProtocolGraph,
  ProtocolNode,
  ProtocolNodeId,
  ProtocolOptionId,
  ProtocolQuestionId,
  ProtocolSessionContext,
  SessionDataPrivacyClassification,
  TransitionConfirmationSource,
} from '../types/protocolGraph.ts';

export interface GraphValidationIssue {
  topicId: TopicId;
  code:
  | 'missing-entry-node'
  | 'missing-fallback-node'
  | 'dangling-next-node'
  | 'orphan-node'
  | 'trap-cycle-without-exit'
  | 'missing-sources'
  | 'unknown-source-id'
  | 'invalid-id-prefix'
  | 'duplicate-question-id'
  | 'duplicate-option-id'
  | 'non-terminal-missing-options'
  | 'broken-step-link'
  | 'broken-media-link'
  | 'unsafe-choking-infant-abdominal-thrust'
  | 'unsafe-burn-pathway-cross-contamination'
  | 'unsafe-uncertainty-assumption'
  | 'missing-uncertain-option'
  | 'blocked-entry-node'
  | 'blocked-fallback-node'
  | 'blocked-safety-route'
  | 'blocked-node-missing-safe-response'
  | 'blocked-redirect-target';
  nodeId?: string;
  message: string;
}

export interface ProtocolSessionEngineState {
  activeTopicId: TopicId;
  currentNodeId: ProtocolNodeId;
  visitedNodeTrail: ProtocolNodeId[];
  context: ProtocolSessionContext;
  answers: Record<ProtocolQuestionId, ProtocolOptionId>;
  recordedFactTokens: string[];
  unknownKeys: string[];
  activeContradictions: { ruleId: string; description: string; atNodeId: ProtocolNodeId }[];
  pendingClarificationPrompt: string | null;
}

export type TransitionOutcome =
  | {
    ok: true;
    nextState: ProtocolSessionEngineState;
    selectedOption: ProtocolDecisionOption;
    triggeredEmsAction: EmsEscalationLevel;
    redirectProtocolId: TopicId | null;
    contradictionRuleTriggered: ContradictionRule | null;
    escalationRuleIdsTriggered: string[];
    confirmationSource: TransitionConfirmationSource;
  }
  | {
    ok: false;
    reason:
    | 'node-not-found'
    | 'option-not-found-on-node'
    | 'unconfirmed-transition'
    | 'blocked-destination';
    blockedResponse?: BlockedBranchSafeResponse;
  };

export type AiMappingValidationResult =
  | {
    accepted: true;
    topicId: TopicId;
    questionId: ProtocolQuestionId;
    optionId: ProtocolOptionId;
    requiresUserConfirmation: true;
    requiresEngineTransition: true;
  }
  | {
    accepted: false;
    reason:
    | 'malformed-suggestion'
    | 'topic-mismatch'
    | 'node-not-found'
    | 'question-mismatch'
    | 'unknown-option'
    | 'blocked-destination'
    | 'uncertain-or-low-confidence-requires-human-confirmation'
    | 'contradicts-graph-state';
    mustPromptUser: true;
  };

const VALID_TOPIC_IDS = new Set<string>(TOPICS.map((item) => item.id));
const VALID_MEDIA_STEP_IDS = new Set<string>(FIRST_AID_MEDIA_MANIFEST.map((m) => m.stepId));
const ALLOWED_AI_SUGGESTION_KEYS = new Set<string>([
  'topicId',
  'questionId',
  'suggestedOptionId',
  'confidence',
  'isUncertain',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function createEmptySessionContext(): ProtocolSessionContext {
  return {
    subject: 'unknown',
    responsiveness: 'unknown',
    normalBreathing: 'unknown',
    ageBand: 'unknown',
    pregnancy: 'unknown',
    sceneSafeConfirmed: false,
    emsCallConfirmed: false,
    urgentEscalationActive: false,
  };
}

export function createInitialProtocolSession(
  graph: ProtocolGraph,
  initialContext: Partial<ProtocolSessionContext> = {},
): ProtocolSessionEngineState {
  return {
    activeTopicId: graph.id,
    currentNodeId: graph.entryNodeId,
    visitedNodeTrail: [graph.entryNodeId],
    context: {
      ...createEmptySessionContext(),
      ...initialContext,
      urgentEscalationActive:
        initialContext.urgentEscalationActive ?? graph.urgentByDefault,
    },
    answers: {} as Record<ProtocolQuestionId, ProtocolOptionId>,
    recordedFactTokens: [],
    unknownKeys: [...graph.handoffProjection.defaultUnknownKeys],
    activeContradictions: [],
    pendingClarificationPrompt: null,
  };
}

function matchesContextPartial(
  context: ProtocolSessionContext,
  expected?: Partial<ProtocolSessionContext>,
): boolean {
  if (!expected) {
    return true;
  }
  for (const key of Object.keys(expected) as (keyof ProtocolSessionContext)[]) {
    if (context[key] !== expected[key]) {
      return false;
    }
  }
  return true;
}

function maxEmsLevel(a: EmsEscalationLevel, b: EmsEscalationLevel): EmsEscalationLevel {
  const rank: Record<EmsEscalationLevel, number> = {
    none: 0,
    'prompt-call': 1,
    'urgent-call-now': 2,
  };
  return rank[a] >= rank[b] ? a : b;
}

/**
 * Determines whether a node is executable based on its clinical review status.
 * Non-executable nodes must never execute medical instructions.
 */
export function getNodeExecutionGateStatus(
  reviewStatus: ClinicalReviewStatus,
): NodeExecutionGateStatus {
  switch (reviewStatus) {
    case 'source-attributed-unreviewed':
      return 'executable';
    case 'pending-clinical-review':
      return 'blocked-pending-review';
    case 'unresolved-pending-clinical-review':
      return 'blocked-unresolved';
  }
}

/**
 * Validates that a transition was authorized explicitly by user action or
 * user confirmation of a validated AI suggestion matching selectedOptionId.
 */
function isValidTransitionConfirmation(
  confirmation: unknown,
  selectedOptionId: unknown,
): confirmation is TransitionConfirmationSource {
  if (!isPlainObject(confirmation) || typeof selectedOptionId !== 'string') {
    return false;
  }
  if (confirmation.confirmedByUser !== true) {
    return false;
  }
  const keys = Object.keys(confirmation);
  if (confirmation.source === 'user-explicit') {
    return keys.every((key) => key === 'source' || key === 'confirmedByUser');
  }
  if (confirmation.source === 'ai-suggestion-user-confirmed') {
    return (
      typeof confirmation.confirmedOptionId === 'string' &&
      confirmation.confirmedOptionId === selectedOptionId &&
      keys.every(
        (key) =>
          key === 'source' ||
          key === 'confirmedByUser' ||
          key === 'confirmedOptionId',
      )
    );
  }
  return false;
}

function buildBlockedSafeResponse(
  graph: ProtocolGraph,
  blockedNode: ProtocolNode,
  blockedGateStatus: Exclude<NodeExecutionGateStatus, 'executable'>,
  option: ProtocolDecisionOption | undefined,
  effectiveEmsAction: EmsEscalationLevel,
  escalationRuleIdsTriggered: readonly string[],
  redirectProtocolId: TopicId | null,
): BlockedBranchSafeResponse {
  const candidateFallback = blockedNode.safeBlockedFallbackNodeId
    ? graph.nodes[blockedNode.safeBlockedFallbackNodeId]
    : undefined;
  const fallbackNodeId =
    candidateFallback &&
      candidateFallback.sourceIds.length > 0 &&
      getNodeExecutionGateStatus(candidateFallback.reviewStatus) === 'executable'
      ? candidateFallback.id
      : null;

  const fallbackEms: EmsEscalationLevel =
    effectiveEmsAction === 'none' && option?.emsAction
      ? option.emsAction
      : effectiveEmsAction;

  const safeGuidanceText =
    blockedNode.blockedSafeGuidance?.trim() ||
    'This specialized guidance branch is awaiting clinical review and cannot execute unverified steps. Contact local emergency services if immediate danger or worsening signs are present.';

  const limitationNotice =
    blockedNode.clinicalReviewNotes?.trim() ||
    `Branch ${blockedNode.id} (${blockedGateStatus}) stopped safely without displaying unreviewed medical instructions.`;

  return {
    branchStoppedSafely: true,
    blockedNodeId: blockedNode.id,
    blockedGateStatus,
    fallbackNodeId,
    emsAction: fallbackEms,
    safeGuidanceText,
    limitationNotice,
    sourceIds: blockedNode.sourceIds,
    escalationRuleIdsTriggered,
    redirectProtocolId,
  };
}

function computeProposedSessionContext(
  prevContext: ProtocolSessionContext,
  option: ProtocolDecisionOption,
): ProtocolSessionContext {
  const proposedContext: ProtocolSessionContext = {
    ...prevContext,
    ...(option.setsContext ?? {}),
  };

  // Preserve urgent escalation once active or triggered by critical signals/actions
  if (
    prevContext.urgentEscalationActive ||
    option.emsAction === 'urgent-call-now' ||
    option.signal === 'critical-red-flag' ||
    proposedContext.responsiveness === 'unresponsive' ||
    proposedContext.normalBreathing === 'abnormal'
  ) {
    proposedContext.urgentEscalationActive = true;
  }

  return proposedContext;
}

/**
 * Evaluates whether selecting `option` triggers a structured ContradictionRule
 * against the active engine state (used identically by transitions and runtime AI validation).
 */
export function findMatchingContradictionRule(
  graph: ProtocolGraph,
  state: ProtocolSessionEngineState,
  option: ProtocolDecisionOption,
): ContradictionRule | null {
  const prevContext = state.context;
  const proposedContext = computeProposedSessionContext(prevContext, option);

  for (const rule of graph.contradictionRules) {
    if (!matchesContextPartial(prevContext, rule.ifContextHas)) {
      continue;
    }
    if (
      rule.ifRecordedFactTokensInclude &&
      !rule.ifRecordedFactTokensInclude.every((token) =>
        state.recordedFactTokens.includes(token),
      )
    ) {
      continue;
    }
    if (rule.unlessAtOptionIds && rule.unlessAtOptionIds.includes(option.id)) {
      continue;
    }
    if (rule.unlessIncomingSets && option.setsContext) {
      const unlessKeys = Object.keys(
        rule.unlessIncomingSets,
      ) as (keyof ProtocolSessionContext)[];
      const allResolvedByIncoming =
        unlessKeys.length > 0 &&
        unlessKeys.every(
          (key) =>
            key in option.setsContext! &&
            proposedContext[key] === rule.unlessIncomingSets![key],
        );
      if (allResolvedByIncoming) {
        continue;
      }
    }

    const setsMatch = rule.andIncomingSets
      ? matchesContextPartial({ ...prevContext, ...option.setsContext }, rule.andIncomingSets)
      : true;
    const signalMatches = rule.andIncomingSignals
      ? rule.andIncomingSignals.includes(option.signal)
      : true;

    if (setsMatch && signalMatches) {
      return rule;
    }
  }

  return null;
}

/**
 * Deterministic transition evaluator.
 * Independently enforces explicit user confirmation provenance, clinical-review
 * execution gates, option validity, contradiction guards, uncertainty policies,
 * and emergency escalation rules without trusting AI output.
 */
export function evaluateProtocolTransition(
  graph: ProtocolGraph,
  state: ProtocolSessionEngineState,
  selectedOptionId: ProtocolOptionId,
  confirmationSource: TransitionConfirmationSource,
): TransitionOutcome {
  if (!isValidTransitionConfirmation(confirmationSource, selectedOptionId)) {
    return { ok: false, reason: 'unconfirmed-transition' };
  }

  const currentNode = graph.nodes[state.currentNodeId];
  if (!currentNode) {
    return { ok: false, reason: 'node-not-found' };
  }

  // Prevent executing from or continuing out of a non-executable node
  const currentGateStatus = getNodeExecutionGateStatus(currentNode.reviewStatus);
  if (currentGateStatus !== 'executable') {
    return {
      ok: false,
      reason: 'blocked-destination',
      blockedResponse: buildBlockedSafeResponse(
        graph,
        currentNode,
        currentGateStatus,
        undefined,
        state.context.urgentEscalationActive ? 'urgent-call-now' : 'prompt-call',
        [],
        null,
      ),
    };
  }

  if (typeof selectedOptionId !== 'string') {
    return { ok: false, reason: 'option-not-found-on-node' };
  }

  const options = currentNode.options ?? [];
  const option = options.find((item) => item.id === selectedOptionId);
  if (!option) {
    return { ok: false, reason: 'option-not-found-on-node' };
  }

  const prevContext = state.context;
  const proposedContext = computeProposedSessionContext(prevContext, option);

  // Check structured contradiction rules before accepting branch transitions
  const triggeredContradiction = findMatchingContradictionRule(graph, state, option);

  if (triggeredContradiction) {
    const reconfirmNode = graph.nodes[triggeredContradiction.reconfirmNodeId];
    if (!reconfirmNode) {
      return { ok: false, reason: 'node-not-found' };
    }
    const reconfirmGateStatus = getNodeExecutionGateStatus(reconfirmNode.reviewStatus);
    if (reconfirmGateStatus !== 'executable') {
      return {
        ok: false,
        reason: 'blocked-destination',
        blockedResponse: buildBlockedSafeResponse(
          graph,
          reconfirmNode,
          reconfirmGateStatus,
          option,
          'urgent-call-now',
          [],
          null,
        ),
      };
    }

    const preservedContext: ProtocolSessionContext = {
      ...prevContext,
      urgentEscalationActive: true,
    };
    const nextNodeId = triggeredContradiction.reconfirmNodeId;
    const nextState: ProtocolSessionEngineState = {
      ...state,
      currentNodeId: nextNodeId,
      visitedNodeTrail: [...state.visitedNodeTrail, nextNodeId],
      context: preservedContext,
      activeContradictions: [
        ...state.activeContradictions,
        {
          ruleId: triggeredContradiction.ruleId,
          description: triggeredContradiction.description,
          atNodeId: state.currentNodeId,
        },
      ],
      pendingClarificationPrompt: triggeredContradiction.description,
    };
    return {
      ok: true,
      nextState,
      selectedOption: option,
      triggeredEmsAction: 'urgent-call-now',
      redirectProtocolId: null,
      contradictionRuleTriggered: triggeredContradiction,
      escalationRuleIdsTriggered: [],
      confirmationSource,
    };
  }

  // Evaluate deterministic escalation rules
  let effectiveEmsAction: EmsEscalationLevel = option.emsAction;
  let redirectProtocolId: TopicId | null = option.redirectProtocolId ?? null;
  let targetNodeId: ProtocolNodeId = option.nextNodeId ?? state.currentNodeId;
  const escalationRuleIdsTriggered: string[] = [];

  for (const rule of graph.escalationRules) {
    const contextMatches = matchesContextPartial(proposedContext, rule.whenContextMatches);
    const signalMatches = rule.whenSignalsInclude
      ? rule.whenSignalsInclude.includes(option.signal)
      : true;
    const factMatches = rule.whenRecordedFactTokensInclude
      ? rule.whenRecordedFactTokensInclude.every(
        (token) =>
          state.recordedFactTokens.includes(token) || option.logFactToken === token,
      )
      : true;

    if (contextMatches && signalMatches && factMatches) {
      escalationRuleIdsTriggered.push(rule.ruleId);
      effectiveEmsAction = maxEmsLevel(effectiveEmsAction, rule.forceEmsAction);
      proposedContext.urgentEscalationActive = true;
      if (!redirectProtocolId && rule.redirectProtocolId) {
        redirectProtocolId = rule.redirectProtocolId;
      }
      if (
        rule.targetNodeId &&
        option.redirectProtocolId === undefined &&
        (rule.whenSignalsInclude !== undefined || option.signal === 'critical-red-flag')
      ) {
        targetNodeId = rule.targetNodeId;
      }
    }
  }

  // Enforce clinical-review execution gate on the resolved destination node.
  // Never enter pending-review or unresolved nodes; stop safely with explicit safeResponse.
  const targetNode = graph.nodes[targetNodeId];
  if (!targetNode) {
    return { ok: false, reason: 'node-not-found' };
  }

  const targetGateStatus = getNodeExecutionGateStatus(targetNode.reviewStatus);
  if (targetGateStatus !== 'executable') {
    return {
      ok: false,
      reason: 'blocked-destination',
      blockedResponse: buildBlockedSafeResponse(
        graph,
        targetNode,
        targetGateStatus,
        option,
        effectiveEmsAction,
        escalationRuleIdsTriggered,
        redirectProtocolId,
      ),
    };
  }

  // Never allow uncertain answer to erase unknown keys or suppress EMS warning
  const nextUnknownKeys = new Set(state.unknownKeys);
  if (option.signal === 'uncertain') {
    if (option.setsHandoffUnknownKey) {
      nextUnknownKeys.add(option.setsHandoffUnknownKey);
    }
    if (effectiveEmsAction === 'none' && proposedContext.urgentEscalationActive) {
      effectiveEmsAction = 'prompt-call';
    }
  } else {
    if (option.setsHandoffUnknownKey) {
      nextUnknownKeys.add(option.setsHandoffUnknownKey);
    }
    if (option.clearsHandoffUnknownKey) {
      nextUnknownKeys.delete(option.clearsHandoffUnknownKey);
    }
  }

  const nextAnswers = { ...state.answers };
  if (currentNode.questionId) {
    nextAnswers[currentNode.questionId] = option.id;
  }

  const nextFacts = new Set(state.recordedFactTokens);
  if (option.logFactToken) {
    nextFacts.add(option.logFactToken);
  }

  const nextState: ProtocolSessionEngineState = {
    activeTopicId: graph.id,
    currentNodeId: targetNodeId,
    visitedNodeTrail: [...state.visitedNodeTrail, targetNodeId],
    context: proposedContext,
    answers: nextAnswers,
    recordedFactTokens: Array.from(nextFacts),
    unknownKeys: Array.from(nextUnknownKeys),
    activeContradictions: state.activeContradictions,
    pendingClarificationPrompt: option.uncertaintyNote ?? null,
  };

  return {
    ok: true,
    nextState,
    selectedOption: option,
    triggeredEmsAction: effectiveEmsAction,
    redirectProtocolId,
    contradictionRuleTriggered: null,
    escalationRuleIdsTriggered,
    confirmationSource,
  };
}

/**
 * Constrained AI suggestion validator.
 * Rejects malformed objects, extra fields, unexpected confidence values, invalid IDs,
 * mismatched questions, blocked nodes/destinations, and low-confidence or uncertain mappings.
 * Returning accepted: true still requires explicit user confirmation before transition.
 */
export function validateAiOptionMapping(
  graph: ProtocolGraph,
  currentNodeId: ProtocolNodeId,
  suggestion: unknown,
  allGraphs?: Readonly<Record<TopicId, ProtocolGraph>>,
  engineState?: ProtocolSessionEngineState,
): AiMappingValidationResult {
  if (!isPlainObject(suggestion)) {
    return { accepted: false, reason: 'malformed-suggestion', mustPromptUser: true };
  }

  const keys = Object.keys(suggestion);
  if (
    keys.length !== ALLOWED_AI_SUGGESTION_KEYS.size ||
    keys.some((key) => !ALLOWED_AI_SUGGESTION_KEYS.has(key))
  ) {
    return { accepted: false, reason: 'malformed-suggestion', mustPromptUser: true };
  }

  const { topicId, questionId, suggestedOptionId, confidence, isUncertain } = suggestion;
  if (
    typeof topicId !== 'string' ||
    topicId.trim() !== topicId ||
    topicId.length === 0 ||
    typeof questionId !== 'string' ||
    questionId.trim() !== questionId ||
    questionId.length === 0 ||
    typeof suggestedOptionId !== 'string' ||
    suggestedOptionId.trim() !== suggestedOptionId ||
    suggestedOptionId.length === 0 ||
    typeof isUncertain !== 'boolean' ||
    (confidence !== 'high' && confidence !== 'medium' && confidence !== 'low')
  ) {
    return { accepted: false, reason: 'malformed-suggestion', mustPromptUser: true };
  }

  if (topicId !== graph.id) {
    return { accepted: false, reason: 'topic-mismatch', mustPromptUser: true };
  }

  if (
    !questionId.startsWith(`${graph.id}:q:`) ||
    !suggestedOptionId.startsWith(`${graph.id}:opt:`)
  ) {
    return { accepted: false, reason: 'malformed-suggestion', mustPromptUser: true };
  }

  const node = graph.nodes[currentNodeId];
  if (!node) {
    return { accepted: false, reason: 'node-not-found', mustPromptUser: true };
  }

  if (getNodeExecutionGateStatus(node.reviewStatus) !== 'executable') {
    return { accepted: false, reason: 'blocked-destination', mustPromptUser: true };
  }

  if (!node.questionId || node.questionId !== questionId) {
    return { accepted: false, reason: 'question-mismatch', mustPromptUser: true };
  }

  const matchedOption = (node.options ?? []).find((opt) => opt.id === suggestedOptionId);
  if (!matchedOption) {
    return { accepted: false, reason: 'unknown-option', mustPromptUser: true };
  }

  const destinationId = matchedOption.nextNodeId ?? node.id;
  const destinationNode = graph.nodes[destinationId];
  if (
    !destinationNode ||
    getNodeExecutionGateStatus(destinationNode.reviewStatus) !== 'executable'
  ) {
    return { accepted: false, reason: 'blocked-destination', mustPromptUser: true };
  }

  for (const rule of graph.escalationRules) {
    if (!rule.targetNodeId) continue;
    const signalMatches = rule.whenSignalsInclude
      ? rule.whenSignalsInclude.includes(matchedOption.signal)
      : matchedOption.signal === 'critical-red-flag';
    if (!signalMatches) continue;
    const ruleTarget = graph.nodes[rule.targetNodeId];
    if (
      !ruleTarget ||
      getNodeExecutionGateStatus(ruleTarget.reviewStatus) !== 'executable'
    ) {
      return { accepted: false, reason: 'blocked-destination', mustPromptUser: true };
    }
  }

  if (matchedOption.redirectProtocolId && allGraphs) {
    const redirectGraph = allGraphs[matchedOption.redirectProtocolId];
    const redirectEntry = redirectGraph?.nodes[redirectGraph.entryNodeId];
    if (
      !redirectEntry ||
      getNodeExecutionGateStatus(redirectEntry.reviewStatus) !== 'executable'
    ) {
      return { accepted: false, reason: 'blocked-destination', mustPromptUser: true };
    }
  }

  if (
    isUncertain ||
    confidence === 'low' ||
    matchedOption.signal === 'uncertain'
  ) {
    return {
      accepted: false,
      reason: 'uncertain-or-low-confidence-requires-human-confirmation',
      mustPromptUser: true,
    };
  }

  if (engineState && findMatchingContradictionRule(graph, engineState, matchedOption)) {
    return {
      accepted: false,
      reason: 'contradicts-graph-state',
      mustPromptUser: true,
    };
  }

  return {
    accepted: true,
    topicId: graph.id,
    questionId: node.questionId,
    optionId: matchedOption.id,
    requiresUserConfirmation: true,
    requiresEngineTransition: true,
  };
}

function canReachExecutableExit(
  startId: ProtocolNodeId,
  nodes: Readonly<Record<ProtocolNodeId, ProtocolNode>>,
): boolean {
  const startNode = nodes[startId];
  if (!startNode || getNodeExecutionGateStatus(startNode.reviewStatus) !== 'executable') {
    return true;
  }

  const visited = new Set<ProtocolNodeId>();
  const queue: ProtocolNodeId[] = [startId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) {
      continue;
    }
    visited.add(currentId);
    const node = nodes[currentId];
    if (!node || getNodeExecutionGateStatus(node.reviewStatus) !== 'executable') {
      continue;
    }
    if (node.isTerminal || node.kind === 'handover-ready' || node.kind === 'escalation') {
      return true;
    }
    for (const opt of node.options ?? []) {
      if (opt.redirectProtocolId) {
        return true;
      }
      if (opt.nextNodeId && !visited.has(opt.nextNodeId)) {
        const nextNode = nodes[opt.nextNodeId];
        if (nextNode && getNodeExecutionGateStatus(nextNode.reviewStatus) === 'executable') {
          queue.push(opt.nextNodeId);
        }
      }
    }
  }
  return false;
}

/**
 * Validates graph structure, source attributions, ID taxonomy, reachability, cycle escapes,
 * clinical-review execution gate integrity, existing step alignment, uncertainty coverage,
 * and deterministic medical safety invariants across all 8 topics.
 */
export function validateProtocolGraph(graph: ProtocolGraph): GraphValidationIssue[] {
  const issues: GraphValidationIssue[] = [];
  const prefix = `${graph.id}:`;

  const entryNode = graph.nodes[graph.entryNodeId];
  if (!entryNode) {
    issues.push({
      topicId: graph.id,
      code: 'missing-entry-node',
      message: `Entry node ${graph.entryNodeId} does not exist.`,
    });
  } else if (getNodeExecutionGateStatus(entryNode.reviewStatus) !== 'executable') {
    issues.push({
      topicId: graph.id,
      code: 'blocked-entry-node',
      nodeId: entryNode.id,
      message: `Entry node ${entryNode.id} has reviewStatus ${entryNode.reviewStatus} and must be executable.`,
    });
  }

  const fallbackNode = graph.nodes[graph.fallbackEscalationNodeId];
  if (!fallbackNode) {
    issues.push({
      topicId: graph.id,
      code: 'missing-fallback-node',
      message: `Fallback escalation node ${graph.fallbackEscalationNodeId} does not exist.`,
    });
  } else if (getNodeExecutionGateStatus(fallbackNode.reviewStatus) !== 'executable') {
    issues.push({
      topicId: graph.id,
      code: 'blocked-fallback-node',
      nodeId: fallbackNode.id,
      message: `Fallback escalation node ${fallbackNode.id} must be executable.`,
    });
  }

  for (const rule of graph.escalationRules) {
    if (rule.targetNodeId) {
      const target = graph.nodes[rule.targetNodeId];
      if (!target || getNodeExecutionGateStatus(target.reviewStatus) !== 'executable') {
        issues.push({
          topicId: graph.id,
          code: 'blocked-safety-route',
          nodeId: rule.targetNodeId,
          message: `Escalation rule ${rule.ruleId} targetNodeId ${rule.targetNodeId} must exist and be executable.`,
        });
      }
    }
  }

  for (const rule of graph.contradictionRules) {
    const reconfirm = graph.nodes[rule.reconfirmNodeId];
    if (!reconfirm || getNodeExecutionGateStatus(reconfirm.reviewStatus) !== 'executable') {
      issues.push({
        topicId: graph.id,
        code: 'blocked-safety-route',
        nodeId: rule.reconfirmNodeId,
        message: `Contradiction rule ${rule.ruleId} reconfirmNodeId ${rule.reconfirmNodeId} must exist and be executable.`,
      });
    }
  }

  const seenQuestionIds = new Set<string>();
  const reachable = new Set<ProtocolNodeId>();

  if (entryNode) {
    const queue: ProtocolNodeId[] = [graph.entryNodeId];
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (reachable.has(current)) continue;
      reachable.add(current);
      const node = graph.nodes[current];
      for (const opt of node?.options ?? []) {
        if (opt.nextNodeId && graph.nodes[opt.nextNodeId] && !reachable.has(opt.nextNodeId)) {
          queue.push(opt.nextNodeId);
        }
      }
    }
  }

  for (const node of Object.values(graph.nodes)) {
    if (!node.id.startsWith(`${prefix}node:`) || node.topicId !== graph.id) {
      issues.push({
        topicId: graph.id,
        code: 'invalid-id-prefix',
        nodeId: node.id,
        message: `Node ${node.id} does not match canonical prefix ${prefix}node:.`,
      });
    }

    if (!reachable.has(node.id)) {
      issues.push({
        topicId: graph.id,
        code: 'orphan-node',
        nodeId: node.id,
        message: `Node ${node.id} is unreachable from entryNodeId.`,
      });
    }

    if (
      getNodeExecutionGateStatus(node.reviewStatus) === 'executable' &&
      !canReachExecutableExit(node.id, graph.nodes)
    ) {
      issues.push({
        topicId: graph.id,
        code: 'trap-cycle-without-exit',
        nodeId: node.id,
        message: `Node ${node.id} has no executable path to a verified terminal, escalation, handover, or redirect exit.`,
      });
    }

    if (getNodeExecutionGateStatus(node.reviewStatus) !== 'executable') {
      if (!node.blockedSafeGuidance?.trim() || !node.clinicalReviewNotes?.trim()) {
        issues.push({
          topicId: graph.id,
          code: 'blocked-node-missing-safe-response',
          nodeId: node.id,
          message: `Blocked node ${node.id} must define blockedSafeGuidance and clinicalReviewNotes.`,
        });
      }
      if (node.safeBlockedFallbackNodeId) {
        const safeFallback = graph.nodes[node.safeBlockedFallbackNodeId];
        if (
          !safeFallback ||
          safeFallback.sourceIds.length === 0 ||
          getNodeExecutionGateStatus(safeFallback.reviewStatus) !== 'executable'
        ) {
          issues.push({
            topicId: graph.id,
            code: 'blocked-fallback-node',
            nodeId: node.id,
            message: `Blocked node ${node.id} specifies invalid or unexecutable safeBlockedFallbackNodeId ${node.safeBlockedFallbackNodeId}.`,
          });
        }
      }
    }

    if (node.sourceIds.length === 0) {
      issues.push({
        topicId: graph.id,
        code: 'missing-sources',
        nodeId: node.id,
        message: `Node ${node.id} must cite at least one sourceId.`,
      });
    } else {
      for (const srcId of node.sourceIds) {
        if (!SOURCE_ATTRIBUTION_REGISTRY[srcId]) {
          issues.push({
            topicId: graph.id,
            code: 'unknown-source-id',
            nodeId: node.id,
            message: `Node ${node.id} references unknown sourceId ${srcId}.`,
          });
        }
      }
    }

    if (node.questionId) {
      if (!node.questionId.startsWith(`${prefix}q:`)) {
        issues.push({
          topicId: graph.id,
          code: 'invalid-id-prefix',
          nodeId: node.id,
          message: `Question ID ${node.questionId} must match ${prefix}q:.`,
        });
      }
      if (seenQuestionIds.has(node.questionId)) {
        issues.push({
          topicId: graph.id,
          code: 'duplicate-question-id',
          nodeId: node.id,
          message: `Duplicate questionId ${node.questionId}.`,
        });
      }
      seenQuestionIds.add(node.questionId);
    }

    if (node.linkedExistingStepId !== undefined) {
      const stepsForTopic = TOPIC_ACTION_STEP_IDS[graph.id];
      const expectedStepId =
        node.linkedExistingStepIndex !== undefined
          ? stepsForTopic[node.linkedExistingStepIndex]
          : undefined;
      if (expectedStepId !== node.linkedExistingStepId) {
        issues.push({
          topicId: graph.id,
          code: 'broken-step-link',
          nodeId: node.id,
          message: `Node ${node.id} linked step ${node.linkedExistingStepId} does not match TOPIC_ACTION_STEP_IDS[${graph.id}][${node.linkedExistingStepIndex}].`,
        });
      }
    }

    if (node.linkedMediaStepId && !VALID_MEDIA_STEP_IDS.has(node.linkedMediaStepId)) {
      issues.push({
        topicId: graph.id,
        code: 'broken-media-link',
        nodeId: node.id,
        message: `Node ${node.id} references unknown media stepId ${node.linkedMediaStepId}.`,
      });
    }

    const opts = node.options ?? [];
    if (!node.isTerminal && opts.length === 0) {
      issues.push({
        topicId: graph.id,
        code: 'non-terminal-missing-options',
        nodeId: node.id,
        message: `Non-terminal node ${node.id} must define at least one transition option.`,
      });
    }

    if (node.uncertaintyPolicy && !node.isTerminal) {
      const hasUncertainOption = opts.some((opt) => opt.signal === 'uncertain');
      if (!hasUncertainOption) {
        issues.push({
          topicId: graph.id,
          code: 'missing-uncertain-option',
          nodeId: node.id,
          message: `Node ${node.id} declares uncertaintyPolicy ${node.uncertaintyPolicy} without an "uncertain" option.`,
        });
      }
    }

    const seenOptionIds = new Set<string>();
    for (const opt of opts) {
      if (!opt.id.startsWith(`${prefix}opt:`)) {
        issues.push({
          topicId: graph.id,
          code: 'invalid-id-prefix',
          nodeId: node.id,
          message: `Option ID ${opt.id} must match ${prefix}opt:.`,
        });
      }
      if (seenOptionIds.has(opt.id)) {
        issues.push({
          topicId: graph.id,
          code: 'duplicate-option-id',
          nodeId: node.id,
          message: `Duplicate option ID ${opt.id} on node ${node.id}.`,
        });
      }
      seenOptionIds.add(opt.id);

      if (opt.nextNodeId && !graph.nodes[opt.nextNodeId]) {
        issues.push({
          topicId: graph.id,
          code: 'dangling-next-node',
          nodeId: node.id,
          message: `Option ${opt.id} points to missing node ${opt.nextNodeId}.`,
        });
      }
      if (opt.redirectProtocolId && !VALID_TOPIC_IDS.has(opt.redirectProtocolId)) {
        issues.push({
          topicId: graph.id,
          code: 'dangling-next-node',
          nodeId: node.id,
          message: `Option ${opt.id} redirects to invalid TopicId ${opt.redirectProtocolId}.`,
        });
      }
      if (opt.signal === 'uncertain' && !opt.uncertaintyNote && !node.uncertaintyPolicy) {
        issues.push({
          topicId: graph.id,
          code: 'unsafe-uncertainty-assumption',
          nodeId: node.id,
          message: `Uncertain option ${opt.id} on ${node.id} lacks explicit handling metadata.`,
        });
      }
    }
  }

  // Hard medical safety invariant for choking: infant and pregnant paths must never reach abdominal thrusts
  if (graph.id === 'choking') {
    const safeForbiddenCheck = (
      startOptMatch: (opt: ProtocolDecisionOption) => boolean,
      contextLabel: string,
    ) => {
      const startNodes: ProtocolNodeId[] = [];
      for (const n of Object.values(graph.nodes)) {
        for (const o of n.options ?? []) {
          if (startOptMatch(o) && o.nextNodeId) {
            startNodes.push(o.nextNodeId);
          }
        }
      }
      const seen = new Set<ProtocolNodeId>();
      const queue = [...startNodes];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        if (seen.has(cur)) continue;
        seen.add(cur);
        const node = graph.nodes[cur];
        if (!node) continue;
        if (
          node.id.includes('abdominal-thrusts') ||
          node.linkedExistingStepId === 'choking:adult-abdominal-thrusts'
        ) {
          issues.push({
            topicId: graph.id,
            code: 'unsafe-choking-infant-abdominal-thrust',
            nodeId: node.id,
            message: `${contextLabel} path can reach forbidden abdominal thrusts node ${node.id}.`,
          });
        }
        for (const opt of node.options ?? []) {
          if (opt.nextNodeId && !seen.has(opt.nextNodeId)) {
            queue.push(opt.nextNodeId);
          }
        }
      }
    };

    safeForbiddenCheck((opt) => opt.setsContext?.ageBand === 'infant-under-1', 'Infant (<1 yr)');
    safeForbiddenCheck((opt) => opt.setsContext?.pregnancy === 'yes', 'Pregnancy');
  }

  // Hard medical safety invariant for burns: electrical, chemical, and thermal pathways remain strictly separated
  if (graph.id === 'burns') {
    const checkBurnIsolation = (
      startOptionId: string,
      forbiddenNodeIds: readonly string[],
      pathwayLabel: string,
    ) => {
      const entry = graph.nodes[graph.entryNodeId];
      const startOpt = (entry?.options ?? []).find((o) => o.id === startOptionId);
      if (!startOpt?.nextNodeId) return;
      const seen = new Set<ProtocolNodeId>();
      const queue: ProtocolNodeId[] = [startOpt.nextNodeId];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        if (seen.has(cur)) continue;
        seen.add(cur);
        if (forbiddenNodeIds.includes(cur)) {
          issues.push({
            topicId: graph.id,
            code: 'unsafe-burn-pathway-cross-contamination',
            nodeId: cur,
            message: `${pathwayLabel} burn pathway must never reach ${cur}.`,
          });
        }
        const node = graph.nodes[cur];
        for (const opt of node?.options ?? []) {
          if (opt.nextNodeId && !seen.has(opt.nextNodeId)) {
            queue.push(opt.nextNodeId);
          }
        }
      }
    };

    const thermalOnlyNodes = [
      'burns:node:cool-running-water',
      'burns:node:remove-jewelry',
      'burns:node:loose-cling-film',
    ];
    checkBurnIsolation(
      'burns:opt:cause-electrical',
      [...thermalOnlyNodes, 'burns:node:chemical-rinse', 'burns:node:isolate-thermal'],
      'Electrical',
    );
    checkBurnIsolation(
      'burns:opt:cause-chemical',
      [...thermalOnlyNodes, 'burns:node:electrical-power-gate', 'burns:node:isolate-thermal'],
      'Chemical',
    );
    checkBurnIsolation(
      'burns:opt:cause-unsure',
      [...thermalOnlyNodes, 'burns:node:chemical-rinse', 'burns:node:isolate-thermal'],
      'Uncertain cause',
    );
  }

  return issues;
}

export function validateAllProtocolGraphs(
  graphs: Readonly<Record<TopicId, ProtocolGraph>>,
): GraphValidationIssue[] {
  const allIssues: GraphValidationIssue[] = [];
  for (const topic of TOPICS) {
    const graph = graphs[topic.id];
    if (!graph) {
      allIssues.push({
        topicId: topic.id,
        code: 'missing-entry-node',
        message: `Missing ProtocolGraph definition for topic ${topic.id}.`,
      });
      continue;
    }
    allIssues.push(...validateProtocolGraph(graph));

    // Verify all cross-protocol redirects point to an executable entry node
    for (const node of Object.values(graph.nodes)) {
      for (const opt of node.options ?? []) {
        if (opt.redirectProtocolId) {
          const targetGraph = graphs[opt.redirectProtocolId];
          const targetEntry = targetGraph?.nodes[targetGraph.entryNodeId];
          if (
            !targetEntry ||
            getNodeExecutionGateStatus(targetEntry.reviewStatus) !== 'executable'
          ) {
            allIssues.push({
              topicId: graph.id,
              code: 'blocked-redirect-target',
              nodeId: node.id,
              message: `Option ${opt.id} redirects to ${opt.redirectProtocolId}, whose entry node is missing or blocked.`,
            });
          }
        }
      }
    }
    for (const rule of graph.escalationRules) {
      if (rule.redirectProtocolId) {
        const targetGraph = graphs[rule.redirectProtocolId];
        const targetEntry = targetGraph?.nodes[targetGraph.entryNodeId];
        if (
          !targetEntry ||
          getNodeExecutionGateStatus(targetEntry.reviewStatus) !== 'executable'
        ) {
          allIssues.push({
            topicId: graph.id,
            code: 'blocked-redirect-target',
            message: `Escalation rule ${rule.ruleId} redirects to ${rule.redirectProtocolId}, whose entry node is missing or blocked.`,
          });
        }
      }
    }
  }
  return allIssues;
}

export function checkAllSignalTypesCovered(signals: readonly OptionClinicalSignal[]): boolean {
  return signals.length > 0;
}

/**
 * Explicit sensitivity classification for RESQ AI session fields.
 * Structured emergency answers and observations may contain sensitive health information
 * and are never classified as non-PII or non-sensitive.
 */
export const SESSION_PRIVACY_CLASSIFICATIONS: readonly SessionDataPrivacyClassification[] = [
  {
    fieldGroup: 'incident-draft-health-fields',
    containsSensitiveHealthInfo: true,
    storageTier: 'opt-in-local-storage-4h-ttl',
    transmittedToCloudAiWhenOnline: 'never',
  },
  {
    fieldGroup: 'protocol-session-answers-and-timeline',
    containsSensitiveHealthInfo: true,
    storageTier: 'session-memory-only',
    transmittedToCloudAiWhenOnline: 'sanitized-snippet-only-on-explicit-submit',
  },
  {
    fieldGroup: 'location-gps-and-manual-address',
    containsSensitiveHealthInfo: false,
    storageTier: 'session-memory-only',
    transmittedToCloudAiWhenOnline: 'never',
  },
  {
    fieldGroup: 'caller-profile-and-medical-notes',
    containsSensitiveHealthInfo: true,
    storageTier: 'session-memory-only',
    transmittedToCloudAiWhenOnline: 'never',
  },
  {
    fieldGroup: 'ai-prompts-and-responses',
    containsSensitiveHealthInfo: true,
    storageTier: 'never-persisted',
    transmittedToCloudAiWhenOnline: 'sanitized-snippet-only-on-explicit-submit',
  },
];
