import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { FIRST_AID_MEDIA_MANIFEST } from '../src/data/firstAidMedia.ts';
import { getProtocolGraph, PROTOCOL_GRAPHS } from '../src/data/protocolGraphs.ts';
import { TOPICS } from '../src/data/topics.ts';
import { ar } from '../src/i18n/ar.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import {
  getLocalizedNodeCopy,
  getLocalizedOptionCopy,
} from '../src/i18n/protocolCompanion/index.ts';
import {
  buildCompanionHandoffProjection,
  startProtocolCompanionSession,
  submitExplicitOptionChoice,
} from '../src/lib/protocolCompanionSession.ts';
import { getNodeExecutionGateStatus } from '../src/lib/protocolGraphEngine.ts';
import {
  analyzeEmergencyDescription,
  evaluateCloudSubmissionGate,
  explainApprovedStep,
  suggestProtocolOption,
  summarizeCompanionHandoff,
} from '../src/services/hybridAi.ts';
import type { IncidentDraft, Locale, LocationState, TopicId, UserProfile } from '../src/types/app.ts';
import type { ProtocolOptionId } from '../src/types/protocolGraph.ts';
import { buildHandoffSummary } from '../src/utils/handoffSummary.ts';

const EMPTY_DRAFT: IncidentDraft = {
  subject: 'someone',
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

const BASE_PROFILE: UserProfile = {
  displayName: '',
  localEmergencyNumber: '112',
  medicalNotes: '',
  includeMedicalNotesInHandoff: false,
};

interface JourneyWalkSpec {
  topicId: TopicId;
  mainPathOptions: readonly ProtocolOptionId[];
  expectTerminalOrRedirect: 'terminal' | TopicId;
  expectUrgentEms: boolean;
  uncertaintyOption?: {
    setupOptions: readonly ProtocolOptionId[];
    uncertainOption: ProtocolOptionId;
  };
  blockedCheck?: {
    setupOptions: readonly ProtocolOptionId[];
    blockedOption: ProtocolOptionId;
  };
}

const EIGHT_JOURNEY_SPECS: readonly JourneyWalkSpec[] = [
  {
    topicId: 'unresponsive',
    mainPathOptions: [
      'unresponsive:opt:scene-safe-yes',
      'unresponsive:opt:no-response',
      'unresponsive:opt:breathing-abnormal-gasps',
      'unresponsive:opt:aed-arrived',
      'unresponsive:opt:aed-cycle-resumed',
      'unresponsive:opt:ems-taking-over',
    ],
    expectTerminalOrRedirect: 'terminal',
    expectUrgentEms: true,
    uncertaintyOption: {
      setupOptions: ['unresponsive:opt:scene-safe-yes'],
      uncertainOption: 'unresponsive:opt:response-unsure',
    },
    blockedCheck: {
      setupOptions: ['unresponsive:opt:scene-safe-yes'],
      blockedOption: 'unresponsive:opt:responds-alert',
    },
  },
  {
    topicId: 'severe-bleeding',
    mainPathOptions: [
      'severe-bleeding:opt:safe-ems-started',
      'severe-bleeding:opt:no-embedded-object',
      'severe-bleeding:opt:bleeding-controlled',
      'severe-bleeding:opt:stable-waiting-ems',
    ],
    expectTerminalOrRedirect: 'terminal',
    expectUrgentEms: true,
    uncertaintyOption: {
      setupOptions: [],
      uncertainOption: 'severe-bleeding:opt:unsure-safety',
    },
    blockedCheck: {
      setupOptions: [
        'severe-bleeding:opt:safe-ems-started',
        'severe-bleeding:opt:no-embedded-object',
        'severe-bleeding:opt:blood-soaking-through',
      ],
      blockedOption: 'severe-bleeding:opt:uncontrolled-limb',
    },
  },
  {
    topicId: 'choking',
    mainPathOptions: [
      'choking:opt:severe-silent-cannot-breathe',
      'choking:opt:adult-or-child-over-1',
      'choking:opt:adult-blows-failed',
      'choking:opt:adult-thrusts-cleared',
    ],
    expectTerminalOrRedirect: 'terminal',
    expectUrgentEms: true,
    uncertaintyOption: {
      setupOptions: [],
      uncertainOption: 'choking:opt:severity-unsure',
    },
    blockedCheck: {
      setupOptions: ['choking:opt:severe-silent-cannot-breathe'],
      blockedOption: 'choking:opt:pregnant-individual',
    },
  },
  {
    topicId: 'burns',
    mainPathOptions: [
      'burns:opt:cause-thermal',
      'burns:opt:thermal-isolated-done',
      'burns:opt:no-airway-risk',
      'burns:opt:cooling-done',
      'burns:opt:items-cleared',
      'burns:opt:covered-done',
      'burns:opt:ems-called-or-small-burn',
    ],
    expectTerminalOrRedirect: 'terminal',
    expectUrgentEms: false,
    uncertaintyOption: {
      setupOptions: ['burns:opt:cause-electrical'],
      uncertainOption: 'burns:opt:power-status-unsure',
    },
  },
  {
    topicId: 'breathing-difficulty',
    mainPathOptions: [
      'breathing-difficulty:opt:breathless-speaking-short-phrases',
      'breathing-difficulty:opt:has-own-inhaler',
      'breathing-difficulty:opt:no-improvement-worsening',
    ],
    expectTerminalOrRedirect: 'terminal',
    expectUrgentEms: true,
    uncertaintyOption: {
      setupOptions: [],
      uncertainOption: 'breathing-difficulty:opt:initial-screen-unsure',
    },
  },
  {
    topicId: 'chest-pain',
    mainPathOptions: [
      'chest-pain:opt:ems-called-yes',
      'chest-pain:opt:has-angina-meds',
      'chest-pain:opt:angina-meds-taken',
      'chest-pain:opt:aspirin-dispatcher-advised',
      'chest-pain:opt:collapsed-unresponsive',
    ],
    expectTerminalOrRedirect: 'unresponsive',
    expectUrgentEms: true,
    uncertaintyOption: {
      setupOptions: ['chest-pain:opt:ems-called-yes'],
      uncertainOption: 'chest-pain:opt:angina-unsure',
    },
  },
  {
    topicId: 'allergic-reaction',
    mainPathOptions: [
      'allergic-reaction:opt:anaphylaxis-signs-yes',
      'allergic-reaction:opt:has-prescribed-injector',
      'allergic-reaction:opt:injector-administered',
      'allergic-reaction:opt:posture-dizzy-shock',
      'allergic-reaction:opt:no-improvement-second-dose',
      'allergic-reaction:opt:collapsed-unresponsive',
    ],
    expectTerminalOrRedirect: 'unresponsive',
    expectUrgentEms: true,
    uncertaintyOption: {
      setupOptions: ['allergic-reaction:opt:anaphylaxis-signs-yes'],
      uncertainOption: 'allergic-reaction:opt:injector-unsure',
    },
  },
  {
    topicId: 'fainting',
    mainPathOptions: [
      'fainting:opt:awake-feeling-faint',
      'fainting:opt:can-lie-flat',
      'fainting:opt:supine-positioned',
      'fainting:opt:recovered-quickly-no-redflags',
    ],
    expectTerminalOrRedirect: 'terminal',
    expectUrgentEms: false,
    uncertaintyOption: {
      setupOptions: [],
      uncertainOption: 'fainting:opt:stage-unsure',
    },
  },
];

test('Phase E: all 8 critical emergency journeys pass entry, transition, uncertainty, blocked-node, escalation, and handoff checks', () => {
  assert.equal(EIGHT_JOURNEY_SPECS.length, 8);
  const nowStart = Date.UTC(2026, 10, 29, 15, 0, 0);

  for (const spec of EIGHT_JOURNEY_SPECS) {
    const graph = getProtocolGraph(spec.topicId);
    const entryNode = graph.nodes[graph.entryNodeId];
    assert.ok(entryNode, `Missing entry node for ${spec.topicId}`);
    assert.equal(getNodeExecutionGateStatus(entryNode.reviewStatus), 'executable');

    // Main journey walk
    let session = startProtocolCompanionSession(spec.topicId, EMPTY_DRAFT, nowStart);
    let stepOffset = 1;
    let lastOutcomeRedirect: TopicId | null = null;
    for (const optionId of spec.mainPathOptions) {
      const currentNode =
        getProtocolGraph(session.activeTopicId).nodes[session.engineState.currentNodeId];
      assert.ok(currentNode);
      assert.equal(getNodeExecutionGateStatus(currentNode.reviewStatus), 'executable');

      const res = submitExplicitOptionChoice(session, optionId, nowStart + stepOffset * 30_000);
      assert.equal(res.outcome.ok, true, `${spec.topicId} option ${optionId} should succeed`);
      if (res.outcome.ok) {
        lastOutcomeRedirect = res.outcome.redirectProtocolId;
      }
      session = res.nextSession;
      stepOffset += 1;
    }

    if (spec.expectTerminalOrRedirect === 'terminal') {
      const endNode = getProtocolGraph(session.activeTopicId).nodes[session.engineState.currentNodeId];
      assert.equal(endNode?.isTerminal, true, `${spec.topicId} should finish at terminal node`);
    } else {
      assert.equal(session.activeTopicId, spec.expectTerminalOrRedirect);
      assert.equal(lastOutcomeRedirect, spec.expectTerminalOrRedirect);
    }

    // Handoff projection across EN, FR, AR
    for (const [locale, dict] of [
      ['en', en],
      ['fr', fr],
      ['ar', ar],
    ] as const) {
      const projection = buildCompanionHandoffProjection(session, locale, dict);
      assert.ok(projection);
      if (spec.expectUrgentEms) {
        assert.equal(projection.urgentEscalationFlag, true);
      }
      const summary = buildHandoffSummary(
        { ...EMPTY_DRAFT, topicId: spec.topicId },
        HIDDEN_LOCATION,
        BASE_PROFILE,
        dict,
        null,
        projection,
      );
      assert.ok(summary.includes(dict.topics[spec.topicId].title));
      assert.ok(summary.includes(dict.handoff.summaryTemplate.sessionTimeline));
    }

    // Uncertainty branch walk
    if (spec.uncertaintyOption) {
      let uSession = startProtocolCompanionSession(spec.topicId, EMPTY_DRAFT, nowStart);
      for (const setupOpt of spec.uncertaintyOption.setupOptions) {
        uSession = submitExplicitOptionChoice(uSession, setupOpt, nowStart + 10_000).nextSession;
      }
      const uRes = submitExplicitOptionChoice(
        uSession,
        spec.uncertaintyOption.uncertainOption,
        nowStart + 20_000,
      );
      assert.equal(uRes.outcome.ok, true);
      assert.ok(
        uRes.nextSession.engineState.unknownKeys.length > 0,
        `${spec.topicId} uncertain option should preserve unknownKeys for responder handoff`,
      );
    }

    // Blocked branch walk: never enters blocked node or clears executable node
    if (spec.blockedCheck) {
      let bSession = startProtocolCompanionSession(spec.topicId, EMPTY_DRAFT, nowStart);
      for (const setupOpt of spec.blockedCheck.setupOptions) {
        bSession = submitExplicitOptionChoice(bSession, setupOpt, nowStart + 10_000).nextSession;
      }
      const nodeBeforeBlockedAttempt = bSession.engineState.currentNodeId;
      const bRes = submitExplicitOptionChoice(
        bSession,
        spec.blockedCheck.blockedOption,
        nowStart + 20_000,
      );
      assert.equal(bRes.outcome.ok, false);
      if (!bRes.outcome.ok) {
        assert.equal(bRes.outcome.reason, 'blocked-destination');
        assert.ok(bRes.outcome.blockedResponse);
        assert.ok(bRes.outcome.blockedResponse.sourceIds.length > 0);
      }
      assert.equal(bRes.nextSession.engineState.currentNodeId, nodeBeforeBlockedAttempt);
      assert.ok(bRes.nextSession.lastBlockedOutcome);
    }
  }
});

test('Phase E: cloud AI consent gate enforces opt-in before cloud inference and service helpers block unconsented cloud requests', async () => {
  // Missing consent + no on-device readiness -> blocked before cloud submission
  assert.deepEqual(
    evaluateCloudSubmissionGate({
      isOnline: true,
      isOnDeviceReady: false,
      allowCloudFallback: false,
    }),
    { allowed: false, reason: 'cloud-consent-required' },
  );

  assert.deepEqual(
    evaluateCloudSubmissionGate({
      isOnline: true,
      isOnDeviceReady: false,
      allowCloudFallback: undefined,
    }),
    { allowed: false, reason: 'cloud-consent-required' },
  );

  // Offline without on-device -> offline (never attempts cloud)
  assert.deepEqual(
    evaluateCloudSubmissionGate({
      isOnline: false,
      isOnDeviceReady: false,
      allowCloudFallback: true,
    }),
    { allowed: false, reason: 'offline' },
  );

  // Ready on-device without cloud consent -> forced ONLY_ON_DEVICE
  assert.deepEqual(
    evaluateCloudSubmissionGate({
      isOnline: true,
      isOnDeviceReady: true,
      allowCloudFallback: false,
    }),
    { allowed: true, executionMode: 'on-device-only' },
  );

  // Ready on-device offline without cloud consent -> still allowed ONLY_ON_DEVICE
  assert.deepEqual(
    evaluateCloudSubmissionGate({
      isOnline: false,
      isOnDeviceReady: true,
      allowCloudFallback: false,
    }),
    { allowed: true, executionMode: 'on-device-only' },
  );

  // Online + explicit consent -> hybrid allowed
  assert.deepEqual(
    evaluateCloudSubmissionGate({
      isOnline: true,
      isOnDeviceReady: false,
      allowCloudFallback: true,
    }),
    { allowed: true, executionMode: 'hybrid' },
  );

  // Runtime calls without allowCloudFallback must reject safely in Node without network calls
  const triageRes = await analyzeEmergencyDescription({
    description: 'Someone collapsed near the stairs and is not waking up',
    locale: 'en',
  });
  assert.equal(triageRes.ok, false);
  if (!triageRes.ok) {
    assert.equal(triageRes.reason, 'cloud-consent-required');
  }

  const burnsGraph = getProtocolGraph('burns');
  const burnsEntry = burnsGraph.nodes[burnsGraph.entryNodeId]!;
  const suggestRes = await suggestProtocolOption({
    graph: burnsGraph,
    currentNode: burnsEntry,
    userExplanation: 'Boiling water splashed on hand',
    optionLabels: {},
    locale: 'en',
  });
  assert.equal(suggestRes.ok, false);
  if (!suggestRes.ok) {
    assert.equal(suggestRes.reason, 'cloud-consent-required');
  }

  const explainRes = await explainApprovedStep({
    graph: burnsGraph,
    currentNode: burnsEntry,
    localizedTitle: burnsEntry.title,
    localizedInstruction: burnsEntry.instructionText,
    localizedRationale: burnsEntry.rationaleText,
    locale: 'en',
  });
  assert.equal(explainRes.ok, false);
  if (!explainRes.ok) {
    assert.equal(explainRes.reason, 'cloud-consent-required');
  }

  const summaryRes = await summarizeCompanionHandoff({
    topicId: 'burns',
    topicTitle: 'Burns',
    whatHappened: 'Boiling water splash',
    notes: 'Cooling under tap water',
    confirmedStepSummaries: ['Thermal burn confirmed'],
    locale: 'en',
  });
  assert.equal(summaryRes.ok, false);
  if (!summaryRes.ok) {
    assert.equal(summaryRes.reason, 'cloud-consent-required');
  }
});

test('Phase E: all 75 graph nodes across EN/FR/AR, 14 illustration assets on disk, and sw.js privacy exclusions verify', () => {
  assert.equal(TOPICS.length, 8);
  assert.equal(FIRST_AID_MEDIA_MANIFEST.length, 14);

  const locales: readonly Locale[] = ['en', 'fr', 'ar'];
  for (const topic of TOPICS) {
    const graph = PROTOCOL_GRAPHS[topic.id];
    for (const node of Object.values(graph.nodes)) {
      for (const locale of locales) {
        const copy = getLocalizedNodeCopy(locale, node);
        assert.ok(copy.title.trim().length > 0, `Missing title ${locale}:${node.id}`);
        assert.ok(copy.instructionText.trim().length > 0, `Missing instruction ${locale}:${node.id}`);
        assert.ok(copy.rationaleText.trim().length > 0, `Missing rationale ${locale}:${node.id}`);
        assert.ok(!copy.title.includes('\u2014'));
        assert.ok(!copy.instructionText.includes('\u2014'));
        if (node.options) {
          for (const opt of node.options) {
            const optCopy = getLocalizedOptionCopy(locale, node.id, opt);
            assert.ok(optCopy.label.trim().length > 0, `Missing option ${locale}:${opt.id}`);
            assert.ok(!optCopy.label.includes('\u2014'));
          }
        }
      }
    }
  }

  // Every illustration & required PWA icon exists on disk and stays marked pending review
  const repoRoot = process.cwd();
  for (const entry of FIRST_AID_MEDIA_MANIFEST) {
    assert.equal(entry.medicalReviewStatus, 'pending-medical-review');
    for (const locale of locales) {
      assert.ok(entry.alt[locale].trim().length > 0);
    }
    const diskPath = path.join(repoRoot, 'public', entry.imagePath.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing illustration asset on disk: ${entry.imagePath}`);
  }

  for (const staticRel of ['manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'sw.js']) {
    const diskPath = path.join(repoRoot, 'public', staticRel);
    assert.ok(fs.existsSync(diskPath), `Missing PWA static asset on disk: ${staticRel}`);
  }

  const swSource = fs.readFileSync(path.join(repoRoot, 'public', 'sw.js'), 'utf8');
  assert.ok(swSource.includes("url.origin !== self.location.origin"));
  assert.ok(swSource.includes("'/__/'"));
  assert.ok(swSource.includes("'/api/'"));
  assert.ok(swSource.includes("'/auth/'"));
  assert.ok(swSource.includes("pathname === '/sw.js'"));
});
