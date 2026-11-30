import type { Locale, TopicId } from '../types/app.ts';

export type MediaReviewStatus = 'pending-medical-review' | 'reviewed';

export interface FirstAidMediaEntry {
  topicId: TopicId;
  stepId: string;
  imagePath: string;
  format: 'webp' | 'svg';
  width: number;
  height: number;
  medicalReviewStatus: MediaReviewStatus;
  sourceMatchNote: string;
  alt: Record<Locale, string>;
}

/**
 * Canonical ordered action-step identifiers matching actionSteps[0..N-1]
 * across EN, FR, and AR topic dictionaries.
 */
export const TOPIC_ACTION_STEP_IDS: Record<TopicId, readonly string[]> = {
  unresponsive: [
    'unresponsive:check-response',
    'unresponsive:airway-breathing',
    'unresponsive:recovery-position',
    'unresponsive:cpr-hand-placement',
    'unresponsive:cpr-compressions',
    'unresponsive:aed-pads',
  ],
  'severe-bleeding': [
    'severe-bleeding:expose-wound',
    'severe-bleeding:direct-pressure',
    'severe-bleeding:layer-dressings',
    'severe-bleeding:embedded-object',
    'severe-bleeding:tourniquet',
    'severe-bleeding:shock-position',
  ],
  choking: [
    'choking:mild-cough',
    'choking:adult-back-blows',
    'choking:adult-abdominal-thrusts',
    'choking:infant-back-blows',
    'choking:infant-chest-thrusts',
    'choking:unresponsive-collapse',
  ],
  burns: [
    'burns:isolate-hazard',
    'burns:cool-running-water',
    'burns:chemical-rinse',
    'burns:remove-jewelry',
    'burns:loose-cling-film',
    'burns:urgent-evaluation',
  ],
  'breathing-difficulty': [
    'breathing-difficulty:assess-call',
    'breathing-difficulty:upright-posture',
    'breathing-difficulty:calm-loosen',
    'breathing-difficulty:prescribed-inhaler',
    'breathing-difficulty:monitor-escalate',
  ],
  'chest-pain': [
    'chest-pain:call-speaker',
    'chest-pain:rest-seated',
    'chest-pain:angina-medication',
    'chest-pain:dispatcher-aspirin',
    'chest-pain:monitor-cpr-ready',
  ],
  'allergic-reaction': [
    'allergic-reaction:distinguish-signs',
    'allergic-reaction:autoinjector',
    'allergic-reaction:call-ems',
    'allergic-reaction:positioning',
    'allergic-reaction:remove-trigger-monitor',
    'allergic-reaction:mild-monitor',
  ],
  fainting: [
    'fainting:check-collapsed',
    'fainting:lie-flat-raise-legs',
    'fainting:head-between-knees',
    'fainting:loosen-check-injury',
    'fainting:gradual-recovery',
    'fainting:escalate-followup',
  ],
};

/**
 * Verified local first-aid educational illustrations keyed strictly by canonical stepId.
 * Complex multi-limb steps whose generation hit capacity limits or failed visual accuracy checks
 * (such as recovery-position and infant/adult choking) are intentionally omitted until generated and verified.
 */
export const FIRST_AID_MEDIA_MANIFEST: readonly FirstAidMediaEntry[] = [
  {
    topicId: 'unresponsive',
    stepId: 'unresponsive:check-response',
    imagePath: '/images/first-aid/unresponsive/check-response.webp',
    format: 'webp',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'AHA/IFRC responsiveness check: supine adult on flat ground with rescuer tapping shoulders and speaking.',
    alt: {
      en: 'Kneeling rescuer placing both hands gently on the shoulders of a person lying flat on their back to check responsiveness.',
      fr: 'Secouriste agenouillé posant les mains sur les épaules d’une personne allongée sur le dos pour vérifier sa réactivité.',
      ar: 'مسعف راكع يضع يديه بلطف على كتفي شخص مستلقٍ على ظهره للتحقق من الاستجابة.',
    },
  },
  {
    topicId: 'unresponsive',
    stepId: 'unresponsive:airway-breathing',
    imagePath: '/images/first-aid/unresponsive/airway-breathing.webp',
    format: 'webp',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'AHA/NHS head-tilt chin-lift with mouth/nose unobstructed and look-listen-feel toward chest.',
    alt: {
      en: 'Rescuer tilting head gently back with one palm on the forehead and two fingers under the bony chin while looking toward the chest for breathing.',
      fr: 'Secouriste basculant la tête en arrière avec une main sur le front et deux doigts sous le menton tout en observant la poitrine pour vérifier la respiration.',
      ar: 'مسعف يميل الرأس برفق إلى الخلف بيد على الجبهة وإصبعين تحت عظم الذقن مع مراقبة حركة الصدر لفحص التنفس.',
    },
  },
  {
    topicId: 'unresponsive',
    stepId: 'unresponsive:cpr-compressions',
    imagePath: '/images/first-aid/unresponsive/cpr-compressions.webp',
    format: 'webp',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'AHA Hands-Only CPR compression posture: shoulders vertically over locked arms, hands stacked at center of chest.',
    alt: {
      en: 'Kneeling rescuer with straight locked arms and shoulders directly above interlocked hands centered on the breastbone.',
      fr: 'Secouriste agenouillé avec bras tendus et épaules au-dessus des mains croisées au centre de la poitrine.',
      ar: 'مسعف راكع بذراعين مستقيمتين وكتفين عمودياً فوق اليدين المتشابكتين في منتصف الصدر.',
    },
  },
  {
    topicId: 'unresponsive',
    stepId: 'unresponsive:aed-pads',
    imagePath: '/images/first-aid/unresponsive/aed-pads.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'Schematic AHA/NHS AED pad placement: upper right chest below collarbone and lower left lateral chest below armpit.',
    alt: {
      en: 'Torso diagram showing two AED pads attached to a bare chest: one on the upper right side below the collarbone and one on the lower left side below the armpit.',
      fr: "Schéma du torse montrant deux électrodes de DAE posées : l'une en haut à droite sous la clavicule et l'autre en bas à gauche sous l'aisselle.",
      ar: 'رسم تخطيطي للصدر يوضح وضع قطبي جهاز الصدمات: الأول أعلى يمين الصدر تحت الترقوة والثاني أسفل يسار الصدر تحت الإبط.',
    },
  },
  {
    topicId: 'severe-bleeding',
    stepId: 'severe-bleeding:direct-pressure',
    imagePath: '/images/first-aid/severe-bleeding/direct-pressure.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'IFRC direct manual compression with clean dressing pressed firmly on bleeding site.',
    alt: {
      en: 'Diagram of a forearm resting flat with a gloved hand applying direct downward pressure onto a clean sterile dressing pad.',
      fr: "Schéma d'un avant-bras au repos sur lequel une main gantée applique une pression directe sur une compresse propre.",
      ar: 'رسم تخطيطي لساعد مستريح تضغط عليه يد مرتدية قفازاً ضغطاً مباشراً حازماً فوق ضمادة معقمة نظيفة.',
    },
  },
  {
    topicId: 'severe-bleeding',
    stepId: 'severe-bleeding:layer-dressings',
    imagePath: '/images/first-aid/severe-bleeding/layer-dressings.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'NHS/IFRC dressing stacking rule: keep original dressing in place and add new clean dressing directly on top.',
    alt: {
      en: 'Diagram showing a fresh sterile pad stacked directly on top of the original blood-soaked dressing while continuing firm pressure.',
      fr: "Schéma montrant une seconde compresse propre posée directement par-dessus le premier pansement sans le retirer tout en maintenant la pression.",
      ar: 'رسم يوضح وضع ضمادة معقمة جديدة مباشرة فوق الضمادة الأولى المشبعة دون إزالتها مع استمرار الضغط الثابت.',
    },
  },
  {
    topicId: 'severe-bleeding',
    stepId: 'severe-bleeding:embedded-object',
    imagePath: '/images/first-aid/severe-bleeding/embedded-object.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'IFRC/NHS embedded object care: leave object untouched and stabilize with rolled gauze bolsters pressed around both sides.',
    alt: {
      en: 'Diagram of two rolled gauze pads supporting both sides of an undisturbed embedded object while hands press around the pads without touching the object.',
      fr: "Schéma montrant deux compresses roulées placées de part et d'autre d'un objet planté laissé en place, avec appui autour sans toucher l'objet.",
      ar: 'رسم يوضح وضع لفافتي شاش على جانبي جسم عالق متروك في مكانه مع الضغط حول الجانبين دون لمس الجسم نفسه.',
    },
  },
  {
    topicId: 'burns',
    stepId: 'burns:cool-running-water',
    imagePath: '/images/first-aid/burns/cool-running-water.webp',
    format: 'webp',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'NHS/IFRC thermal burn cooling under cool running tap water.',
    alt: {
      en: 'Adult forearm and hand held steadily under cool running tap water over a plain sink.',
      fr: "Avant-bras et main maintenus calmement sous un filet d'eau courante fraîche au-dessus d'un évier.",
      ar: 'ساعد ويد شخص بالغ موضوعان بهدوء تحت ماء جارٍ بارد من الصنبور فوق حوض.',
    },
  },
  {
    topicId: 'burns',
    stepId: 'burns:chemical-rinse',
    imagePath: '/images/first-aid/burns/chemical-rinse.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'IFRC chemical rinse direction: forearm tilted downward so runoff drains away from uninjured skin.',
    alt: {
      en: 'Diagram of a forearm tilted downward into a sink while running water flushes the skin so runoff drains away from uninjured areas.',
      fr: "Schéma d'un avant-bras incliné vers le bas sous l'eau courante pour évacuer le ruissellement loin de la peau saine.",
      ar: 'رسم يوضح إمالة الساعد للأسفل تحت ماء جارٍ بحيث ينصرف الماء بعيداً عن الجلد السليم.',
    },
  },
  {
    topicId: 'burns',
    stepId: 'burns:loose-cling-film',
    imagePath: '/images/first-aid/burns/loose-cling-film.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'NHS cling film placement: laid flat loosely lengthwise over forearm without wrapping tightly around limb.',
    alt: {
      en: 'Diagram showing a clean sheet of clear cling film laid flat and loosely over a cooled forearm rather than wrapped tightly around it.',
      fr: "Schéma montrant un film alimentaire propre posé à plat et sans serrer sur l'avant-bras refroidi.",
      ar: 'رسم يوضح وضع غلاف بلاستيكي نظيف مسطحاً وبشكل فضفاض فوق الساعد دون لفه بإحكام حول الطرف.',
    },
  },
  {
    topicId: 'breathing-difficulty',
    stepId: 'breathing-difficulty:upright-posture',
    imagePath: '/images/first-aid/breathing-difficulty/upright-posture.webp',
    format: 'webp',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'NHS/IFRC upright breathing posture: seated upright leaning slightly forward with arms resting on thighs.',
    alt: {
      en: 'Adult seated upright on a chair leaning slightly forward with forearms resting comfortably on their thighs to ease breathing.',
      fr: 'Adulte assis droit sur une chaise, légèrement penché en avant avec les avant-bras appuyés sur les cuisses pour faciliter la respiration.',
      ar: 'شخص بالغ جالس باستقامة على كرسي ومائل قليلاً للأمام مع إسناد الساعدين على الفخذين لتسهيل التنفس.',
    },
  },
  {
    topicId: 'chest-pain',
    stepId: 'chest-pain:rest-seated',
    imagePath: '/images/first-aid/chest-pain/rest-seated.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'NHS/IFRC supported semi-seated cardiac rest position with back/head propped and knees bent.',
    alt: {
      en: 'Diagram of an adult resting calmly in a semi-seated position with back and head supported by a cushion and knees bent over a support.',
      fr: "Schéma d'un adulte au repos en position demi-assise avec le dos calé et les genoux fléchis soutenus.",
      ar: 'رسم يوضح جلوس مصاب في وضعية نصف جالسة مريحة مع إسناد الظهر والرأس وثني الركبتين.',
    },
  },
  {
    topicId: 'allergic-reaction',
    stepId: 'allergic-reaction:autoinjector',
    imagePath: '/images/first-aid/allergic-reaction/autoinjector.svg',
    format: 'svg',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'NHS/IFRC prescribed adrenaline auto-injector site: pressed perpendicularly at 90 degrees against outer mid-thigh.',
    alt: {
      en: 'Diagram showing an unlabeled auto-injector held firmly at a 90-degree angle against the outer middle section of the thigh.',
      fr: "Schéma montrant un auto-injecteur maintenu fermement à angle droit (90 degrés) contre la face externe du milieu de la cuisse.",
      ar: 'رسم يوضح إمساك حاقن ذاتي بزاوية قائمة 90 درجة مباشرة على الجانب الخارجي لمنتصف الفخذ.',
    },
  },
  {
    topicId: 'fainting',
    stepId: 'fainting:lie-flat-raise-legs',
    imagePath: '/images/first-aid/fainting/lie-flat-raise-legs.webp',
    format: 'webp',
    width: 720,
    height: 540,
    medicalReviewStatus: 'pending-medical-review',
    sourceMatchNote: 'NHS/IFRC supine fainting recovery posture with legs raised and supported.',
    alt: {
      en: 'Adult lying flat on their back while a kneeling helper gently supports both legs raised comfortably.',
      fr: 'Personne allongée à plat sur le dos tandis qu’un aidant agenouillé soutient ses jambes surélevées.',
      ar: 'شخص مستلقٍ على ظهره بينما يسند مساعد راكع كلتا ساقيه مرفوعتين برفق.',
    },
  },
];

const MEDIA_BY_STEP_ID = new Map<string, FirstAidMediaEntry>(
  FIRST_AID_MEDIA_MANIFEST.map((entry) => [entry.stepId, entry]),
);

export function getCanonicalActionStepId(topicId: TopicId, stepIndex: number): string {
  return TOPIC_ACTION_STEP_IDS[topicId][stepIndex] ?? `${topicId}:step-${stepIndex + 1}`;
}

export function getActionStepMedia(
  topicId: TopicId,
  stepIndex: number,
): FirstAidMediaEntry | null {
  const stepId = getCanonicalActionStepId(topicId, stepIndex);
  return MEDIA_BY_STEP_ID.get(stepId) ?? null;
}
