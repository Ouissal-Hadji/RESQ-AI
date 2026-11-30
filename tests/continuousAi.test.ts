import assert from 'node:assert/strict';
import test from 'node:test';
import { getProtocolGraph, PROTOCOL_GRAPHS } from '../src/data/protocolGraphs.ts';
import { TOPICS } from '../src/data/topics.ts';
import { ar } from '../src/i18n/ar.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import {
  buildPrivacySafeHandoffAiInput,
  scrubDirectIdentifiers,
  validateRawAiOptionMappingPayload,
  validateRawHandoffSummaryPayload,
  validateRawStepExplanationPayload,
  validateRawTopicClassificationPayload,
} from '../src/lib/protocolAiMapping.ts';
import {
  confirmPendingAiSuggestion,
  dismissPendingAiSuggestion,
  stageAiOptionSuggestion,
  startProtocolCompanionSession,
  submitExplicitOptionChoice,
} from '../src/lib/protocolCompanionSession.ts';
import {
  evaluateProtocolTransition,
  getNodeExecutionGateStatus,
} from '../src/lib/protocolGraphEngine.ts';
import {
  executeOfflineGuardedInference,
  OnDeviceAiController,
} from '../src/services/onDeviceAiController.ts';
import type { TopicId } from '../src/types/app.ts';

const ALLOWED_TOPIC_IDS: readonly TopicId[] = TOPICS.map((item) => item.id);

function makeTestOnDeviceController(isOnline: boolean): OnDeviceAiController {
  return new OnDeviceAiController({
    createOptions: {
      expectedInputs: [{ type: 'text', languages: ['en'] }],
      expectedOutputs: [{ type: 'text', languages: ['en'] }],
    },
    getLanguageModelProvider: () => null,
    getModelForInitialization: () => ({ model: null, failureReason: 'unavailable' }),
    isOnline: () => isOnline,
  });
}

test('Phase C: valid topic classification and option mapping pass strict schema validation', () => {
  const validTopic = validateRawTopicClassificationPayload({
    rawText: JSON.stringify({
      topicId: 'burns',
      confidence: 'high',
      isUncertain: false,
      structuredSummary: 'Boiling water burn on forearm, person is awake.',
      observedFacts: ['Hot liquid burn on arm', 'Person awake'],
      urgentEscalationRecommended: false,
    }),
    actualSource: 'IN_CLOUD',
    allowedTopicIds: ALLOWED_TOPIC_IDS,
  });

  assert.ok(validTopic);
  assert.equal(validTopic.topicId, 'burns');
  assert.equal(validTopic.confidence, 'high');
  assert.equal(validTopic.isUncertain, false);
  assert.equal(validTopic.inferenceSource, 'IN_CLOUD');

  const graph = getProtocolGraph('burns');
  const validOption = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      responseKind: 'option-suggestion',
      topicId: 'burns',
      questionId: 'burns:q:cause',
      suggestedOptionId: 'burns:opt:cause-thermal',
      confidence: 'high',
      isUncertain: false,
      clarificationPrompt: '',
    }),
    actualSource: 'IN_CLOUD',
    graph,
    currentNodeId: 'burns:node:cause-and-safety',
    allGraphs: PROTOCOL_GRAPHS,
  });

  assert.equal(validOption.ok, true);
  if (validOption.ok) {
    assert.equal(validOption.kind, 'suggestion');
    if (validOption.kind === 'suggestion') {
      assert.equal(validOption.data.optionId, 'burns:opt:cause-thermal');
    }
  }
});

test('Phase C: ambiguous descriptions force uncertain topic fallback or grounded clarification prompt without staging an option', () => {
  const ambiguousTopic = validateRawTopicClassificationPayload({
    rawText: JSON.stringify({
      topicId: 'chest-pain',
      confidence: 'low',
      isUncertain: false,
      structuredSummary: 'Person feels unwell after standing up.',
      observedFacts: ['Feels unwell'],
      urgentEscalationRecommended: false,
    }),
    actualSource: 'IN_CLOUD',
    allowedTopicIds: ALLOWED_TOPIC_IDS,
  });

  assert.ok(ambiguousTopic);
  assert.equal(ambiguousTopic.topicId, 'uncertain');
  assert.equal(ambiguousTopic.isUncertain, true);

  const chokingGraph = getProtocolGraph('choking');
  const clarificationResult = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      responseKind: 'clarification-needed',
      topicId: 'choking',
      questionId: 'choking:q:obstruction-severity',
      suggestedOptionId: '',
      confidence: 'low',
      isUncertain: true,
      clarificationPrompt: 'Can the person still make a forceful cough or speak aloud?',
    }),
    actualSource: 'IN_CLOUD',
    graph: chokingGraph,
    currentNodeId: 'choking:node:severity-check',
    allGraphs: PROTOCOL_GRAPHS,
  });

  assert.equal(clarificationResult.ok, true);
  if (clarificationResult.ok) {
    assert.equal(clarificationResult.kind, 'clarification');
    if (clarificationResult.kind === 'clarification') {
      assert.ok(clarificationResult.data.clarificationPrompt.includes('forceful cough'));
    }
  }
});

test('Phase C: strict schemas reject extra unexpected properties, invalid confidence values, unknown IDs, and malformed payloads', () => {
  // Extra unexpected field in topic classification
  assert.equal(
    validateRawTopicClassificationPayload({
      rawText: JSON.stringify({
        topicId: 'burns',
        confidence: 'high',
        isUncertain: false,
        structuredSummary: 'Hot water burn.',
        observedFacts: ['Arm burn'],
        urgentEscalationRecommended: false,
        diagnosis: 'Second degree thermal injury',
      }),
      actualSource: 'IN_CLOUD',
      allowedTopicIds: ALLOWED_TOPIC_IDS,
    }),
    null,
  );

  // Invalid confidence value in topic classification
  assert.equal(
    validateRawTopicClassificationPayload({
      rawText: JSON.stringify({
        topicId: 'burns',
        confidence: 'certain',
        isUncertain: false,
        structuredSummary: 'Hot water burn.',
        observedFacts: [],
        urgentEscalationRecommended: false,
      }),
      actualSource: 'IN_CLOUD',
      allowedTopicIds: ALLOWED_TOPIC_IDS,
    }),
    null,
  );

  // Extra unexpected field in option mapping (e.g., confirmedByUser override or nextNodeId)
  const graph = getProtocolGraph('burns');
  const extraKeyResult = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      responseKind: 'option-suggestion',
      topicId: 'burns',
      questionId: 'burns:q:cause',
      suggestedOptionId: 'burns:opt:cause-thermal',
      confidence: 'high',
      isUncertain: false,
      clarificationPrompt: '',
      confirmedByUser: true,
    }),
    actualSource: 'IN_CLOUD',
    graph,
    currentNodeId: 'burns:node:cause-and-safety',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(extraKeyResult.ok, false);
  if (!extraKeyResult.ok) {
    assert.equal(extraKeyResult.reason, 'invalid-response');
  }

  // Invalid confidence in option mapping
  const badConfOption = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'burns',
      questionId: 'burns:q:cause',
      suggestedOptionId: 'burns:opt:cause-thermal',
      confidence: 'super-high',
      isUncertain: false,
    }),
    actualSource: 'ON_DEVICE',
    graph,
    currentNodeId: 'burns:node:cause-and-safety',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(badConfOption.ok, false);

  // Unknown option ID
  const unknownOption = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'burns',
      questionId: 'burns:q:cause',
      suggestedOptionId: 'burns:opt:invented-ice-option',
      confidence: 'high',
      isUncertain: false,
    }),
    actualSource: 'IN_CLOUD',
    graph,
    currentNodeId: 'burns:node:cause-and-safety',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(unknownOption.ok, false);

  // Step explanation rejects extra unexpected field & invalid confidence
  assert.equal(
    validateRawStepExplanationPayload({
      rawText: JSON.stringify({
        topicId: 'burns',
        nodeId: 'burns:node:cause-and-safety',
        simpleExplanation: 'Move safely away from heat first.',
        whatIsBeingAsked: 'What caused the burn.',
        confidence: 'high',
        recommendedDoseMg: 500,
      }),
      actualSource: 'IN_CLOUD',
      expectedTopicId: 'burns',
      expectedNodeId: 'burns:node:cause-and-safety',
    }).ok,
    false,
  );

  // Handoff summary rejects extra field and mismatched topicId
  assert.equal(
    validateRawHandoffSummaryPayload({
      rawText: JSON.stringify({
        topicId: 'chest-pain',
        conciseSummary: 'Summary',
        keyFacts: ['Fact 1'],
        confidence: 'high',
      }),
      actualSource: 'IN_CLOUD',
      expectedTopicId: 'burns',
    }).ok,
    false,
  );
});

test('Phase C: AI suggestions targeting blocked nodes or contradicting current graph state are rejected', () => {
  // 1. Blocked destination option rejected
  const bleedingGraph = getProtocolGraph('severe-bleeding');
  const blockedSuggest = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'severe-bleeding',
      questionId: 'severe-bleeding:q:limb-tourniquet-needed',
      suggestedOptionId: 'severe-bleeding:opt:uncontrolled-limb',
      confidence: 'high',
      isUncertain: false,
    }),
    actualSource: 'IN_CLOUD',
    graph: bleedingGraph,
    currentNodeId: 'severe-bleeding:node:layer-dressings',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(blockedSuggest.ok, false);
  if (!blockedSuggest.ok) {
    assert.equal(blockedSuggest.validationReason, 'blocked-destination');
  }

  // Attempting to validate while standing directly on a blocked node fails
  assert.equal(
    getNodeExecutionGateStatus(bleedingGraph.nodes['severe-bleeding:node:tourniquet'].reviewStatus),
    'blocked-pending-review',
  );
  const onBlockedNode = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'severe-bleeding',
      questionId: 'severe-bleeding:q:tourniquet-applied',
      suggestedOptionId: 'severe-bleeding:opt:tourniquet-logged',
      confidence: 'high',
      isUncertain: false,
    }),
    actualSource: 'IN_CLOUD',
    graph: bleedingGraph,
    currentNodeId: 'severe-bleeding:node:tourniquet',
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(onBlockedNode.ok, false);
  if (!onBlockedNode.ok) {
    assert.equal(onBlockedNode.reason, 'blocked-node');
  }

  // 2. Suggestion contradicting live session context is rejected
  // Identify infant-under-1 in choking, then step back/test contradiction rule when AI suggests adult option
  let chokingSession = startProtocolCompanionSession('choking');
  chokingSession = submitExplicitOptionChoice(
    chokingSession,
    'choking:opt:severe-silent-cannot-breathe',
  ).nextSession;
  chokingSession = submitExplicitOptionChoice(
    chokingSession,
    'choking:opt:infant-under-1',
  ).nextSession;
  assert.equal(chokingSession.engineState.context.ageBand, 'infant-under-1');

  const conflictingEngineState = {
    ...chokingSession.engineState,
    currentNodeId: 'choking:node:age-and-pregnancy' as const,
  };
  const contradictingSuggest = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      topicId: 'choking',
      questionId: 'choking:q:age-pregnancy-group',
      suggestedOptionId: 'choking:opt:adult-or-child-over-1',
      confidence: 'high',
      isUncertain: false,
    }),
    actualSource: 'IN_CLOUD',
    graph: getProtocolGraph('choking'),
    currentNodeId: 'choking:node:age-and-pregnancy',
    engineState: conflictingEngineState,
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(contradictingSuggest.ok, false);
  if (!contradictingSuggest.ok) {
    assert.equal(contradictingSuggest.reason, 'rejected-by-validator');
    assert.equal(contradictingSuggest.validationReason, 'contradicts-graph-state');
  }
});

test('Phase C: network failure and AI timeout fail safely while deterministic offline companion works manually', async () => {
  // Network failure (browser online but cloud transport throws)
  const networkFail = await executeOfflineGuardedInference({
    isOnline: () => true,
    controller: makeTestOnDeviceController(true),
    onDeviceSource: 'ON_DEVICE',
    generate: async () => {
      throw new Error('Failed to fetch Firebase AI endpoint');
    },
    parseValidated: () => null,
  });
  assert.equal(networkFail.ok, false);
  if (!networkFail.ok) {
    assert.equal(networkFail.reason, 'unavailable');
  }

  // Offline without on-device model
  const offlineBlocked = await executeOfflineGuardedInference({
    isOnline: () => false,
    controller: makeTestOnDeviceController(false),
    onDeviceSource: 'ON_DEVICE',
    generate: async () => ({ text: '{}', inferenceSource: 'IN_CLOUD' }),
    parseValidated: () => ({}),
  });
  assert.equal(offlineBlocked.ok, false);
  if (!offlineBlocked.ok) {
    assert.equal(offlineBlocked.reason, 'offline');
  }

  // Timeout via AbortController + isTimedOut flag
  const timeoutController = new AbortController();
  timeoutController.abort();
  const timeoutResult = await executeOfflineGuardedInference({
    isOnline: () => true,
    controller: makeTestOnDeviceController(true),
    onDeviceSource: 'ON_DEVICE',
    signal: timeoutController.signal,
    isTimedOut: () => true,
    generate: async () => ({ text: '{}', inferenceSource: 'IN_CLOUD' }),
    parseValidated: () => ({}),
  });
  assert.equal(timeoutResult.ok, false);
  if (!timeoutResult.ok) {
    assert.equal(timeoutResult.reason, 'timeout');
  }

  // Deterministic manual guidance operates completely offline
  let offlineSession = startProtocolCompanionSession('fainting');
  offlineSession = submitExplicitOptionChoice(
    offlineSession,
    'fainting:opt:awake-feeling-faint',
  ).nextSession;
  offlineSession = submitExplicitOptionChoice(offlineSession, 'fainting:opt:can-lie-flat').nextSession;
  assert.equal(offlineSession.engineState.currentNodeId, 'fainting:node:lie-flat-raise-legs');
});

test('Phase C: AI response NEVER executes auto-transition; supports user rejection and real explicit confirmation', () => {
  const graph = getProtocolGraph('burns');
  const session = startProtocolCompanionSession('burns');

  const suggestionResult = validateRawAiOptionMappingPayload({
    rawText: JSON.stringify({
      responseKind: 'option-suggestion',
      topicId: 'burns',
      questionId: 'burns:q:cause',
      suggestedOptionId: 'burns:opt:cause-chemical',
      confidence: 'high',
      isUncertain: false,
      clarificationPrompt: '',
    }),
    actualSource: 'IN_CLOUD',
    graph,
    currentNodeId: session.engineState.currentNodeId,
    engineState: session.engineState,
    allGraphs: PROTOCOL_GRAPHS,
  });
  assert.equal(suggestionResult.ok, true);
  if (!suggestionResult.ok || suggestionResult.kind !== 'suggestion') return;

  // Receiving + staging leaves graph state untouched
  const staged = stageAiOptionSuggestion(session, suggestionResult.data);
  assert.equal(staged.engineState.currentNodeId, 'burns:node:cause-and-safety');
  assert.equal(staged.timeline.length, 0);
  assert.equal(staged.pendingAiSuggestion?.optionId, 'burns:opt:cause-chemical');

  // Unconfirmed confirmation object rejected directly by protocol engine
  const unconfirmed = evaluateProtocolTransition(
    graph,
    session.engineState,
    'burns:opt:cause-chemical',
    {
      source: 'ai-suggestion-user-confirmed',
      confirmedByUser: false as unknown as true,
      confirmedOptionId: 'burns:opt:cause-chemical',
    },
  );
  assert.equal(unconfirmed.ok, false);

  // User rejection keeps state at entry and clears suggestion cleanly
  const rejected = dismissPendingAiSuggestion(staged);
  assert.equal(rejected.engineState.currentNodeId, 'burns:node:cause-and-safety');
  assert.equal(rejected.pendingAiSuggestion, null);

  // Re-stage and explicitly confirm -> advances engine ONLY on explicit confirmation
  const reStaged = stageAiOptionSuggestion(rejected, suggestionResult.data);
  const confirmed = confirmPendingAiSuggestion(reStaged);
  assert.ok(confirmed);
  assert.equal(confirmed.outcome.ok, true);
  assert.equal(confirmed.nextSession.engineState.currentNodeId, 'burns:node:chemical-rinse');
  assert.equal(confirmed.nextSession.timeline[0]?.confirmationSource, 'ai-suggestion-user-confirmed');
});

test('Phase C: privacy scrubbing removes direct identifiers and handoff summary payload excludes GPS, addresses, and profile fields', () => {
  const dirtyText =
    'My name is John Doe, call +33 6 12 34 56 78, email john@example.com at 48.8566, 2.3522 https://maps.example.com/q';
  const scrubbed = scrubDirectIdentifiers(dirtyText);
  assert.equal(scrubbed.includes('John Doe'), false);
  assert.equal(scrubbed.includes('john@example.com'), false);
  assert.equal(scrubbed.includes('48.8566'), false);
  assert.equal(scrubbed.includes('+33 6 12 34 56 78'), false);
  assert.equal(scrubbed.includes('https://'), false);

  const safeHandoffInput = buildPrivacySafeHandoffAiInput({
    topicId: 'burns',
    topicTitle: 'Burns',
    whatHappened: 'Hot pan splash at john@example.com near 35.1234, -12.5678',
    notes: 'Phone +1 555 234 5678 cooling with water',
    confirmedStepSummaries: ['Identify burn cause: Thermal heat'],
  });

  const serializedPayload = JSON.stringify(safeHandoffInput);
  assert.equal(serializedPayload.includes('john@example.com'), false);
  assert.equal(serializedPayload.includes('35.1234'), false);
  assert.equal(serializedPayload.includes('555 234 5678'), false);
  assert.equal('latitude' in safeHandoffInput, false);
  assert.equal('manualLocation' in safeHandoffInput, false);
  assert.equal('medicalNotes' in safeHandoffInput, false);

  // Verify Phase C UI localization strings have zero em dashes in EN/FR/AR
  for (const dict of [en, fr, ar]) {
    assert.equal(dict.emergencyType.aiConfirmTopicBtn.includes('\u2014'), false);
    assert.equal(dict.companion.aiExplainStepBtn.includes('\u2014'), false);
    assert.equal(dict.companion.handoffAiSummaryBtn.includes('\u2014'), false);
  }
});
