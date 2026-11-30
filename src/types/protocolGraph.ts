import type { BreathingStatus, IncidentSubject, ResponsivenessStatus, TopicId } from './app.ts';

/**
 * Canonical identifier conventions for interactive protocol graphs:
 * - Node IDs:     "<topicId>:node:<slug>"
 * - Question IDs: "<topicId>:q:<slug>"
 * - Option IDs:   "<topicId>:opt:<slug>"
 * - Source IDs:   "<topicId>:src:<org>-<slug>"
 */
export type ProtocolNodeId = `${TopicId}:node:${string}`;
export type ProtocolQuestionId = `${TopicId}:q:${string}`;
export type ProtocolOptionId = `${TopicId}:opt:${string}`;
export type ProtocolSourceId = `${TopicId}:src:${string}`;

export type ProtocolNodeKind =
  | 'safety-check'
  | 'decision'
  | 'action'
  | 'reassessment'
  | 'escalation'
  | 'handover-ready';

/**
 * Distinguishes content directly carried from RESQ AI's verified sourced steps
 * vs. structured flow proposals that require qualified medical review before release.
 * Clinical approval values are intentionally excluded until formal clinician sign-off occurs.
 */
export type ProtocolContentOrigin =
  | 'existing-sourced-step'
  | 'structured-branch-from-existing-sources'
  | 'proposed-requires-clinical-review';

export type ClinicalReviewStatus =
  | 'source-attributed-unreviewed'
  | 'pending-clinical-review'
  | 'unresolved-pending-clinical-review';

export type OptionClinicalSignal =
  | 'confirm-safe'
  | 'completed-action'
  | 'stable-or-improved'
  | 'unchanged'
  | 'worsened'
  | 'critical-red-flag'
  | 'uncertain';

export type EmsEscalationLevel = 'none' | 'prompt-call' | 'urgent-call-now';

export type UncertaintyHandlingPolicy =
  | 'treat-as-worst-safe-case'
  | 'request-clarification-keep-safe-warnings'
  | 'escalate-ems-precaution';

export type AgeBandContext = 'unknown' | 'adult-or-child-over-1' | 'infant-under-1';
export type PregnancyContext = 'unknown' | 'yes' | 'no';

export interface ProtocolSessionContext {
  subject: IncidentSubject;
  responsiveness: ResponsivenessStatus;
  normalBreathing: BreathingStatus;
  ageBand: AgeBandContext;
  pregnancy: PregnancyContext;
  sceneSafeConfirmed: boolean;
  emsCallConfirmed: boolean;
  urgentEscalationActive: boolean;
}

export interface SourceAttributionRecord {
  sourceId: ProtocolSourceId;
  topicId: TopicId;
  organization: string;
  documentTitle: string;
  url: string;
  sectionOrTopic: string;
  supportingGuidanceSummary: string;
  accessDate: string;
}

export interface ProtocolDecisionOption {
  id: ProtocolOptionId;
  label: string;
  signal: OptionClinicalSignal;
  emsAction: EmsEscalationLevel;
  nextNodeId: ProtocolNodeId | null;
  redirectProtocolId?: TopicId;
  setsContext?: Partial<ProtocolSessionContext>;
  setsHandoffUnknownKey?: string;
  clearsHandoffUnknownKey?: string;
  logFactToken?: string;
  uncertaintyNote?: string;
}

export interface ProtocolNode {
  id: ProtocolNodeId;
  topicId: TopicId;
  kind: ProtocolNodeKind;
  title: string;
  instructionText: string;
  rationaleText: string;
  questionId?: ProtocolQuestionId;
  questionPrompt?: string;
  options?: readonly ProtocolDecisionOption[];
  uncertaintyPolicy?: UncertaintyHandlingPolicy;
  linkedExistingStepId?: string;
  linkedExistingStepIndex?: number;
  linkedMediaStepId?: string;
  isTerminal?: boolean;
  requiresTimerCheck?: boolean;
  suggestedTimerLabel?: string;
  contentOrigin: ProtocolContentOrigin;
  reviewStatus: ClinicalReviewStatus;
  sourceIds: readonly ProtocolSourceId[];
  sourceSupportNote: string;
  clinicalReviewNotes?: string;
  blockedSafeGuidance?: string;
  safeBlockedFallbackNodeId?: ProtocolNodeId;
}

export interface DeterministicEscalationRule {
  ruleId: string;
  topicId: TopicId;
  description: string;
  whenContextMatches?: Partial<ProtocolSessionContext>;
  whenSignalsInclude?: readonly OptionClinicalSignal[];
  whenRecordedFactTokensInclude?: readonly string[];
  forceEmsAction: 'urgent-call-now';
  targetNodeId?: ProtocolNodeId;
  redirectProtocolId?: TopicId;
  sourceIds: readonly ProtocolSourceId[];
}

export interface ContradictionRule {
  ruleId: string;
  topicId: TopicId;
  description: string;
  ifContextHas: Partial<ProtocolSessionContext>;
  ifRecordedFactTokensInclude?: readonly string[];
  andIncomingSets?: Partial<ProtocolSessionContext>;
  andIncomingSignals?: readonly OptionClinicalSignal[];
  unlessIncomingSets?: Partial<ProtocolSessionContext>;
  unlessAtOptionIds?: readonly ProtocolOptionId[];
  resolutionStrategy: 'preserve-highest-acuity-and-reconfirm';
  reconfirmNodeId: ProtocolNodeId;
}

export interface UnresolvedMedicalBranch {
  branchId: string;
  topicId: TopicId;
  relatedNodeId: ProtocolNodeId;
  title: string;
  clinicalQuestion: string;
  reasonUnresolved: string;
  candidateAuthorities: readonly string[];
  interimSafeBehavior: string;
}

export interface HandoffGraphProjectionSpec {
  primarySummaryFocus: string;
  trackedContextFields: readonly (keyof ProtocolSessionContext)[];
  defaultUnknownKeys: readonly string[];
}

export interface ProtocolGraph {
  id: TopicId;
  schemaVersion: 1;
  entryNodeId: ProtocolNodeId;
  fallbackEscalationNodeId: ProtocolNodeId;
  urgentByDefault: boolean;
  clinicalReviewStatus: ClinicalReviewStatus;
  sourceIds: readonly ProtocolSourceId[];
  nodes: Readonly<Record<ProtocolNodeId, ProtocolNode>>;
  escalationRules: readonly DeterministicEscalationRule[];
  contradictionRules: readonly ContradictionRule[];
  unresolvedBranches: readonly UnresolvedMedicalBranch[];
  handoffProjection: HandoffGraphProjectionSpec;
}

/**
 * Source of the user's decision to execute a transition.
 * Every transition requires explicit confirmation provenance verified at runtime.
 */
export type TransitionConfirmationSource =
  | {
    source: 'user-explicit';
    confirmedByUser: true;
  }
  | {
    source: 'ai-suggestion-user-confirmed';
    confirmedByUser: true;
    confirmedOptionId: ProtocolOptionId;
  };

/**
 * Runtime execution gate derived from a node's reviewStatus.
 * - 'executable': source-attributed-unreviewed nodes may run.
 * - 'blocked-pending-review': pending-clinical-review nodes are blocked.
 * - 'blocked-unresolved': unresolved-pending-clinical-review nodes are blocked.
 */
export type NodeExecutionGateStatus =
  | 'executable'
  | 'blocked-pending-review'
  | 'blocked-unresolved';

/**
 * Explicit source-supported safe response returned when a user selects
 * a branch whose destination is blocked for clinical review or missing authorship.
 * Prevents entering unreviewed steps or falling back blindly to mismatched nodes.
 */
export interface BlockedBranchSafeResponse {
  branchStoppedSafely: true;
  blockedNodeId: ProtocolNodeId;
  blockedGateStatus: Exclude<NodeExecutionGateStatus, 'executable'>;
  fallbackNodeId: ProtocolNodeId | null;
  emsAction: EmsEscalationLevel;
  safeGuidanceText: string;
  limitationNotice: string;
  sourceIds: readonly ProtocolSourceId[];
  escalationRuleIdsTriggered: readonly string[];
  redirectProtocolId: TopicId | null;
}

/**
 * Constrained contract for future Phase C AI interpretation.
 * AI may only propose an existing questionId and optionId on the active node;
 * it may never invent destination nodes, override safety gates, or confirm uncertain answers.
 */
export interface AiOptionMappingSuggestion {
  topicId: TopicId;
  questionId: ProtocolQuestionId;
  suggestedOptionId: ProtocolOptionId;
  confidence: 'high' | 'medium' | 'low';
  isUncertain: boolean;
}

export interface SessionDataPrivacyClassification {
  fieldGroup:
  | 'incident-draft-health-fields'
  | 'protocol-session-answers-and-timeline'
  | 'location-gps-and-manual-address'
  | 'caller-profile-and-medical-notes'
  | 'ai-prompts-and-responses';
  containsSensitiveHealthInfo: boolean;
  storageTier: 'opt-in-local-storage-4h-ttl' | 'session-memory-only' | 'never-persisted';
  transmittedToCloudAiWhenOnline: 'never' | 'sanitized-snippet-only-on-explicit-submit';
}
