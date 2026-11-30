import { TOPICS } from './topics.ts';
import type { TopicId } from '../types/app.ts';
import type { ProtocolSourceId, SourceAttributionRecord } from '../types/protocolGraph.ts';

/**
 * Authoritative source registry grounded directly in the 16 official documents
 * already cited in src/data/topics.ts (IFRC Global First Aid Reference Centre, AHA, and NHS).
 * Every graph node must cite one or more SourceAttributionRecord entries by exact sourceId.
 */
export const SOURCE_ATTRIBUTION_REGISTRY: Readonly<
  Record<ProtocolSourceId, SourceAttributionRecord>
> = {
  'unresponsive:src:aha-cpr': {
    sourceId: 'unresponsive:src:aha-cpr',
    topicId: 'unresponsive',
    organization: TOPICS[0].sources[0].organization,
    documentTitle: TOPICS[0].sources[0].documentTitle,
    url: TOPICS[0].sources[0].url,
    sectionOrTopic: 'Immediate recognition, emergency activation, high-quality compressions, and AED',
    supportingGuidanceSummary:
      'Tap and shout for response, activate emergency services, push hard and fast at 100 to 120 compressions per minute at 5 to 6 cm depth with full recoil, and apply an AED without prolonged pauses.',
    accessDate: TOPICS[0].sources[0].accessDate,
  },
  'unresponsive:src:ifrc-unresponsive': {
    sourceId: 'unresponsive:src:ifrc-unresponsive',
    topicId: 'unresponsive',
    organization: TOPICS[0].sources[1].organization,
    documentTitle: TOPICS[0].sources[1].documentTitle,
    url: TOPICS[0].sources[1].url,
    sectionOrTopic: 'Scene safety, 10-second breathing check, agonal gasps, and recovery position',
    supportingGuidanceSummary:
      'Open airway with head-tilt chin-lift, check normal breathing for up to 10 seconds while recognizing infrequent gasps are abnormal, use recovery position if breathing normally with no spinal injury suspicion, and switch immediately to CPR if breathing stops.',
    accessDate: TOPICS[0].sources[1].accessDate,
  },
  'severe-bleeding:src:ifrc-bleeding': {
    sourceId: 'severe-bleeding:src:ifrc-bleeding',
    topicId: 'severe-bleeding',
    organization: TOPICS[1].sources[0].organization,
    documentTitle: TOPICS[1].sources[0].documentTitle,
    url: TOPICS[1].sources[0].url,
    sectionOrTopic: 'Scene safety, direct pressure, embedded objects, dressing layering, and shock care',
    supportingGuidanceSummary:
      'Expose wound, maintain continuous firm direct manual pressure, stack new dressings over soaked pads, pad around embedded objects without removal, lay casualty flat and warm for shock prevention.',
    accessDate: TOPICS[1].sources[0].accessDate,
  },
  'severe-bleeding:src:aha-first-aid': {
    sourceId: 'severe-bleeding:src:aha-first-aid',
    topicId: 'severe-bleeding',
    organization: TOPICS[1].sources[1].organization,
    documentTitle: TOPICS[1].sources[1].documentTitle,
    url: TOPICS[1].sources[1].url,
    sectionOrTopic: 'Life-threatening hemorrhage control, tourniquet, and hemostatic dressing criteria',
    supportingGuidanceSummary:
      'Apply direct pressure first; for life-threatening limb bleeding uncontrolled by direct pressure, apply a manufactured tourniquet (or hemostatic dressing with pressure) and record exact application time.',
    accessDate: TOPICS[1].sources[1].accessDate,
  },
  'choking:src:nhs-choking': {
    sourceId: 'choking:src:nhs-choking',
    topicId: 'choking',
    organization: TOPICS[2].sources[0].organization,
    documentTitle: TOPICS[2].sources[0].documentTitle,
    url: TOPICS[2].sources[0].url,
    sectionOrTopic: 'Mild vs severe choking, adults and children over 1 year, and collapse to CPR',
    supportingGuidanceSummary:
      'Encourage coughing in mild choking; in severe choking give up to 5 back blows alternating with up to 5 abdominal thrusts, avoid abdominal thrusts in pregnancy, avoid blind finger sweeps, call EMS, and start CPR if unresponsive.',
    accessDate: TOPICS[2].sources[0].accessDate,
  },
  'choking:src:nhs-choking-baby': {
    sourceId: 'choking:src:nhs-choking-baby',
    topicId: 'choking',
    organization: TOPICS[2].sources[1].organization,
    documentTitle: TOPICS[2].sources[1].documentTitle,
    url: TOPICS[2].sources[1].url,
    sectionOrTopic: 'Infants under 1 year: back blows and two-finger chest thrusts',
    supportingGuidanceSummary:
      'Never perform abdominal thrusts on an infant under 1 year; lay infant face-down along forearm for up to 5 back blows, then face-up for up to 5 two-finger chest thrusts, alternating cycles and calling EMS.',
    accessDate: TOPICS[2].sources[1].accessDate,
  },
  'burns:src:nhs-burns': {
    sourceId: 'burns:src:nhs-burns',
    topicId: 'burns',
    organization: TOPICS[3].sources[0].organization,
    documentTitle: TOPICS[3].sources[0].documentTitle,
    url: TOPICS[3].sources[0].url,
    sectionOrTopic: '20-minute cooling, cling film cover, high-risk evaluation, and items to avoid',
    supportingGuidanceSummary:
      'Cool thermal burns with cool or lukewarm running water for 20 minutes, remove nearby jewelry/loose clothing not stuck to skin, cover loosely lengthwise with cling film (not face/circumferential), and never apply ice, creams, or pop blisters.',
    accessDate: TOPICS[3].sources[0].accessDate,
  },
  'burns:src:ifrc-burns': {
    sourceId: 'burns:src:ifrc-burns',
    topicId: 'burns',
    organization: TOPICS[3].sources[1].organization,
    documentTitle: TOPICS[3].sources[1].documentTitle,
    url: TOPICS[3].sources[1].url,
    sectionOrTopic: 'Hazard removal, electrical safety, chemical flushing, and hypothermia caution',
    supportingGuidanceSummary:
      'Stop burning and turn off live electrical power before approach, rinse chemical exposures continuously keeping runoff off healthy skin (brushing off dry powder carefully first), and avoid systemic chilling in children or older adults.',
    accessDate: TOPICS[3].sources[1].accessDate,
  },
  'breathing-difficulty:src:nhs-sob': {
    sourceId: 'breathing-difficulty:src:nhs-sob',
    topicId: 'breathing-difficulty',
    organization: TOPICS[4].sources[0].organization,
    documentTitle: TOPICS[4].sources[0].documentTitle,
    url: TOPICS[4].sources[0].url,
    sectionOrTopic: 'Emergency warning signs for acute shortness of breath and positioning',
    supportingGuidanceSummary:
      'Seek immediate emergency help for gasping, inability to finish sentences, pale/grey/blue lips, chest pain, drowsiness/confusion, or coughing up blood; avoid forcing flat supine posture during acute distress.',
    accessDate: TOPICS[4].sources[0].accessDate,
  },
  'breathing-difficulty:src:ifrc-asthma': {
    sourceId: 'breathing-difficulty:src:ifrc-asthma',
    topicId: 'breathing-difficulty',
    organization: TOPICS[4].sources[1].organization,
    documentTitle: TOPICS[4].sources[1].documentTitle,
    url: TOPICS[4].sources[1].url,
    sectionOrTopic: 'Upright posture, calm support, personal reliever inhaler, and escalation',
    supportingGuidanceSummary:
      'Sit person upright leaning slightly forward, loosen tight neck clothing, assist them in using their own prescribed reliever inhaler (with spacer if available) per their action plan, never share inhalers, and call EMS if absent or worsening.',
    accessDate: TOPICS[4].sources[1].accessDate,
  },
  'chest-pain:src:nhs-heart-attack': {
    sourceId: 'chest-pain:src:nhs-heart-attack',
    topicId: 'chest-pain',
    organization: TOPICS[5].sources[0].organization,
    documentTitle: TOPICS[5].sources[0].documentTitle,
    url: TOPICS[5].sources[0].url,
    sectionOrTopic: 'Immediate emergency activation, resting posture, and medication cautions',
    supportingGuidanceSummary:
      'Treat unexplained chest pain, tightness, or squeezing spreading to jaw/neck/back/arms as urgent; call emergency services immediately without driving self, support comfortable seated rest, and avoid mistaking pain for indigestion.',
    accessDate: TOPICS[5].sources[0].accessDate,
  },
  'chest-pain:src:ifrc-chest-pain': {
    sourceId: 'chest-pain:src:ifrc-chest-pain',
    topicId: 'chest-pain',
    organization: TOPICS[5].sources[1].organization,
    documentTitle: TOPICS[5].sources[1].documentTitle,
    url: TOPICS[5].sources[1].url,
    sectionOrTopic: 'Supported cardiac rest position, personal angina drugs, and dispatcher aspirin guard',
    supportingGuidanceSummary:
      'Keep casualty at strict rest (semi-seated supported back and bent knees), assist with own prescribed angina spray/tablets, mention uncoated aspirin only to dispatcher/medical guidance while screening out allergy, age under 16, or bleeding risk, and prepare for CPR.',
    accessDate: TOPICS[5].sources[1].accessDate,
  },
  'allergic-reaction:src:nhs-anaphylaxis': {
    sourceId: 'allergic-reaction:src:nhs-anaphylaxis',
    topicId: 'allergic-reaction',
    organization: TOPICS[6].sources[0].organization,
    documentTitle: TOPICS[6].sources[0].documentTitle,
    url: TOPICS[6].sources[0].url,
    sectionOrTopic: 'Anaphylaxis ABC danger signs, adrenaline auto-injector, positioning, and second dose',
    supportingGuidanceSummary:
      'Distinguish localized hives from airway/breathing/circulation symptoms, use prescribed adrenaline auto-injector into outer mid-thigh, call emergency services even if improving, avoid sudden standing, and follow dispatcher/device guidance for a second injector after 5 to 15 minutes if unimproved.',
    accessDate: TOPICS[6].sources[0].accessDate,
  },
  'allergic-reaction:src:ifrc-allergy': {
    sourceId: 'allergic-reaction:src:ifrc-allergy',
    topicId: 'allergic-reaction',
    organization: TOPICS[6].sources[1].organization,
    documentTitle: TOPICS[6].sources[1].documentTitle,
    url: TOPICS[6].sources[1].url,
    sectionOrTopic: 'Upright vs supine leg-elevation positioning, trigger removal, and antihistamine limit',
    supportingGuidanceSummary:
      'Sit upright if breathing distress predominates without faintness, lay flat with legs raised if dizzy/shocked (left side if pregnant), remove trigger safely without relying on antihistamines for anaphylaxis, and monitor for CPR if unresponsive.',
    accessDate: TOPICS[6].sources[1].accessDate,
  },
  'fainting:src:nhs-fainting': {
    sourceId: 'fainting:src:nhs-fainting',
    topicId: 'fainting',
    organization: TOPICS[7].sources[0].organization,
    documentTitle: TOPICS[7].sources[0].documentTitle,
    url: TOPICS[7].sources[0].url,
    sectionOrTopic: 'Supine positioning, 1-minute recovery check, injury inspection, and red flags',
    supportingGuidanceSummary:
      'Check responsiveness and normal breathing; simple fainting typically clears within 20 seconds to 1 minute; call emergency services if no wake within 1 minute, abnormal breathing, chest pain, palpitations, fainting during exercise or while lying down, seizure signs, or head injury.',
    accessDate: TOPICS[7].sources[0].accessDate,
  },
  'fainting:src:ifrc-faint': {
    sourceId: 'fainting:src:ifrc-faint',
    topicId: 'fainting',
    organization: TOPICS[7].sources[1].organization,
    documentTitle: TOPICS[7].sources[1].documentTitle,
    url: TOPICS[7].sources[1].url,
    sectionOrTopic: 'Leg elevation, left-lateral pregnancy posture, seated counter-pressure, gradual recovery',
    supportingGuidanceSummary:
      'Lay casualty flat on back and support elevated legs (or left side if pregnant); if unable to lie down when feeling faint, sit head lowered toward knees or cross and tense leg muscles; loosen tight collar, keep lying until steady, and do not pull straight upright or give fluids while drowsy.',
    accessDate: TOPICS[7].sources[1].accessDate,
  },
};

export function getProtocolSourceIdsForTopic(topicId: TopicId): readonly ProtocolSourceId[] {
  return Object.values(SOURCE_ATTRIBUTION_REGISTRY)
    .filter((entry) => entry.topicId === topicId)
    .map((entry) => entry.sourceId);
}

export function getProtocolSourceRecord(
  sourceId: ProtocolSourceId,
): SourceAttributionRecord | undefined {
  return SOURCE_ATTRIBUTION_REGISTRY[sourceId];
}
