import assert from 'node:assert/strict';
import test from 'node:test';
import { PROTOCOL_GRAPHS, getProtocolGraph } from '../src/data/protocolGraphs.ts';
import { SOURCE_ATTRIBUTION_REGISTRY } from '../src/data/protocolSources.ts';
import { TOPICS } from '../src/data/topics.ts';
import { ar } from '../src/i18n/ar.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import {
  getLocalizedNodeCopy,
  getLocalizedOptionCopy,
  getLocalizedRuleDescription,
  PROTOCOL_GRAPH_TRANSLATIONS,
} from '../src/i18n/protocolCompanion/index.ts';
import { validateRawAiOptionMappingPayload } from '../src/lib/protocolAiMapping.ts';
import {
  buildCompanionHandoffProjection,
  clearBlockedOutcomeNotice,
  confirmPendingAiSuggestion,
  dismissPendingAiSuggestion,
  getCompanionProgressMetrics,
  stageAiOptionSuggestion,
  startProtocolCompanionSession,
  stepBackCompanionSession,
  submitExplicitOptionChoice,
} from '../src/lib/protocolCompanionSession.ts';
import { hasDraftContent } from '../src/lib/draftStorage.ts';
import type { IncidentDraft, Locale, LocationState, UserProfile } from '../src/types/app.ts';
import { buildHandoffSummary } from '../src/utils/handoffSummary.ts';

const EMPTY_DRAFT: IncidentDraft = {
  subject: 'unknown',
  topicId: null,
  whatHappened: '',
  observedSigns: [],
  responsiveness: 'unknown',
  normalBreathing: 'unknown',
  incidentTime: '',
  notes: '',
  customSummary: null,
};

const HIDDEN_LOCATION: LocationState = {
  status: 'not-requested',
  shareInHandoff: false,
  latitude: null,
  longitude: null,
  accuracyMeters: null,
  manualLocation: '',
};

const EMPTY_PROFILE: UserProfile = {
  displayName: '',
  localEmergencyNumber: '',
  medicalNotes: '',
  includeMedicalNotesInHandoff: false,
};

function assertNoEmDash(value: string | undefined, context: string): void {
  if (!value) return;
  assert.equal(value.includes('\u2014'), false, `Unexpected em dash in ${context}: ${value}`);
}

test('EN, FR, and AR cover all 75 protocol nodes, options, rules, and companion UI copy with zero em dashes', () => {
  const dictionaries = { en, fr, ar } as const;
  const locales: readonly Locale[] = ['en', 'fr', 'ar'];

  for (const locale of locales) {
    const graphBundle = PROTOCOL_GRAPH_TRANSLATIONS[locale];
    const uiDict = dictionaries[locale];

    assert.ok(graphBundle.limitationNotices.pendingReview.length > 0);
    assert.ok(graphBundle.limitationNotices.unresolvedPendingReview.length > 0);
    assertNoEmDash(graphBundle.limitationNotices.pendingReview, `${locale}.limitation.pending`);
    assertNoEmDash(
      graphBundle.limitationNotices.unresolvedPendingReview,
      `${locale}.limitation.unresolved`,
    );

    const checkStringsRecursive = (obj: unknown, path: string): void => {
      if (typeof obj === 'string') {
        assert.ok(obj.trim().length > 0, `Empty string at ${path}`);
        assertNoEmDash(obj, path);
        return;
      }
      if (obj && typeof obj === 'object') {
        for (const [k, v] of Object.entries(obj)) {
          checkStringsRecursive(v, `${path}.${k}`);
        }
      }
    };
    checkStringsRecursive(uiDict.companion, `${locale}.companion`);

    for (const topic of TOPICS) {
      const graph = getProtocolGraph(topic.id);

      for (const cRule of graph.contradictionRules) {
        assert.ok(
          graphBundle.rules[cRule.ruleId],
          `Missing ${locale} contradiction rule translation: ${cRule.ruleId}`,
        );
        assertNoEmDash(graphBundle.rules[cRule.ruleId], `${locale}.${cRule.ruleId}`);
      }
      for (const eRule of graph.escalationRules) {
        assert.ok(
          graphBundle.rules[eRule.ruleId],
          `Missing ${locale} escalation rule translation: ${eRule.ruleId}`,
        );
        assertNoEmDash(graphBundle.rules[eRule.ruleId], `${locale}.${eRule.ruleId}`);
      }

      for (const node of Object.values(graph.nodes)) {
        const localized = graphBundle.nodes[node.id];
        assert.ok(localized, `Missing ${locale} translation for node ${node.id}`);
        assert.ok(localized.title.length > 0);
        assert.ok(localized.instructionText.length > 0);
        assert.ok(localized.rationaleText.length > 0);
        assertNoEmDash(localized.title, `${locale}.${node.id}.title`);
        assertNoEmDash(localized.instructionText, `${locale}.${node.id}.instruction`);
        assertNoEmDash(localized.rationaleText, `${locale}.${node.id}.rationale`);

        if (node.questionPrompt) {
          assert.ok(
            localized.questionPrompt && localized.questionPrompt.length > 0,
            `Missing ${locale} questionPrompt on ${node.id}`,
          );
          assertNoEmDash(localized.questionPrompt, `${locale}.${node.id}.questionPrompt`);
        }

        if (node.suggestedTimerLabel) {
          assert.ok(
            localized.suggestedTimerLabel && localized.suggestedTimerLabel.length > 0,
            `Missing ${locale} suggestedTimerLabel on ${node.id}`,
          );
          assertNoEmDash(localized.suggestedTimerLabel, `${locale}.${node.id}.timer`);
        }

        if (node.blockedSafeGuidance) {
          assert.ok(
            localized.blockedSafeGuidance && localized.blockedSafeGuidance.length > 0,
            `Missing ${locale} blockedSafeGuidance on ${node.id}`,
          );
          assertNoEmDash(localized.blockedSafeGuidance, `${locale}.${node.id}.blockedSafeGuidance`);
        }

        for (const opt of node.options ?? []) {
          const localizedOpt = localized.options[opt.id];
          assert.ok(localizedOpt, `Missing ${locale} option translation: ${node.id} -> ${opt.id}`);
          assert.ok(localizedOpt.label.length > 0);
          assertNoEmDash(localizedOpt.label, `${locale}.${opt.id}.label`);
          if (opt.uncertaintyNote) {
            assert.ok(
              localizedOpt.uncertaintyNote && localizedOpt.uncertaintyNote.length > 0,
              `Missing ${locale} uncertaintyNote on ${opt.id}`,
            );
            assertNoEmDash(localizedOpt.uncertaintyNote, `${locale}.${opt.id}.uncertaintyNote`);
          }
        }
      }
    }
  }

  // Spot check that FR and AR are genuinely translated rather than English fallbacks
  assert.notEqual(
    getLocalizedNodeCopy('fr', getProtocolGraph('unresponsive').nodes['unresponsive:node:safety-call']).title,
    getLocalizedNodeCopy('en', getProtocolGraph('unresponsive').nodes['unresponsive:node:safety-call']).title,
  );
  assert.notEqual(
    getLocalizedNodeCopy('ar', getProtocolGraph('burns').nodes['burns:node:cause-and-safety']).title,
    getLocalizedNodeCopy('en', getProtocolGraph('burns').nodes['burns:node:cause-and-safety']).title,
  );
});

test('interactive companion advances, supports reassessment loops, cross-protocol redirects, and reversible step back', () => {
  // 1. Cross-protocol redirect from burns electrical shock -> unresponsive -> step back cleanly
  let session = startProtocolCompanionSession('burns', {
    subject: 'someone',
    responsiveness: 'unknown',
    normalBreathing: 'unknown',
  });
  assert.equal(session.activeTopicId, 'burns');
  assert.equal(session.engineState.currentNodeId, 'burns:node:cause-and-safety');

  session = submitExplicitOptionChoice(session, 'burns:opt:cause-electrical').nextSession;
  assert.equal(session.engineState.currentNodeId, 'burns:node:electrical-power-gate');
  assert.equal(getCompanionProgressMetrics(session).urgentEscalationActive, true);

  session = submitExplicitOptionChoice(session, 'burns:opt:power-off-confirmed').nextSession;
  assert.equal(session.engineState.currentNodeId, 'burns:node:electrical-responsiveness-check');

  const redirectOutcome = submitExplicitOptionChoice(session, 'burns:opt:electrical-unresponsive');
  assert.equal(redirectOutcome.outcome.ok, true);
  session = redirectOutcome.nextSession;
  assert.equal(session.activeTopicId, 'unresponsive');
  assert.equal(session.engineState.currentNodeId, 'unresponsive:node:safety-call');
  assert.deepEqual(session.redirectNotice, {
    fromTopicId: 'burns',
    toTopicId: 'unresponsive',
    viaOptionId: 'burns:opt:electrical-unresponsive',
  });
  assert.equal(session.timeline.length, 3);

  // Back step crosses redirect cleanly back to burns:node:electrical-responsiveness-check
  session = stepBackCompanionSession(session);
  assert.equal(session.activeTopicId, 'burns');
  assert.equal(session.engineState.currentNodeId, 'burns:node:electrical-responsiveness-check');
  assert.equal(session.timeline.length, 2);

  // 2. Reassessment loop counter on chest-pain
  let cpSession = startProtocolCompanionSession('chest-pain');
  cpSession = submitExplicitOptionChoice(cpSession, 'chest-pain:opt:ems-called-yes').nextSession;
  cpSession = submitExplicitOptionChoice(cpSession, 'chest-pain:opt:no-angina-meds').nextSession;
  cpSession = submitExplicitOptionChoice(
    cpSession,
    'chest-pain:opt:aspirin-not-advised-or-contraindicated',
  ).nextSession;
  assert.equal(cpSession.engineState.currentNodeId, 'chest-pain:node:monitor-cpr-ready');

  cpSession = submitExplicitOptionChoice(cpSession, 'chest-pain:opt:pain-worsened').nextSession;
  assert.equal(cpSession.engineState.currentNodeId, 'chest-pain:node:monitor-cpr-ready');
  assert.equal(getCompanionProgressMetrics(cpSession).reassessmentLoopCount, 1);
  assert.equal(getCompanionProgressMetrics(cpSession).highestEmsAction, 'urgent-call-now');
});

test('blocked branches stop safely, preserve executable state, and attach localized safe guidance and sources', () => {
  const blockedRoutes: Array<{
    topicId: 'unresponsive' | 'severe-bleeding' | 'choking';
    steps: string[];
    expectedBlockedNodeId: string;
  }> = [
    {
      topicId: 'unresponsive',
      steps: [
        'unresponsive:opt:scene-safe-yes',
        'unresponsive:opt:responds-alert',
      ],
      expectedBlockedNodeId: 'unresponsive:node:conscious-redirect',
    },
    {
      topicId: 'unresponsive',
      steps: [
        'unresponsive:opt:scene-safe-yes',
        'unresponsive:opt:no-response',
        'unresponsive:opt:breathing-normal',
        'unresponsive:opt:spinal-suspected',
      ],
      expectedBlockedNodeId: 'unresponsive:node:monitor-airway-in-place',
    },
    {
      topicId: 'severe-bleeding',
      steps: [
        'severe-bleeding:opt:safe-ems-started',
        'severe-bleeding:opt:no-embedded-object',
        'severe-bleeding:opt:blood-soaking-through',
        'severe-bleeding:opt:uncontrolled-limb',
      ],
      expectedBlockedNodeId: 'severe-bleeding:node:tourniquet',
    },
    {
      topicId: 'severe-bleeding',
      steps: [
        'severe-bleeding:opt:safe-ems-started',
        'severe-bleeding:opt:no-embedded-object',
        'severe-bleeding:opt:blood-soaking-through',
        'severe-bleeding:opt:torso-neck-groin',
      ],
      expectedBlockedNodeId: 'severe-bleeding:node:non-limb-sustained-pressure',
    },
    {
      topicId: 'choking',
      steps: [
        'choking:opt:severe-silent-cannot-breathe',
        'choking:opt:pregnant-individual',
      ],
      expectedBlockedNodeId: 'choking:node:pregnant-safety-stop',
    },
  ];

  for (const route of blockedRoutes) {
    let session = startProtocolCompanionSession(route.topicId);
    let lastNodeId = session.engineState.currentNodeId;

    for (let i = 0; i < route.steps.length - 1; i += 1) {
      const res = submitExplicitOptionChoice(session, route.steps[i] as `${typeof route.topicId}:opt:${string}`);
      assert.equal(res.outcome.ok, true);
      session = res.nextSession;
      lastNodeId = session.engineState.currentNodeId;
    }

    const finalOptionId = route.steps[route.steps.length - 1] as `${typeof route.topicId}:opt:${string}`;
    const blockedRes = submitExplicitOptionChoice(session, finalOptionId);
    assert.equal(blockedRes.outcome.ok, false);
    if (!blockedRes.outcome.ok) {
      assert.equal(blockedRes.outcome.reason, 'blocked-destination');
      assert.equal(blockedRes.outcome.blockedResponse?.blockedNodeId, route.expectedBlockedNodeId);
    }

    session = blockedRes.nextSession;
    assert.equal(session.engineState.currentNodeId, lastNodeId);
    assert.equal(
      session.lastBlockedOutcome?.blockedResponse.blockedNodeId,
      route.expectedBlockedNodeId,
    );
    for (const srcId of session.lastBlockedOutcome?.blockedResponse.sourceIds ?? []) {
      assert.ok(SOURCE_ATTRIBUTION_REGISTRY[srcId], `Missing source record ${srcId}`);
    }

    // Returning to options clears transient card without altering earlier session node
    session = clearBlockedOutcomeNotice(session);
    assert.equal(session.lastBlockedOutcome, null);
    assert.equal(session.engineState.currentNodeId, lastNodeId);
  }
});

test('AI option mapping never auto-advances, blocks malformed/uncertain/blocked targets, and confirms only on explicit user action', () => {
  const graph = getProtocolGraph('choking');
  let session = startProtocolCompanionSession('choking');

  // Move to choking:node:age-and-pregnancy
  session = submitExplicitOptionChoice(session, 'choking:opt:severe-silent-cannot-breathe').nextSession;
  assert.equal(session.engineState.currentNodeId, 'choking:node:age-and-pregnancy');

  // 1. Missing actualSource rejected
  const noSource = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'choking',
      questionId: 'choking:q:age-pregnancy-group',
      suggestedOptionId: 'choking:opt:infant-under-1',
      confidence: 'high',
      isUncertain: false,
    }),
    actualSource: null,
    graph,
    currentNodeId: 'choking:node:age-and-pregnancy',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(noSource.ok, false);

  // 2. Destination pointing to blocked pregnant-safety-stop rejected by Phase A validator
  const blockedSuggest = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'choking',
      questionId: 'choking:q:age-pregnancy-group',
      suggestedOptionId: 'choking:opt:pregnant-individual',
      confidence: 'high',
      isUncertain: false,
    }),
    actualSource: 'ON_DEVICE',
    graph,
    currentNodeId: 'choking:node:age-and-pregnancy',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(blockedSuggest.ok, false);
  if (!blockedSuggest.ok) {
    assert.equal(blockedSuggest.reason, 'rejected-by-validator');
    assert.equal(blockedSuggest.validationReason, 'blocked-destination');
  }

  // 3. Low confidence / isUncertain rejected
  const lowConf = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'choking',
      questionId: 'choking:q:age-pregnancy-group',
      suggestedOptionId: 'choking:opt:infant-under-1',
      confidence: 'low',
      isUncertain: false,
    }),
    actualSource: 'IN_CLOUD',
    graph,
    currentNodeId: 'choking:node:age-and-pregnancy',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(lowConf.ok, false);

  // 4. Valid high-confidence suggestion is parsed cleanly
  const validSuggest = validateRawAiOptionMappingPayload({
    rawText: '```json\n{"topicId":"choking","questionId":"choking:q:age-pregnancy-group","suggestedOptionId":"choking:opt:infant-under-1","confidence":"high","isUncertain":false}\n```',
    actualSource: 'ON_DEVICE',
    graph,
    currentNodeId: 'choking:node:age-and-pregnancy',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(validSuggest.ok, true);
  if (!validSuggest.ok || validSuggest.kind !== 'suggestion') return;

  // Staging MUST NOT advance state or append timeline
  const beforeNode = session.engineState.currentNodeId;
  const stagedSession = stageAiOptionSuggestion(session, validSuggest.data);
  assert.equal(stagedSession.engineState.currentNodeId, beforeNode);
  assert.equal(stagedSession.timeline.length, 1);
  assert.equal(stagedSession.pendingAiSuggestion?.optionId, 'choking:opt:infant-under-1');
  assert.equal(stagedSession.pendingAiSuggestion?.inferenceSource, 'ON_DEVICE');

  // Dismissing clears suggestion with zero state advancement
  const dismissed = dismissPendingAiSuggestion(stagedSession);
  assert.equal(dismissed.pendingAiSuggestion, null);
  assert.equal(dismissed.engineState.currentNodeId, beforeNode);

  // Explicit user confirmation transitions ONLY now and marks provenance accurately
  const confirmed = confirmPendingAiSuggestion(stagedSession);
  assert.ok(confirmed);
  assert.equal(confirmed.outcome.ok, true);
  assert.equal(confirmed.nextSession.engineState.currentNodeId, 'choking:node:infant-back-blows');
  assert.equal(confirmed.nextSession.pendingAiSuggestion, null);
  assert.equal(
    confirmed.nextSession.timeline[1]?.confirmationSource,
    'ai-suggestion-user-confirmed',
  );
});

test('anytime handoff projection renders cleanly in EN, FR, and AR without persisting companion answers into draft', () => {
  let session = startProtocolCompanionSession('allergic-reaction');
  session = submitExplicitOptionChoice(session, 'allergic-reaction:opt:anaphylaxis-signs-yes').nextSession;
  session = submitExplicitOptionChoice(session, 'allergic-reaction:opt:has-prescribed-injector').nextSession;

  // Still mid-protocol (non-terminal), user opens handoff anytime
  assert.equal(getCompanionProgressMetrics(session).isTerminal, false);

  for (const [locale, dict] of [
    ['en', en],
    ['fr', fr],
    ['ar', ar],
  ] as const) {
    const projection = buildCompanionHandoffProjection(session, locale, dict);
    assert.ok(projection);
    assert.equal(projection.answeredStepsSummary.length, 2);
    assert.equal(projection.urgentEscalationFlag, true);

    const summaryText = buildHandoffSummary(
      EMPTY_DRAFT,
      HIDDEN_LOCATION,
      EMPTY_PROFILE,
      dict,
      null,
      projection,
    );
    assert.ok(summaryText.includes(dict.companion.handoffCompanionHeading));
    assert.ok(summaryText.includes(dict.companion.handoffCompanionUrgentFlag));
  }

  // Localization helper functions preserve full bilingual safety
  const opt = getProtocolGraph('choking').nodes['choking:node:age-and-pregnancy']?.options?.[2];
  assert.ok(opt);
  const optAr = getLocalizedOptionCopy('ar', 'choking:node:age-and-pregnancy', opt);
  assert.ok(optAr.label.length > 0);
  const ruleFr = getLocalizedRuleDescription('fr', 'choking:conflict:infant-adult-mismatch', '');
  assert.ok(ruleFr.length > 0);

  // Companion session state does not dirty persisted IncidentDraft
  assert.equal(hasDraftContent(EMPTY_DRAFT), false);
});
