import assert from 'node:assert/strict';
import test from 'node:test';
import { FIRST_AID_MEDIA_MANIFEST } from '../src/data/firstAidMedia.ts';
import { PROTOCOL_GRAPHS, getProtocolGraph } from '../src/data/protocolGraphs.ts';
import { SOURCE_ATTRIBUTION_REGISTRY } from '../src/data/protocolSources.ts';
import { TOPICS } from '../src/data/topics.ts';
import {
  createInitialProtocolSession,
  evaluateProtocolTransition,
  getNodeExecutionGateStatus,
  SESSION_PRIVACY_CLASSIFICATIONS,
  validateAiOptionMapping,
  validateAllProtocolGraphs,
  validateProtocolGraph,
} from '../src/lib/protocolGraphEngine.ts';
import { DRAFT_RETENTION_HOURS } from '../src/lib/draftStorage.ts';
import type { TopicId } from '../src/types/app.ts';
import type {
  ProtocolGraph,
  ProtocolOptionId,
  TransitionConfirmationSource,
} from '../src/types/protocolGraph.ts';

const USER_EXPLICIT: TransitionConfirmationSource = {
  source: 'user-explicit',
  confirmedByUser: true,
};

function stepExplicit(
  graph: ProtocolGraph,
  state: ReturnType<typeof createInitialProtocolSession>,
  optionId: ProtocolOptionId,
) {
  return evaluateProtocolTransition(graph, state, optionId, USER_EXPLICIT);
}

test('all 8 protocol graphs pass structural, execution-gate, uncertainty, burn-isolation, and link invariant checks', () => {
  const issues = validateAllProtocolGraphs(PROTOCOL_GRAPHS);
  assert.deepEqual(issues, []);

  assert.equal(Object.keys(PROTOCOL_GRAPHS).length, TOPICS.length);
  for (const topic of TOPICS) {
    const graph = getProtocolGraph(topic.id);
    assert.equal(graph.id, topic.id);
    assert.ok(graph.sourceIds.length > 0, `${topic.id} missing top-level sources`);
    assert.ok(graph.unresolvedBranches.length > 0, `${topic.id} should track unresolved branches honestly`);

    const entryNode = graph.nodes[graph.entryNodeId];
    assert.ok(entryNode, `${topic.id} missing entry node`);
    assert.equal(
      getNodeExecutionGateStatus(entryNode.reviewStatus),
      'executable',
      `${topic.id} entry node ${entryNode.id} must be executable`,
    );

    const fallbackNode = graph.nodes[graph.fallbackEscalationNodeId];
    assert.ok(fallbackNode, `${topic.id} missing fallback node`);
    assert.equal(
      getNodeExecutionGateStatus(fallbackNode.reviewStatus),
      'executable',
      `${topic.id} fallback node ${fallbackNode.id} must be executable`,
    );

    for (const node of Object.values(graph.nodes)) {
      assert.notEqual(
        node.reviewStatus as string,
        'clinically-approved',
        `${node.id} must not claim clinical approval`,
      );
      assert.notEqual(
        node.reviewStatus as string,
        'certified',
        `${node.id} must not claim clinical certification`,
      );
      if (node.uncertaintyPolicy && !node.isTerminal) {
        assert.ok(
          (node.options ?? []).some((opt) => opt.signal === 'uncertain'),
          `${node.id} declares uncertaintyPolicy without an uncertain option`,
        );
      }
      for (const srcId of node.sourceIds) {
        const record = SOURCE_ATTRIBUTION_REGISTRY[srcId];
        assert.ok(record, `Missing source record ${srcId}`);
        assert.ok(record.url.startsWith('https://'));
        assert.ok(record.supportingGuidanceSummary.length > 0);
      }
    }
  }

  for (const media of FIRST_AID_MEDIA_MANIFEST) {
    assert.equal(media.medicalReviewStatus, 'pending-medical-review');
  }
});

test('validator rejects broken links, orphan nodes, trap cycles, blocked entry/fallback routes, missing uncertain options, and burn cross-contamination', () => {
  const choking = structuredClone(PROTOCOL_GRAPHS.choking) as ProtocolGraph;

  // 1. Break safety invariant: point infant path to adult abdominal thrusts
  const mutatedChoking: ProtocolGraph = {
    ...choking,
    nodes: {
      ...choking.nodes,
      'choking:node:infant-back-blows': {
        ...choking.nodes['choking:node:infant-back-blows']!,
        options: [
          {
            id: 'choking:opt:bad-infant-edge',
            label: 'Bad edge',
            signal: 'worsened',
            emsAction: 'urgent-call-now',
            nextNodeId: 'choking:node:adult-abdominal-thrusts',
          },
        ],
      },
    },
  };
  const chokingIssues = validateProtocolGraph(mutatedChoking);
  assert.ok(
    chokingIssues.some((issue) => issue.code === 'unsafe-choking-infant-abdominal-thrust'),
    'Validator must catch infant path reaching abdominal thrusts',
  );

  // 2. Break graph structure: orphan node, trap cycle, missing source, broken step link, missing uncertain option
  const fainting = structuredClone(PROTOCOL_GRAPHS.fainting) as ProtocolGraph;
  const brokenGraph: ProtocolGraph = {
    ...fainting,
    nodes: {
      ...fainting.nodes,
      [fainting.entryNodeId]: {
        ...fainting.nodes[fainting.entryNodeId]!,
        reviewStatus: 'pending-clinical-review',
        clinicalReviewNotes: 'Simulated blocked entry node',
        blockedSafeGuidance: 'Simulated stop',
      },
      'fainting:node:orphan-trap': {
        id: 'fainting:node:orphan-trap',
        topicId: 'fainting',
        kind: 'action',
        title: 'Trap loop',
        instructionText: 'Test',
        rationaleText: 'Test',
        uncertaintyPolicy: 'treat-as-worst-safe-case',
        linkedExistingStepId: 'fainting:wrong-step-id',
        linkedExistingStepIndex: 0,
        contentOrigin: 'source-attributed-unreviewed' as never,
        reviewStatus: 'source-attributed-unreviewed',
        sourceIds: [],
        sourceSupportNote: 'Test',
        options: [
          {
            id: 'fainting:opt:loop-self',
            label: 'Loop',
            signal: 'unchanged',
            emsAction: 'none',
            nextNodeId: 'fainting:node:orphan-trap',
          },
        ],
      },
    },
  };

  const brokenIssues = validateProtocolGraph(brokenGraph);
  const codes = new Set(brokenIssues.map((i) => i.code));
  assert.ok(codes.has('blocked-entry-node'));
  assert.ok(codes.has('orphan-node'));
  assert.ok(codes.has('trap-cycle-without-exit'));
  assert.ok(codes.has('missing-sources'));
  assert.ok(codes.has('broken-step-link'));
  assert.ok(codes.has('missing-uncertain-option'));

  // 3. Burn cross-contamination check: point chemical rinse into loose-cling-film
  const burns = structuredClone(PROTOCOL_GRAPHS.burns) as ProtocolGraph;
  const mutatedBurns: ProtocolGraph = {
    ...burns,
    nodes: {
      ...burns.nodes,
      'burns:node:chemical-rinse': {
        ...burns.nodes['burns:node:chemical-rinse']!,
        options: [
          {
            id: 'burns:opt:bad-chemical-cling-film',
            label: 'Cling film on chemical',
            signal: 'completed-action',
            emsAction: 'urgent-call-now',
            nextNodeId: 'burns:node:loose-cling-film',
          },
        ],
      },
    },
  };
  const burnIssues = validateProtocolGraph(mutatedBurns);
  assert.ok(burnIssues.some((i) => i.code === 'unsafe-burn-pathway-cross-contamination'));
});

test('Blocker 1 & 3: burns electrical confirmation exits power gate safely and electrical, chemical, and thermal pathways remain isolated', () => {
  const burnsGraph = PROTOCOL_GRAPHS.burns;

  // Electrical path: power-off confirmation advances cleanly (no contradiction trap loop)
  let session = createInitialProtocolSession(burnsGraph);
  let res = stepExplicit(burnsGraph, session, 'burns:opt:cause-electrical');
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.nextState.currentNodeId, 'burns:node:electrical-power-gate');
  assert.equal(res.nextState.context.urgentEscalationActive, true);

  res = stepExplicit(burnsGraph, res.nextState, 'burns:opt:power-off-confirmed');
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.contradictionRuleTriggered, null);
  assert.equal(res.nextState.context.sceneSafeConfirmed, true);
  assert.equal(res.nextState.currentNodeId, 'burns:node:electrical-responsiveness-check');

  // Responsive electrical casualty reaches urgent-evaluation -> handover-ready without thermal steps
  res = stepExplicit(burnsGraph, res.nextState, 'burns:opt:electrical-responsive-breathing');
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.nextState.currentNodeId, 'burns:node:urgent-evaluation');
  assert.equal(res.triggeredEmsAction, 'urgent-call-now');

  res = stepExplicit(burnsGraph, res.nextState, 'burns:opt:ems-called-or-small-burn');
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.nextState.currentNodeId, 'burns:node:handover-ready');
  assert.equal(res.triggeredEmsAction, 'urgent-call-now');
  assert.ok(!res.nextState.visitedNodeTrail.includes('burns:node:cool-running-water'));
  assert.ok(!res.nextState.visitedNodeTrail.includes('burns:node:loose-cling-film'));
  assert.ok(!res.nextState.visitedNodeTrail.includes('burns:node:chemical-rinse'));

  // Electrical unresponsive branch redirects cleanly to unresponsive protocol
  let arrestCheck = stepExplicit(
    burnsGraph,
    createInitialProtocolSession(burnsGraph),
    'burns:opt:cause-electrical',
  );
  assert.equal(arrestCheck.ok, true);
  if (!arrestCheck.ok) return;
  arrestCheck = stepExplicit(burnsGraph, arrestCheck.nextState, 'burns:opt:power-off-confirmed');
  assert.equal(arrestCheck.ok, true);
  if (!arrestCheck.ok) return;
  arrestCheck = stepExplicit(burnsGraph, arrestCheck.nextState, 'burns:opt:electrical-unresponsive');
  assert.equal(arrestCheck.ok, true);
  if (!arrestCheck.ok) return;
  assert.equal(arrestCheck.redirectProtocolId, 'unresponsive');
  assert.equal(arrestCheck.nextState.currentNodeId, 'burns:node:escalate-unresponsive');

  // Live electrical power still blocks at electrical-hold-back
  let livePower = stepExplicit(
    burnsGraph,
    createInitialProtocolSession(burnsGraph),
    'burns:opt:cause-electrical',
  );
  assert.equal(livePower.ok, true);
  if (!livePower.ok) return;
  livePower = stepExplicit(burnsGraph, livePower.nextState, 'burns:opt:power-live-or-unsure');
  assert.equal(livePower.ok, true);
  if (!livePower.ok) return;
  assert.equal(livePower.nextState.currentNodeId, 'burns:node:electrical-hold-back');
  assert.equal(livePower.triggeredEmsAction, 'urgent-call-now');

  // Contradiction guard still blocks unconfirmed confirm-safe when sceneSafeConfirmed is false & urgent active
  const initialHazard = createInitialProtocolSession(burnsGraph, {
    sceneSafeConfirmed: false,
    urgentEscalationActive: true,
  });
  const blockedConfirm = stepExplicit(
    burnsGraph,
    {
      ...initialHazard,
      currentNodeId: 'burns:node:airway-risk-screen',
      visitedNodeTrail: ['burns:node:cause-and-safety', 'burns:node:airway-risk-screen'],
    },
    'burns:opt:no-airway-risk',
  );
  assert.equal(blockedConfirm.ok, true);
  if (!blockedConfirm.ok) return;
  assert.ok(blockedConfirm.contradictionRuleTriggered);
  assert.equal(blockedConfirm.nextState.currentNodeId, 'burns:node:electrical-power-gate');

  // Chemical path skips thermal cooling and thermal-only loose-cling-film completely
  let chem = stepExplicit(
    burnsGraph,
    createInitialProtocolSession(burnsGraph),
    'burns:opt:cause-chemical',
  );
  assert.equal(chem.ok, true);
  if (!chem.ok) return;
  assert.equal(chem.nextState.currentNodeId, 'burns:node:chemical-rinse');
  chem = stepExplicit(burnsGraph, chem.nextState, 'burns:opt:chemical-rinsing-ems');
  assert.equal(chem.ok, true);
  if (!chem.ok) return;
  assert.equal(chem.nextState.currentNodeId, 'burns:node:urgent-evaluation');
  assert.ok(!chem.nextState.visitedNodeTrail.includes('burns:node:cool-running-water'));
  assert.ok(!chem.nextState.visitedNodeTrail.includes('burns:node:remove-jewelry'));
  assert.ok(!chem.nextState.visitedNodeTrail.includes('burns:node:loose-cling-film'));

  // Thermal path uses cool-running-water -> remove-jewelry -> loose-cling-film -> urgent-evaluation
  let thermal = stepExplicit(
    burnsGraph,
    createInitialProtocolSession(burnsGraph),
    'burns:opt:cause-thermal',
  );
  assert.equal(thermal.ok, true);
  if (!thermal.ok) return;
  thermal = stepExplicit(burnsGraph, thermal.nextState, 'burns:opt:thermal-isolated-done');
  assert.equal(thermal.ok, true);
  if (!thermal.ok) return;
  thermal = stepExplicit(burnsGraph, thermal.nextState, 'burns:opt:no-airway-risk');
  assert.equal(thermal.ok, true);
  if (!thermal.ok) return;
  assert.equal(thermal.nextState.currentNodeId, 'burns:node:cool-running-water');
  thermal = stepExplicit(burnsGraph, thermal.nextState, 'burns:opt:cooling-done');
  assert.equal(thermal.ok, true);
  if (!thermal.ok) return;
  assert.equal(thermal.nextState.currentNodeId, 'burns:node:remove-jewelry');
  thermal = stepExplicit(burnsGraph, thermal.nextState, 'burns:opt:items-cleared');
  assert.equal(thermal.ok, true);
  if (!thermal.ok) return;
  assert.equal(thermal.nextState.currentNodeId, 'burns:node:loose-cling-film');
  thermal = stepExplicit(burnsGraph, thermal.nextState, 'burns:opt:covered-done');
  assert.equal(thermal.ok, true);
  if (!thermal.ok) return;
  assert.equal(thermal.nextState.currentNodeId, 'burns:node:urgent-evaluation');
});

test('Blocker 2: pending-review and unresolved nodes cannot execute via any route while verified sibling branches remain usable', () => {
  // 1. Choking: pregnant branch hits unresolved-pending-clinical-review gate cleanly
  const choking = PROTOCOL_GRAPHS.choking;
  let ch = stepExplicit(
    choking,
    createInitialProtocolSession(choking),
    'choking:opt:severe-silent-cannot-breathe',
  );
  assert.equal(ch.ok, true);
  if (!ch.ok) return;
  assert.equal(ch.nextState.currentNodeId, 'choking:node:age-and-pregnancy');

  const pregnantBlocked = stepExplicit(choking, ch.nextState, 'choking:opt:pregnant-individual');
  assert.equal(pregnantBlocked.ok, false);
  if (pregnantBlocked.ok) return;
  assert.equal(pregnantBlocked.reason, 'blocked-destination');
  assert.equal(pregnantBlocked.blockedResponse?.blockedNodeId, 'choking:node:pregnant-safety-stop');
  assert.equal(pregnantBlocked.blockedResponse?.blockedGateStatus, 'blocked-unresolved');
  assert.equal(pregnantBlocked.blockedResponse?.emsAction, 'urgent-call-now');
  assert.equal(pregnantBlocked.blockedResponse?.fallbackNodeId, null);
  assert.match(pregnantBlocked.blockedResponse?.safeGuidanceText ?? '', /Never perform abdominal thrusts/);
  // Must not falsely suggest CPR while still conscious
  assert.notEqual(pregnantBlocked.blockedResponse?.fallbackNodeId, 'choking:node:collapse-cpr');

  // Cannot execute or leave a blocked node even if state is forcibly placed there
  const forcedBlockedState = {
    ...ch.nextState,
    currentNodeId: 'choking:node:pregnant-safety-stop' as const,
  };
  const retryFromBlocked = stepExplicit(choking, forcedBlockedState, 'choking:opt:age-unsure');
  assert.equal(retryFromBlocked.ok, false);
  if (!retryFromBlocked.ok) {
    assert.equal(retryFromBlocked.reason, 'blocked-destination');
  }

  // Verified choking sibling branches (adult and infant) remain fully executable
  let adultChoking = stepExplicit(choking, ch.nextState, 'choking:opt:adult-or-child-over-1');
  assert.equal(adultChoking.ok, true);
  if (!adultChoking.ok) return;
  assert.equal(adultChoking.nextState.currentNodeId, 'choking:node:adult-back-blows');
  adultChoking = stepExplicit(choking, adultChoking.nextState, 'choking:opt:adult-blows-failed');
  assert.equal(adultChoking.ok, true);
  if (!adultChoking.ok) return;
  assert.equal(adultChoking.nextState.currentNodeId, 'choking:node:adult-abdominal-thrusts');
  adultChoking = stepExplicit(choking, adultChoking.nextState, 'choking:opt:adult-thrusts-cleared');
  assert.equal(adultChoking.ok, true);
  if (!adultChoking.ok) return;
  assert.equal(adultChoking.nextState.currentNodeId, 'choking:node:handover-ready');

  let infantChoking = stepExplicit(choking, ch.nextState, 'choking:opt:infant-under-1');
  assert.equal(infantChoking.ok, true);
  if (!infantChoking.ok) return;
  assert.equal(infantChoking.nextState.currentNodeId, 'choking:node:infant-back-blows');
  infantChoking = stepExplicit(choking, infantChoking.nextState, 'choking:opt:infant-blows-failed');
  assert.equal(infantChoking.ok, true);
  if (!infantChoking.ok) return;
  assert.equal(infantChoking.nextState.currentNodeId, 'choking:node:infant-chest-thrusts');

  // Infant contradiction rule still catches switching identified infant to adult thrusts
  const infantSwitchBlocked = stepExplicit(
    choking,
    {
      ...createInitialProtocolSession(choking, { ageBand: 'infant-under-1' }),
      currentNodeId: 'choking:node:age-and-pregnancy',
    },
    'choking:opt:adult-or-child-over-1',
  );
  assert.equal(infantSwitchBlocked.ok, true);
  if (!infantSwitchBlocked.ok) return;
  assert.equal(infantSwitchBlocked.contradictionRuleTriggered?.ruleId, 'choking:conflict:infant-adult-mismatch');
  assert.equal(infantSwitchBlocked.nextState.currentNodeId, 'choking:node:age-and-pregnancy');

  // 2. Unresponsive: conscious-redirect and monitor-airway-in-place are blocked; recovery & CPR remain usable
  const unresp = PROTOCOL_GRAPHS.unresponsive;
  let u = stepExplicit(unresp, createInitialProtocolSession(unresp), 'unresponsive:opt:scene-safe-yes');
  assert.equal(u.ok, true);
  if (!u.ok) return;
  const consciousBlocked = stepExplicit(unresp, u.nextState, 'unresponsive:opt:responds-alert');
  assert.equal(consciousBlocked.ok, false);
  if (consciousBlocked.ok) return;
  assert.equal(consciousBlocked.reason, 'blocked-destination');
  assert.equal(consciousBlocked.blockedResponse?.blockedNodeId, 'unresponsive:node:conscious-redirect');
  assert.equal(consciousBlocked.blockedResponse?.blockedGateStatus, 'blocked-unresolved');
  assert.equal(consciousBlocked.blockedResponse?.emsAction, 'prompt-call');

  u = stepExplicit(unresp, u.nextState, 'unresponsive:opt:no-response');
  assert.equal(u.ok, true);
  if (!u.ok) return;
  u = stepExplicit(unresp, u.nextState, 'unresponsive:opt:breathing-normal');
  assert.equal(u.ok, true);
  if (!u.ok) return;
  assert.equal(u.nextState.currentNodeId, 'unresponsive:node:spinal-screen');

  const spinalBlocked = stepExplicit(unresp, u.nextState, 'unresponsive:opt:spinal-suspected');
  assert.equal(spinalBlocked.ok, false);
  if (spinalBlocked.ok) return;
  assert.equal(spinalBlocked.reason, 'blocked-destination');
  assert.equal(spinalBlocked.blockedResponse?.blockedNodeId, 'unresponsive:node:monitor-airway-in-place');
  assert.equal(spinalBlocked.blockedResponse?.blockedGateStatus, 'blocked-pending-review');
  assert.equal(spinalBlocked.blockedResponse?.emsAction, 'urgent-call-now');

  const recoveryOk = stepExplicit(unresp, u.nextState, 'unresponsive:opt:no-spinal-suspected');
  assert.equal(recoveryOk.ok, true);
  if (!recoveryOk.ok) return;
  assert.equal(recoveryOk.nextState.currentNodeId, 'unresponsive:node:recovery-position');

  // 3. Severe bleeding: tourniquet & non-limb are blocked; embedded-object, direct-pressure & shock-care remain usable
  const bleed = PROTOCOL_GRAPHS['severe-bleeding'];
  let b = stepExplicit(bleed, createInitialProtocolSession(bleed), 'severe-bleeding:opt:safe-ems-started');
  assert.equal(b.ok, true);
  if (!b.ok) return;
  let bDirect = stepExplicit(bleed, b.nextState, 'severe-bleeding:opt:no-embedded-object');
  assert.equal(bDirect.ok, true);
  if (!bDirect.ok) return;
  let bLayer = stepExplicit(bleed, bDirect.nextState, 'severe-bleeding:opt:blood-soaking-through');
  assert.equal(bLayer.ok, true);
  if (!bLayer.ok) return;

  const tourniquetBlocked = stepExplicit(bleed, bLayer.nextState, 'severe-bleeding:opt:uncontrolled-limb');
  assert.equal(tourniquetBlocked.ok, false);
  if (tourniquetBlocked.ok) return;
  assert.equal(tourniquetBlocked.reason, 'blocked-destination');
  assert.equal(tourniquetBlocked.blockedResponse?.blockedNodeId, 'severe-bleeding:node:tourniquet');

  const nonLimbBlocked = stepExplicit(bleed, bLayer.nextState, 'severe-bleeding:opt:torso-neck-groin');
  assert.equal(nonLimbBlocked.ok, false);
  if (nonLimbBlocked.ok) return;
  assert.equal(nonLimbBlocked.reason, 'blocked-destination');
  assert.equal(
    nonLimbBlocked.blockedResponse?.blockedNodeId,
    'severe-bleeding:node:non-limb-sustained-pressure',
  );

  // Sibling controlled layered dressing reaches shock-care -> handover-ready
  const controlledBleed = stepExplicit(bleed, bLayer.nextState, 'severe-bleeding:opt:layered-controlled');
  assert.equal(controlledBleed.ok, true);
  if (!controlledBleed.ok) return;
  assert.equal(controlledBleed.nextState.currentNodeId, 'severe-bleeding:node:shock-care');

  // 4. Breathing-difficulty entry node is executable (no longer blocked)
  const sob = PROTOCOL_GRAPHS['breathing-difficulty'];
  let sobRes = stepExplicit(
    sob,
    createInitialProtocolSession(sob),
    'breathing-difficulty:opt:breathless-speaking-short-phrases',
  );
  assert.equal(sobRes.ok, true);
  if (!sobRes.ok) return;
  assert.equal(sobRes.nextState.currentNodeId, 'breathing-difficulty:node:upright-posture');
});

test('Blocker 4 & 5: allergic-reaction collapse, chest-pain worsening, escalation rule targetNodeId, and all 8 uncertainty paths behave safely', () => {
  // 1. Allergic reaction mild pathway works without false urgent lock, while anaphylaxis worsening & collapse remain active
  const allergy = PROTOCOL_GRAPHS['allergic-reaction'];
  let mild = stepExplicit(
    allergy,
    createInitialProtocolSession(allergy),
    'allergic-reaction:opt:mild-localized-only',
  );
  assert.equal(mild.ok, true);
  if (!mild.ok) return;
  assert.equal(mild.nextState.currentNodeId, 'allergic-reaction:node:mild-monitor');
  mild = stepExplicit(allergy, mild.nextState, 'allergic-reaction:opt:staying-mild-stable');
  assert.equal(mild.ok, true);
  if (!mild.ok) return;
  assert.equal(mild.nextState.currentNodeId, 'allergic-reaction:node:handover-ready');
  assert.equal(mild.triggeredEmsAction, 'none');

  let ana = stepExplicit(
    allergy,
    createInitialProtocolSession(allergy),
    'allergic-reaction:opt:anaphylaxis-signs-yes',
  );
  assert.equal(ana.ok, true);
  if (!ana.ok) return;
  ana = stepExplicit(allergy, ana.nextState, 'allergic-reaction:opt:has-prescribed-injector');
  assert.equal(ana.ok, true);
  if (!ana.ok) return;
  ana = stepExplicit(allergy, ana.nextState, 'allergic-reaction:opt:injector-administered');
  assert.equal(ana.ok, true);
  if (!ana.ok) return;
  assert.equal(ana.nextState.currentNodeId, 'allergic-reaction:node:call-ems');
  ana = stepExplicit(allergy, ana.nextState, 'allergic-reaction:opt:posture-breathing-distress');
  assert.equal(ana.ok, true);
  if (!ana.ok) return;
  assert.equal(ana.nextState.currentNodeId, 'allergic-reaction:node:position-and-monitor');

  // Worsened keeps active monitoring loop instead of prematurely entering handover-ready
  const anaWorsened = stepExplicit(
    allergy,
    ana.nextState,
    'allergic-reaction:opt:no-improvement-second-dose',
  );
  assert.equal(anaWorsened.ok, true);
  if (!anaWorsened.ok) return;
  assert.equal(anaWorsened.nextState.currentNodeId, 'allergic-reaction:node:position-and-monitor');
  assert.equal(anaWorsened.triggeredEmsAction, 'urgent-call-now');

  // Collapse goes to collapse-cpr escalation node (not handover-ready) + unresponsive redirect
  const anaCollapse = stepExplicit(
    allergy,
    ana.nextState,
    'allergic-reaction:opt:collapsed-unresponsive',
  );
  assert.equal(anaCollapse.ok, true);
  if (!anaCollapse.ok) return;
  assert.equal(anaCollapse.nextState.currentNodeId, 'allergic-reaction:node:collapse-cpr');
  assert.equal(anaCollapse.redirectProtocolId, 'unresponsive');
  assert.equal(anaCollapse.triggeredEmsAction, 'urgent-call-now');

  // 2. Chest pain worsening stays in active monitoring and collapse goes to collapse-cpr
  const chest = PROTOCOL_GRAPHS['chest-pain'];
  let cp = stepExplicit(chest, createInitialProtocolSession(chest), 'chest-pain:opt:ems-called-yes');
  assert.equal(cp.ok, true);
  if (!cp.ok) return;
  cp = stepExplicit(chest, cp.nextState, 'chest-pain:opt:no-angina-meds');
  assert.equal(cp.ok, true);
  if (!cp.ok) return;
  cp = stepExplicit(
    chest,
    cp.nextState,
    'chest-pain:opt:aspirin-not-advised-or-contraindicated',
  );
  assert.equal(cp.ok, true);
  if (!cp.ok) return;
  assert.equal(cp.nextState.currentNodeId, 'chest-pain:node:monitor-cpr-ready');

  const cpWorsened = stepExplicit(chest, cp.nextState, 'chest-pain:opt:pain-worsened');
  assert.equal(cpWorsened.ok, true);
  if (!cpWorsened.ok) return;
  assert.equal(cpWorsened.nextState.currentNodeId, 'chest-pain:node:monitor-cpr-ready');
  assert.equal(cpWorsened.triggeredEmsAction, 'urgent-call-now');

  // 3. DeterministicEscalationRule.targetNodeId override is applied
  const baseUnresp = structuredClone(PROTOCOL_GRAPHS.unresponsive) as ProtocolGraph;
  const unrespMutated: ProtocolGraph = {
    ...baseUnresp,
    escalationRules: [
      {
        ruleId: 'test:rule:override-target',
        topicId: 'unresponsive',
        description: 'Force override to CPR when abnormal breathing signal fires',
        whenContextMatches: { responsiveness: 'unresponsive', normalBreathing: 'abnormal' },
        whenSignalsInclude: ['worsened'],
        forceEmsAction: 'urgent-call-now',
        targetNodeId: 'unresponsive:node:cpr-compressions',
        sourceIds: ['unresponsive:src:aha-cpr'],
      },
    ],
    nodes: {
      ...baseUnresp.nodes,
      'unresponsive:node:recovery-position': {
        ...baseUnresp.nodes['unresponsive:node:recovery-position']!,
        options: [
          {
            id: 'unresponsive:opt:test-worsened-misrouted',
            label: 'Test worsened misrouted to handover',
            signal: 'worsened',
            emsAction: 'none',
            nextNodeId: 'unresponsive:node:handover-ready',
            setsContext: { responsiveness: 'unresponsive', normalBreathing: 'abnormal' },
          },
        ],
      },
    },
  };
  const overrideState = {
    ...createInitialProtocolSession(unrespMutated),
    currentNodeId: 'unresponsive:node:recovery-position' as const,
  };
  const overridden = stepExplicit(
    unrespMutated,
    overrideState,
    'unresponsive:opt:test-worsened-misrouted',
  );
  assert.equal(overridden.ok, true);
  if (!overridden.ok) return;
  assert.equal(overridden.nextState.currentNodeId, 'unresponsive:node:cpr-compressions');
  assert.equal(overridden.triggeredEmsAction, 'urgent-call-now');
  assert.ok(overridden.escalationRuleIdsTriggered.includes('test:rule:override-target'));

  // 4. Fainting collapsed-recovery & pre-faint postures remain cleanly executable
  const faint = PROTOCOL_GRAPHS.fainting;
  let ft = stepExplicit(faint, createInitialProtocolSession(faint), 'fainting:opt:collapsed-breathing-normally');
  assert.equal(ft.ok, true);
  if (!ft.ok) return;
  assert.equal(ft.nextState.currentNodeId, 'fainting:node:fall-injury-check');
  ft = stepExplicit(faint, ft.nextState, 'fainting:opt:no-fall-injury');
  assert.equal(ft.ok, true);
  if (!ft.ok) return;
  assert.equal(ft.nextState.currentNodeId, 'fainting:node:lie-flat-raise-legs');
  ft = stepExplicit(faint, ft.nextState, 'fainting:opt:supine-positioned');
  assert.equal(ft.ok, true);
  if (!ft.ok) return;
  assert.equal(ft.nextState.currentNodeId, 'fainting:node:loosen-check-injury');
  ft = stepExplicit(faint, ft.nextState, 'fainting:opt:recovered-quickly-no-redflags');
  assert.equal(ft.ok, true);
  if (!ft.ok) return;
  assert.equal(ft.nextState.currentNodeId, 'fainting:node:gradual-recovery');

  // 5. Exhaustively test every uncertain option across all 8 protocol graphs
  let uncertainCount = 0;
  for (const topicId of Object.keys(PROTOCOL_GRAPHS) as TopicId[]) {
    const graph = PROTOCOL_GRAPHS[topicId];
    for (const node of Object.values(graph.nodes)) {
      if (getNodeExecutionGateStatus(node.reviewStatus) !== 'executable') {
        continue;
      }
      for (const opt of node.options ?? []) {
        if (opt.signal !== 'uncertain') {
          continue;
        }
        uncertainCount += 1;
        const baseState = {
          ...createInitialProtocolSession(graph),
          currentNodeId: node.id,
          visitedNodeTrail: [node.id],
        };
        const outcome = stepExplicit(graph, baseState, opt.id);
        if (outcome.ok) {
          assert.notEqual(
            outcome.triggeredEmsAction,
            'none',
            `Uncertain option ${opt.id} must escalate or prompt EMS call`,
          );
          if (opt.setsHandoffUnknownKey) {
            assert.ok(outcome.nextState.unknownKeys.includes(opt.setsHandoffUnknownKey));
          }
          const destNode = graph.nodes[outcome.nextState.currentNodeId];
          assert.equal(getNodeExecutionGateStatus(destNode!.reviewStatus), 'executable');
        } else {
          // If uncertain option hits a pending-clinical-review branch (e.g. spinal-unsure), must stop safely with EMS
          assert.equal(outcome.reason, 'blocked-destination');
          assert.equal(outcome.blockedResponse?.branchStoppedSafely, true);
          assert.notEqual(outcome.blockedResponse?.emsAction, 'none');
        }
      }
    }
  }
  assert.ok(uncertainCount >= 20, `Expected thorough uncertain coverage across all 8 graphs, got ${uncertainCount}`);
});

test('Blocker 6: AI suggestions require explicit user confirmation and runtime validation rejects malformed payloads and blocked destinations', () => {
  const chest = PROTOCOL_GRAPHS['chest-pain'];
  const activeNodeId = 'chest-pain:node:dispatcher-aspirin-screen' as const;

  // Valid suggestion returns accepted: true ONLY with explicit user confirmation flags; does NOT mutate/execute
  const valid = validateAiOptionMapping(
    chest,
    activeNodeId,
    {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:aspirin-dispatcher',
      suggestedOptionId: 'chest-pain:opt:aspirin-not-advised-or-contraindicated',
      confidence: 'high',
      isUncertain: false,
    },
    PROTOCOL_GRAPHS,
  );
  assert.equal(valid.accepted, true);
  if (!valid.accepted) return;
  assert.equal(valid.requiresUserConfirmation, true);
  assert.equal(valid.requiresEngineTransition, true);

  // Attempting to transition WITHOUT confirmation or with forged/mismatched confirmation fails at runtime
  const sessionAtScreen = {
    ...createInitialProtocolSession(chest),
    currentNodeId: activeNodeId,
  };
  const missingConfirmation = evaluateProtocolTransition(
    chest,
    sessionAtScreen,
    valid.optionId,
    undefined as unknown as TransitionConfirmationSource,
  );
  assert.equal(missingConfirmation.ok, false);
  if (!missingConfirmation.ok) {
    assert.equal(missingConfirmation.reason, 'unconfirmed-transition');
  }

  const unconfirmedAi = evaluateProtocolTransition(
    chest,
    sessionAtScreen,
    valid.optionId,
    {
      source: 'ai-suggestion-user-confirmed',
      confirmedByUser: false,
      confirmedOptionId: valid.optionId,
    } as unknown as TransitionConfirmationSource,
  );
  assert.equal(unconfirmedAi.ok, false);
  if (!unconfirmedAi.ok) {
    assert.equal(unconfirmedAi.reason, 'unconfirmed-transition');
  }

  const mismatchedOptionConfirm = evaluateProtocolTransition(
    chest,
    sessionAtScreen,
    valid.optionId,
    {
      source: 'ai-suggestion-user-confirmed',
      confirmedByUser: true,
      confirmedOptionId: 'chest-pain:opt:aspirin-dispatcher-advised',
    },
  );
  assert.equal(mismatchedOptionConfirm.ok, false);
  if (!mismatchedOptionConfirm.ok) {
    assert.equal(mismatchedOptionConfirm.reason, 'unconfirmed-transition');
  }

  // Confirmed AI suggestion executes cleanly
  const confirmedExecution = evaluateProtocolTransition(chest, sessionAtScreen, valid.optionId, {
    source: 'ai-suggestion-user-confirmed',
    confirmedByUser: true,
    confirmedOptionId: valid.optionId,
  });
  assert.equal(confirmedExecution.ok, true);
  if (!confirmedExecution.ok) return;
  assert.equal(confirmedExecution.nextState.currentNodeId, 'chest-pain:node:monitor-cpr-ready');

  // Reject mismatched question, unknown option, and uncertain/low confidence
  assert.deepEqual(
    validateAiOptionMapping(chest, activeNodeId, {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:ems-called',
      suggestedOptionId: 'chest-pain:opt:aspirin-not-advised-or-contraindicated',
      confidence: 'high',
      isUncertain: false,
    }),
    { accepted: false, reason: 'question-mismatch', mustPromptUser: true },
  );
  assert.deepEqual(
    validateAiOptionMapping(chest, activeNodeId, {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:aspirin-dispatcher',
      suggestedOptionId: 'chest-pain:opt:give-600mg-aspirin-now',
      confidence: 'high',
      isUncertain: false,
    }),
    { accepted: false, reason: 'unknown-option', mustPromptUser: true },
  );
  assert.deepEqual(
    validateAiOptionMapping(chest, activeNodeId, {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:aspirin-dispatcher',
      suggestedOptionId: 'chest-pain:opt:aspirin-dispatcher-advised',
      confidence: 'low',
      isUncertain: false,
    }),
    {
      accepted: false,
      reason: 'uncertain-or-low-confidence-requires-human-confirmation',
      mustPromptUser: true,
    },
  );

  // Reject malformed payloads, wrong types, unexpected confidence values, and extra override keys
  const malformedPayloads: unknown[] = [
    null,
    undefined,
    'chest-pain:opt:ems-called-yes',
    [],
    {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:aspirin-dispatcher',
      suggestedOptionId: 'chest-pain:opt:aspirin-not-advised-or-contraindicated',
      confidence: 'very-high',
      isUncertain: false,
    },
    {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:aspirin-dispatcher',
      suggestedOptionId: 'chest-pain:opt:aspirin-not-advised-or-contraindicated',
      confidence: 0.99,
      isUncertain: false,
    },
    {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:aspirin-dispatcher',
      suggestedOptionId: 'chest-pain:opt:aspirin-not-advised-or-contraindicated',
      confidence: 'high',
      isUncertain: 'false',
    },
    {
      topicId: 'chest-pain',
      questionId: 'chest-pain:q:aspirin-dispatcher',
      suggestedOptionId: 'chest-pain:opt:aspirin-not-advised-or-contraindicated',
      confidence: 'high',
      isUncertain: false,
      nextNodeId: 'chest-pain:node:handover-ready',
    },
    {
      topicId: 'chest-pain',
      questionId: 'bad-id-no-prefix',
      suggestedOptionId: 'chest-pain:opt:aspirin-not-advised-or-contraindicated',
      confidence: 'high',
      isUncertain: false,
    },
  ];
  for (const payload of malformedPayloads) {
    assert.deepEqual(validateAiOptionMapping(chest, activeNodeId, payload, PROTOCOL_GRAPHS), {
      accepted: false,
      reason: 'malformed-suggestion',
      mustPromptUser: true,
    });
  }

  // Reject AI suggestion pointing to a blocked destination or originating on a blocked node
  assert.deepEqual(
    validateAiOptionMapping(
      PROTOCOL_GRAPHS.choking,
      'choking:node:age-and-pregnancy',
      {
        topicId: 'choking',
        questionId: 'choking:q:age-pregnancy-group',
        suggestedOptionId: 'choking:opt:pregnant-individual',
        confidence: 'high',
        isUncertain: false,
      },
      PROTOCOL_GRAPHS,
    ),
    { accepted: false, reason: 'blocked-destination', mustPromptUser: true },
  );
  assert.deepEqual(
    validateAiOptionMapping(
      PROTOCOL_GRAPHS['severe-bleeding'],
      'severe-bleeding:node:layer-dressings',
      {
        topicId: 'severe-bleeding',
        questionId: 'severe-bleeding:q:limb-tourniquet-needed',
        suggestedOptionId: 'severe-bleeding:opt:uncontrolled-limb',
        confidence: 'high',
        isUncertain: false,
      },
      PROTOCOL_GRAPHS,
    ),
    { accepted: false, reason: 'blocked-destination', mustPromptUser: true },
  );
  assert.deepEqual(
    validateAiOptionMapping(
      PROTOCOL_GRAPHS['severe-bleeding'],
      'severe-bleeding:node:tourniquet',
      {
        topicId: 'severe-bleeding',
        questionId: 'severe-bleeding:q:tourniquet-applied',
        suggestedOptionId: 'severe-bleeding:opt:tourniquet-logged',
        confidence: 'high',
        isUncertain: false,
      },
      PROTOCOL_GRAPHS,
    ),
    { accepted: false, reason: 'blocked-destination', mustPromptUser: true },
  );
});

test('privacy metadata treats structured emergency data as sensitive health info and preserves 4h retention policy', () => {
  assert.equal(DRAFT_RETENTION_HOURS, 4);
  const draftMeta = SESSION_PRIVACY_CLASSIFICATIONS.find(
    (entry) => entry.fieldGroup === 'incident-draft-health-fields',
  );
  const sessionMeta = SESSION_PRIVACY_CLASSIFICATIONS.find(
    (entry) => entry.fieldGroup === 'protocol-session-answers-and-timeline',
  );
  const locationMeta = SESSION_PRIVACY_CLASSIFICATIONS.find(
    (entry) => entry.fieldGroup === 'location-gps-and-manual-address',
  );

  assert.equal(draftMeta?.containsSensitiveHealthInfo, true);
  assert.equal(draftMeta?.storageTier, 'opt-in-local-storage-4h-ttl');
  assert.equal(draftMeta?.transmittedToCloudAiWhenOnline, 'never');

  assert.equal(sessionMeta?.containsSensitiveHealthInfo, true);
  assert.equal(sessionMeta?.storageTier, 'session-memory-only');

  assert.equal(locationMeta?.storageTier, 'session-memory-only');
  assert.equal(locationMeta?.transmittedToCloudAiWhenOnline, 'never');
});
