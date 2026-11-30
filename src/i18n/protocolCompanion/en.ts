import type { ProtocolGraphLocaleBundle } from './types.ts';

export const protocolGraphEn: ProtocolGraphLocaleBundle = {
  unknownKeys: {
    'scene-safety': 'Scene safety status unconfirmed',
    responsiveness: 'Responsiveness status uncertain',
    'normal-breathing': 'Normal breathing status unconfirmed',
    'spinal-injury-suspicion': 'Possible spinal injury status unconfirmed',
    'aed-availability': 'AED availability unconfirmed',
    'ems-call-status': 'Emergency services contact status uncertain',
    'embedded-object-status': 'Embedded object presence in wound unconfirmed',
    'tourniquet-eligibility': 'Limb bleeding control or tourniquet need unconfirmed',
    'shock-progression': 'Shock warning signs status unconfirmed',
    'choking-severity': 'Choking severity or cough effectiveness uncertain',
    'choking-age-band': 'Age group or pregnancy status uncertain',
    'choking-clearance': 'Airway clearance status after choking maneuvers unconfirmed',
    'burn-cause': 'Burn cause unconfirmed',
    'electrical-power-off': 'Electrical power shutoff unconfirmed',
    'electrical-responsiveness': 'Responsiveness and breathing after electrical shock unconfirmed',
    'burn-severity-extent': 'Burn depth, extent, or airway involvement unconfirmed',
    'chemical-or-voltage-name': 'Chemical agent identity or exposure duration unconfirmed',
    'high-risk-burn-criteria': 'High-risk burn evaluation criteria unconfirmed',
    'breathing-cause': 'Acute breathlessness cause unknown',
    'prescribed-inhaler-status': 'Availability of own prescribed reliever inhaler uncertain',
    'ems-call-confirmed': 'Whether EMS was already contacted unconfirmed',
    'angina-medication-status': 'Prescribed angina medication status uncertain',
    'aspirin-status': 'Dispatcher guidance or contraindications for aspirin unconfirmed',
    'chest-pain-progression': 'Chest pain or breathlessness progression uncertain',
    'anaphylaxis-signs': 'Throat swelling, breathing, or systemic anaphylaxis signs uncertain',
    'autoinjector-status': 'Availability of prescribed adrenaline auto-injector uncertain',
    'safe-posture-priority': 'Safe posture priority (breathing distress vs faintness) uncertain',
    'anaphylaxis-progression': 'Symptom improvement after anaphylaxis care uncertain',
    'fall-head-injury': 'Fall or head injury status unconfirmed',
    'prefaint-posture': 'Safest pre-faint resting position uncertain',
    'recovery-duration-and-redflags': 'Full recovery under 1 minute or red-flag status uncertain',
  },
  limitationNotices: {
    pendingReview:
      'Additional specialized first-aid steps on this specific branch await qualified clinical review. Follow the source-supported fallback instructions and contact local emergency services.',
    unresolvedPendingReview:
      'Specific follow-up maneuvers on this branch are not clinically authored yet and remain safely stopped. Follow the verified safety instructions below and contact local emergency services.',
  },
  rules: {
    'unresponsive:conflict:no-downgrade-during-arrest':
      'Abnormal breathing was recorded, so do not mark the person stable without reconfirming normal breathing.',
    'unresponsive:rule:abnormal-breathing-cpr':
      'Unresponsive state with abnormal or absent breathing triggers urgent EMS escalation and CPR immediately.',
    'severe-bleeding:conflict:tourniquet-recheck':
      'Urgent escalation remains active because unresponsive status was previously recorded.',
    'severe-bleeding:rule:unresponsive-redirect':
      'Loss of consciousness during severe bleeding routes immediately to the Unresponsive and CPR protocol.',
    'choking:conflict:infant-adult-mismatch':
      'An infant under 1 year cannot be routed to adult abdominal thrusts; reconfirm age safely.',
    'choking:rule:unresponsive-cpr':
      'Collapse or unresponsiveness during choking routes immediately to the Unresponsive and CPR protocol.',
    'burns:conflict:power-not-off-proceed':
      'Do not proceed as safe while an electrical scene safety flag remains unconfirmed.',
    'burns:rule:chemical-or-electrical-urgent':
      'Chemical, electrical, airway, or unresponsive burn signs keep urgent EMS escalation active.',
    'breathing:conflict:stay-urgent-on-cyanosis':
      'Urgent EMS escalation remains active after abnormal breathing signs were reported.',
    'breathing:rule:abnormal-or-no-inhaler':
      'Abnormal breathing or missing reliever enforces immediate EMS escalation.',
    'chest-pain:conflict:unresponsive-collapse':
      'A casualty who collapsed during chest pain cannot be treated as stably waiting.',
    'chest-pain:rule:always-urgent':
      'Suspected cardiac chest pain stays urgently escalated even if discomfort temporarily eases.',
    'allergic-reaction:conflict:no-downgrade-to-mild':
      'Once anaphylaxis warning signs appear, do not downgrade care to mild localized skin hives.',
    'allergic-reaction:rule:anaphylaxis-ems-lock':
      'Suspected anaphylaxis keeps urgent EMS escalation active even if symptoms improve after adrenaline.',
    'fainting:conflict:head-trauma-no-leg-lift':
      'Urgent medical evaluation remains active because fall injury or red-flag signs were reported.',
    'fainting:rule:unresponsive-cpr':
      'Unresponsiveness or abnormal breathing redirects immediately to the Unresponsive and CPR protocol.',
  },
  nodes: {
    // 1. unresponsive (13 nodes)
    'unresponsive:node:safety-call': {
      title: 'Scene safety and immediate emergency readiness',
      instructionText:
        'Ensure the area is safe first (traffic, electricity, fire, falling hazards) before approaching.',
      rationaleText:
        'Rescuer safety prevents multiple casualties and allows uninterrupted care.',
      questionPrompt: 'Is the area safe for you to approach the person?',
      options: {
        'unresponsive:opt:scene-safe-yes': { label: 'Yes, area is safe' },
        'unresponsive:opt:scene-hazard-present': { label: 'No, immediate hazard present' },
        'unresponsive:opt:scene-safe-unsure': {
          label: 'Unsure about hazards',
          uncertaintyNote:
            'Do not enter an unverified hazardous scene; stay clear and call EMS.',
        },
      },
    },
    'unresponsive:node:check-response': {
      title: 'Check responsiveness',
      instructionText:
        'Tap the person firmly on the shoulders and shout loudly to check for any response.',
      rationaleText:
        'Checking voice and touch quickly identifies unresponsiveness so emergency services are called without delay.',
      questionPrompt: 'Does the person respond to your loud voice and firm shoulder tap?',
      options: {
        'unresponsive:opt:no-response': { label: 'No response (unresponsive)' },
        'unresponsive:opt:responds-alert': { label: 'Yes, wakes up or responds' },
        'unresponsive:opt:response-unsure': {
          label: 'Unsure if responding',
          uncertaintyNote:
            'Treat unclear responsiveness safely by opening airway and checking breathing immediately.',
        },
      },
    },
    'unresponsive:node:airway-breathing': {
      title: 'Open airway and check normal breathing',
      instructionText:
        'Call local emergency services on speaker, send for an AED, open the airway via head-tilt chin-lift, and look, listen, and feel for normal breathing for no more than 10 seconds. Infrequent gasps are not normal breathing.',
      rationaleText:
        'Confirming normal vs absent or agonal breathing within 10 seconds determines whether recovery position or immediate chest compressions are needed.',
      questionPrompt: 'Is the person breathing normally (steady regular breaths, not gasping)?',
      suggestedTimerLabel: 'Check for up to 10 seconds',
      options: {
        'unresponsive:opt:breathing-normal': { label: 'Yes, breathing normally' },
        'unresponsive:opt:breathing-abnormal-gasps': { label: 'No breathing or only gasping' },
        'unresponsive:opt:breathing-unsure': {
          label: 'Unsure if breathing is normal',
          uncertaintyNote:
            'If uncertain whether breathing is normal, start chest compressions immediately.',
        },
      },
    },
    'unresponsive:node:spinal-screen': {
      title: 'Check for suspected spinal injury before turning',
      instructionText:
        'Confirm no spinal injury is suspected before moving an unresponsive person who is breathing normally onto their side in the recovery position.',
      rationaleText:
        'IFRC guidance limits placing the person in the recovery position to situations with no suspected spinal injury.',
      questionPrompt: 'Is a spinal injury suspected?',
      options: {
        'unresponsive:opt:no-spinal-suspected': { label: 'No spinal injury suspected' },
        'unresponsive:opt:spinal-suspected': { label: 'Yes, spinal injury suspected' },
        'unresponsive:opt:spinal-unsure': {
          label: 'Unsure about spinal injury',
          uncertaintyNote:
            'Do not assume spinal clearance when uncertain; keep EMS on speakerphone for guidance.',
        },
      },
    },
    'unresponsive:node:recovery-position': {
      title: 'Place in recovery position and monitor',
      instructionText:
        'Place the person on their side in the recovery position with the airway tilted open, keep EMS on speaker, and monitor breathing continuously.',
      rationaleText:
        'Side positioning helps prevent the tongue or fluids from blocking the airway while awaiting responders.',
      questionPrompt: 'Have you placed them in the recovery position?',
      options: {
        'unresponsive:opt:recovery-done': { label: 'Done, now monitoring breathing' },
        'unresponsive:opt:recovery-breathing-stopped': {
          label: 'Breathing stopped while turning',
        },
      },
    },
    'unresponsive:node:monitor-airway-in-place': {
      title: 'Monitor airway closely without unnecessary movement',
      instructionText:
        'Keep the person still while maintaining an open airway and monitoring breathing continuously until emergency responders or dispatcher guidance arrives.',
      rationaleText:
        'Minimizes spine motion when injury is possible unless airway compromise forces careful turning.',
      questionPrompt: 'Continue monitoring airway and breathing status:',
      blockedSafeGuidance:
        'If spinal injury is suspected, do not move the person into the recovery position (IFRC guidance limits turning to cases with no suspected spinal injury). Keep local emergency services on speakerphone immediately and watch breathing closely. Dedicated spinal-airway handling instructions await clinical review.',
      options: {
        'unresponsive:opt:in-place-monitoring': { label: 'Proceed to breathing reassessment' },
        'unresponsive:opt:in-place-stopped-breathing': {
          label: 'Breathing stopped or only gasping',
        },
      },
    },
    'unresponsive:node:reassess-recovery': {
      title: 'Reassess breathing while awaiting responders',
      instructionText:
        'Monitor breathing continuously while waiting. An unresponsive person can stop breathing normally at any moment.',
      rationaleText: 'Immediate detection of respiratory arrest enables rapid CPR.',
      questionPrompt: 'What do you observe right now?',
      options: {
        'unresponsive:opt:recovery-still-normal': {
          label: 'Still breathing normally, EMS en route',
        },
        'unresponsive:opt:recovery-worsened': { label: 'Stopped breathing or gasping only' },
        'unresponsive:opt:recovery-recheck-unsure': {
          label: 'Unsure if still breathing normally',
          uncertaintyNote:
            'Re-check normal breathing within 10 seconds or start CPR immediately.',
        },
      },
    },
    'unresponsive:node:cpr-compressions': {
      title: 'Start chest compressions on firm flat surface',
      instructionText:
        'Lay the person flat on their back on a firm surface, ensure local emergency services are called, place hands centered on the chest, and push hard and fast at 100 to 120 compressions per minute to 5 to 6 cm depth with full recoil (give 2 breaths per 30 compressions only if trained and willing).',
      rationaleText:
        'Continuous compressions keep vital blood flowing to the heart and brain until an AED or paramedics arrive.',
      questionPrompt: 'Is an AED available nearby or arriving right now?',
      options: {
        'unresponsive:opt:aed-arrived': { label: 'Yes, AED is here now' },
        'unresponsive:opt:no-aed-continuing': { label: 'No AED yet, continuing compressions' },
        'unresponsive:opt:aed-status-unsure': {
          label: 'Unsure if AED is coming',
          uncertaintyNote:
            'Keep compressions uninterrupted while another bystander checks for an AED.',
        },
      },
    },
    'unresponsive:node:aed-pads': {
      title: 'Turn on AED and apply chest pads',
      instructionText:
        'Switch on the AED, apply pads to a bare dry chest as shown, stand completely clear during analysis, deliver shock only if advised, and resume compressions immediately afterward.',
      rationaleText:
        'Early defibrillation paired with uninterrupted compressions gives the highest survival chance.',
      questionPrompt: 'Follow AED voice prompts and resume compressions immediately:',
      options: {
        'unresponsive:opt:aed-cycle-resumed': { label: 'AED used, CPR resumed' },
      },
    },
    'unresponsive:node:reassess-cpr': {
      title: 'Continue CPR cycle until handover or clear signs of life',
      instructionText:
        'Do not pause compressions unnecessarily for more than 10 seconds unless prompted by an AED or clear normal breathing resumes.',
      rationaleText:
        'Continuous compressions keep vital circulation flowing until emergency professionals take over or normal breathing resumes.',
      questionPrompt: 'What is happening now?',
      options: {
        'unresponsive:opt:cpr-still-continuing': {
          label: 'Continuing CPR or following AED prompts',
        },
        'unresponsive:opt:signs-of-life-returned': {
          label: 'Clear signs of life and normal breathing returned',
        },
        'unresponsive:opt:ems-taking-over': { label: 'Emergency medical team taking over' },
        'unresponsive:opt:cpr-outcome-unsure': {
          label: 'Unsure if breathing resumed',
          uncertaintyNote:
            'If unsure whether normal breathing resumed, continue CPR until responders take over.',
        },
      },
    },
    'unresponsive:node:escalate-call': {
      title: 'Keep safe and escalate to emergency services immediately',
      instructionText:
        'Do not enter an unsafe area. Call your local emergency number immediately and report the exact hazard and person status.',
      rationaleText: 'Professional rescue equipment is required when the scene has active hazards.',
      options: {},
    },
    'unresponsive:node:conscious-redirect': {
      title: 'Person is responsive',
      instructionText:
        'Keep the person comfortable, monitor closely for dizziness or chest pain, and seek medical evaluation.',
      rationaleText:
        'A responsive person does not require CPR, though underlying collapse causes still need checking.',
      blockedSafeGuidance:
        'The person responded, so unresponsive CPR instructions do not apply. Stay with them, call local emergency services if serious danger signs appear or responsiveness drops, and seek medical assessment. Detailed conscious follow-up branching awaits clinical review.',
      options: {},
    },
    'unresponsive:node:handover-ready': {
      title: 'Ready for responder handover',
      instructionText:
        'Share exact breathing checks, whether CPR or an AED was used, and keep monitoring until responders assume care.',
      rationaleText: 'Structured chronology saves critical emergency room decision time.',
      options: {},
    },

    // 2. severe-bleeding (10 nodes)
    'severe-bleeding:node:safety-call': {
      title: 'Check safety and call emergency services immediately',
      instructionText:
        'Check scene safety first. Severe external bleeding is life-threatening. Call local emergency services on speakerphone and use disposable gloves if immediately available without delaying pressure.',
      rationaleText:
        'Rapid emergency activation plus barrier protection starts control without delay.',
      questionPrompt: 'Is the scene safe and are emergency services contacted or being called?',
      options: {
        'severe-bleeding:opt:safe-ems-started': {
          label: 'Scene safe, proceeding to expose wound',
        },
        'severe-bleeding:opt:unsure-safety': {
          label: 'Unsure about safety or EMS not reached yet',
          uncertaintyNote:
            'Keep calling local emergency services on speaker while proceeding only if safe.',
        },
      },
    },
    'severe-bleeding:node:expose-check-object': {
      title: 'Expose the wound and check for embedded objects',
      instructionText:
        'Cut or part clothing around the wound quickly to see the bleeding source clearly, and check whether any object is embedded inside it.',
      rationaleText:
        'Direct pressure over an embedded object drives it deeper; embedded wounds require surrounding stabilization.',
      questionPrompt: 'Is there an object embedded (stuck) inside the wound?',
      options: {
        'severe-bleeding:opt:object-present': { label: 'Yes, an object is stuck in the wound' },
        'severe-bleeding:opt:no-embedded-object': { label: 'No embedded object seen' },
        'severe-bleeding:opt:object-unsure': {
          label: 'Unsure (hard to see clearly)',
          uncertaintyNote:
            'Avoid pressing directly onto the center until sure nothing is embedded; pad safely around edges.',
        },
      },
    },
    'severe-bleeding:node:embedded-object': {
      title: 'Leave embedded object in place and stabilize around both sides',
      instructionText:
        'Do not pull the object out. Apply firm pressure around both sides of the object and pad around it with dressings to stabilize it.',
      rationaleText:
        'An embedded object may be plugging a damaged blood vessel; pulling it worsens bleeding.',
      questionPrompt:
        'Have you padded and applied firm pressure around both sides without removing it?',
      options: {
        'severe-bleeding:opt:embedded-stabilized-done': {
          label: 'Done, stabilized around object',
        },
      },
    },
    'severe-bleeding:node:direct-pressure': {
      title: 'Apply firm continuous direct pressure',
      instructionText:
        'Press firmly and continuously directly on the wound using a sterile dressing, clean cloth, or gloved hand.',
      rationaleText:
        'Direct compression is the primary life-saving step to stop external blood loss.',
      questionPrompt:
        'While maintaining firm direct pressure, is blood soaking through the dressing?',
      options: {
        'severe-bleeding:opt:bleeding-controlled': {
          label: 'No, bleeding appears slowed or controlled',
        },
        'severe-bleeding:opt:blood-soaking-through': {
          label: 'Yes, blood is soaking through quickly',
        },
        'severe-bleeding:opt:control-unsure': {
          label: 'Unsure if controlled',
          uncertaintyNote:
            'Do not lift the dressing to check; stack another pad cleanly if blood seeps through.',
        },
      },
    },
    'severe-bleeding:node:layer-dressings': {
      title: 'Stack new dressings without lifting the first pad',
      instructionText:
        'Leave the original dressing in place and layer fresh clean pads firmly on top while maintaining continuous direct pressure.',
      rationaleText:
        'Removing soaked dressings disrupts early clot formation and restarts heavy bleeding.',
      questionPrompt:
        'Is life-threatening bleeding on a limb still uncontrolled despite firm layered pressure?',
      options: {
        'severe-bleeding:opt:uncontrolled-limb': {
          label: 'Yes, severe arm or leg bleeding still uncontrolled',
        },
        'severe-bleeding:opt:torso-neck-groin': {
          label: 'Bleeding is on torso, neck, or groin (not a limb)',
        },
        'severe-bleeding:opt:layered-controlled': {
          label: 'Layered pressure slowed the bleeding',
        },
        'severe-bleeding:opt:limb-check-unsure': {
          label: 'Unsure if tourniquet applies',
          uncertaintyNote:
            'Maintain firm continuous layered direct pressure, stay on speakerphone with EMS dispatchers, and monitor shock signs.',
        },
      },
    },
    'severe-bleeding:node:tourniquet': {
      title: 'Apply manufactured limb tourniquet and record time',
      instructionText:
        'Apply a manufactured tourniquet above the bleeding site (or hemostatic dressing with pressure) strictly following device instructions, and record the exact time applied.',
      rationaleText:
        'Manufactured tourniquets stop uncontrollable arterial limb hemorrhage; application time guides hospital care.',
      questionPrompt:
        'Keep the tourniquet visible with application time logged and proceed to shock care:',
      blockedSafeGuidance:
        'Keep firm, continuous direct manual pressure on the wound and stack fresh pads cleanly without lifting blood-soaked dressings. Do not tie narrow wires, cords, or improvised belts, and stay on speakerphone with emergency services immediately. Step-by-step manufactured tourniquet instructions await clinical review.',
      options: {
        'severe-bleeding:opt:tourniquet-logged': { label: 'Done, proceed to shock positioning' },
      },
    },
    'severe-bleeding:node:non-limb-sustained-pressure': {
      title: 'Maintain continuous firm direct pressure on non-limb site',
      instructionText:
        'Maintain continuous firm direct manual pressure (do not tie narrow wires, cords, or improvised belts) while updating emergency dispatchers.',
      rationaleText:
        'Tourniquets cannot be placed on torso, neck, or groin wounds; uninterrupted manual pressure stays vital.',
      questionPrompt: 'Continue firm manual pressure and monitor for shock:',
      blockedSafeGuidance:
        'Maintain continuous firm direct manual pressure over layered pads without lifting soaked dressings, do not use finger pressure points or narrow wires, cords, or belts, and keep local emergency services on speakerphone immediately. Non-limb junctional wound-packing details await clinical review.',
      options: {
        'severe-bleeding:opt:non-limb-proceed-shock': {
          label: 'Continuing firm pressure, check shock care',
        },
      },
    },
    'severe-bleeding:node:shock-care': {
      title: 'Treat for shock and keep warm',
      instructionText:
        'Help the person lie flat, cover them to prevent heat loss, and continuously monitor responsiveness and breathing until emergency clinicians take over.',
      rationaleText: 'Significant blood loss rapidly causes hypovolemic shock and hypothermia.',
      questionPrompt: 'How is the person responding while awaiting emergency responders?',
      options: {
        'severe-bleeding:opt:stable-waiting-ems': {
          label: 'Awake and breathing steadily, pressure held',
        },
        'severe-bleeding:opt:worsened-shock-signs': {
          label: 'Growing pale, cold, dizzy, or bleeding restarted',
        },
        'severe-bleeding:opt:collapsed-unresponsive': {
          label: 'Became unresponsive or stopped breathing normally',
        },
        'severe-bleeding:opt:shock-unsure': {
          label: 'Unsure about shock signs',
          uncertaintyNote:
            'Keep casualty flat and warm, hold pressure continuously, and update dispatchers.',
        },
      },
    },
    'severe-bleeding:node:escalate-unresponsive': {
      title: 'Switch immediately to Unresponsive and CPR protocol',
      instructionText:
        'If the person loses consciousness and stops breathing normally, open the airway check and begin CPR immediately while alerting EMS.',
      rationaleText: 'Cardiopulmonary arrest takes priority alongside bleeding control.',
      options: {},
    },
    'severe-bleeding:node:handover-ready': {
      title: 'Maintain control until clinical handover',
      instructionText:
        'Keep direct pressure or visible tourniquet (with exact application time) in place until paramedics take over.',
      rationaleText:
        'Releasing wound compression before hospital care can trigger severe re-bleeding.',
      options: {},
    },

    // 3. choking (11 nodes)
    'choking:node:severity-check': {
      title: 'Distinguish mild vs severe airway obstruction',
      instructionText:
        'Check whether the person can cough forcefully, speak, cry, or breathe (mild) versus unable to make a sound, cough effectively, or breathe (severe).',
      rationaleText:
        'Strong coughing is the safest airway clearance mechanism; physical thrusts apply only to severe obstruction.',
      questionPrompt: 'Can the person cough strongly, speak, or breathe right now?',
      options: {
        'choking:opt:mild-can-cough': { label: 'Yes, strong cough or able to speak' },
        'choking:opt:severe-silent-cannot-breathe': {
          label: 'No, silent cough or unable to speak or breathe',
        },
        'choking:opt:already-unresponsive': { label: 'Person is unresponsive or collapsed' },
        'choking:opt:severity-unsure': {
          label: 'Unsure if choking is severe',
          uncertaintyNote:
            'If unable to confirm effective breathing or coughing, alert EMS and verify age group safely.',
        },
      },
    },
    'choking:node:mild-cough': {
      title: 'Encourage continued strong coughing',
      instructionText:
        'Encourage the person to keep coughing forcefully. Do not slap their back or perform blind finger sweeps while they cough effectively, and stay beside them closely.',
      rationaleText: 'Interfering with an effective cough can worsen obstruction.',
      questionPrompt: 'How did the person respond to coughing?',
      options: {
        'choking:opt:mild-cleared': { label: 'Object expelled, breathing comfortably now' },
        'choking:opt:mild-became-severe': {
          label: 'Cough became weak or silent, or breathing stopped',
        },
        'choking:opt:mild-continuing': { label: 'Still coughing strongly' },
        'choking:opt:mild-unsure': {
          label: 'Unsure if airway is clearing',
          uncertaintyNote:
            'If unsure whether cough stays effective, verify age group and keep EMS ready.',
        },
      },
    },
    'choking:node:age-and-pregnancy': {
      title: 'Select age group before choking maneuvers',
      instructionText:
        'Call local emergency services immediately on severe choking and follow the strictly age-appropriate technique.',
      rationaleText:
        'Abdominal thrusts must NEVER be performed on an infant under 1 year old or a pregnant individual.',
      questionPrompt: 'Who needs choking help?',
      options: {
        'choking:opt:adult-or-child-over-1': {
          label: 'Adult or child over 1 year (not pregnant)',
        },
        'choking:opt:pregnant-individual': { label: 'Pregnant individual (over 1 year)' },
        'choking:opt:infant-under-1': { label: 'Infant under 1 year old' },
        'choking:opt:age-unsure': {
          label: 'Unsure about age or pregnancy',
          uncertaintyNote:
            'Never guess abdominal thrusts when age under 1 year or pregnancy cannot be excluded.',
        },
      },
    },
    'choking:node:adult-back-blows': {
      title: 'Adults and children over 1 year: up to 5 sharp back blows',
      instructionText:
        'Stand behind to the side, support the chest, lean the person well forward, and give up to 5 sharp back blows between the shoulder blades with the heel of your hand, checking after each blow.',
      rationaleText: 'Checking after each blow stops maneuvers immediately once cleared.',
      questionPrompt: 'Did back blows clear the object?',
      options: {
        'choking:opt:adult-blows-cleared': { label: 'Yes, object cleared and breathing returned' },
        'choking:opt:adult-blows-failed': { label: 'No, still blocked after 5 back blows' },
        'choking:opt:adult-collapsed-during-blows': { label: 'Collapsed or became unresponsive' },
        'choking:opt:adult-blows-unsure': {
          label: 'Unsure if airway is cleared',
          uncertaintyNote:
            'If unsure whether normal breathing returned in a non-pregnant adult or child over 1 year, call EMS immediately and proceed to up to 5 abdominal thrusts.',
        },
      },
    },
    'choking:node:adult-abdominal-thrusts': {
      title: 'Adults and children over 1 year: up to 5 abdominal thrusts',
      instructionText:
        'Place your clenched fist just above the navel and below the breastbone, pull sharply inward and upward up to 5 times, and ensure EMS is called immediately if not cleared after one cycle.',
      rationaleText:
        'Alternating 5 back blows and 5 abdominal thrusts maximizes clearance pressure safely for people over 1 year who are not pregnant.',
      questionPrompt: 'What happened after abdominal thrusts?',
      options: {
        'choking:opt:adult-thrusts-cleared': {
          label: 'Yes, object cleared (needs medical check)',
        },
        'choking:opt:adult-still-choking-repeat': {
          label: 'Still choked, alternating back to 5 back blows',
        },
        'choking:opt:adult-thrusts-collapsed': {
          label: 'Became unresponsive and stopped breathing',
        },
        'choking:opt:adult-thrusts-unsure': {
          label: 'Unsure if breathing returned',
          uncertaintyNote:
            'Ensure emergency services are called immediately and alternate back to up to 5 back blows while checking closely for collapse.',
        },
      },
    },
    'choking:node:infant-back-blows': {
      title: 'Infants under 1 year: up to 5 back blows (NEVER abdominal thrusts)',
      instructionText:
        'Lay the infant face-down along your forearm or thigh supporting the head and jaw lower than the chest, and deliver up to 5 firm back blows between the shoulder blades.',
      rationaleText: 'Abdominal thrusts risk severe internal organ injury in infants under 1 year.',
      questionPrompt: 'Did back blows clear the infant airway?',
      options: {
        'choking:opt:infant-blows-cleared': {
          label: 'Yes, cleared and crying or breathing normally',
        },
        'choking:opt:infant-blows-failed': { label: 'No, still blocked after 5 back blows' },
        'choking:opt:infant-collapsed-during-blows': { label: 'Infant went limp or unresponsive' },
        'choking:opt:infant-blows-unsure': {
          label: 'Unsure if infant airway cleared',
          uncertaintyNote:
            'Never use abdominal thrusts on an infant under 1 year; keep EMS called and proceed to up to 5 two-finger chest thrusts.',
        },
      },
    },
    'choking:node:infant-chest-thrusts': {
      title: 'Infants under 1 year: up to 5 chest thrusts',
      instructionText:
        'Turn the infant face-up along your forearm or thigh with head lower than the body, place 2 fingers in the center of the chest just below the nipple line, and give up to 5 chest thrusts.',
      rationaleText:
        'Alternating 5 back blows and 5 chest thrusts clears infant airways without abdominal organ trauma.',
      questionPrompt: 'What happened after 5 infant chest thrusts?',
      options: {
        'choking:opt:infant-thrusts-cleared': {
          label: 'Yes, object expelled (needs medical evaluation)',
        },
        'choking:opt:infant-still-choking-repeat': {
          label: 'Still blocked, alternating back to 5 back blows',
        },
        'choking:opt:infant-thrusts-collapsed': {
          label: 'Became unresponsive or stopped breathing',
        },
        'choking:opt:infant-thrusts-unsure': {
          label: 'Unsure if infant is breathing normally',
          uncertaintyNote:
            'Never use abdominal thrusts; keep EMS called and alternate safely back to up to 5 infant back blows while checking responsiveness.',
        },
      },
    },
    'choking:node:pregnant-safety-stop': {
      title: 'Pregnancy safety rule: no abdominal thrusts',
      instructionText:
        'Never perform abdominal thrusts on a pregnant individual. Call local emergency services immediately on speakerphone, and start CPR if they become unresponsive and stop breathing normally.',
      rationaleText:
        'Existing sourced content forbids abdominal thrusts in pregnancy; dedicated chest-thrust placement text awaits clinical review.',
      blockedSafeGuidance:
        'Never perform abdominal thrusts on a pregnant individual. Call local emergency services immediately on speakerphone, and begin CPR immediately if the person becomes unresponsive and stops breathing normally. Specific pregnancy chest-thrust instructions remain unresolved pending clinical review.',
      options: {},
    },
    'choking:node:escalate-unknown-age': {
      title: 'Call emergency services to confirm safe technique',
      instructionText:
        'Call local emergency services on speakerphone immediately. Never apply abdominal thrusts if age under 1 year or pregnancy cannot be excluded.',
      rationaleText:
        'Prevents dangerous abdominal thrusts on infants or pregnant casualties when context is unknown.',
      options: {},
    },
    'choking:node:collapse-cpr': {
      title: 'Collapse: call EMS and begin CPR',
      instructionText:
        'Lower the person safely to a firm flat surface, ensure local emergency services are called immediately, and start CPR.',
      rationaleText: 'An unresponsive choking person requires immediate resuscitation.',
      options: {},
    },
    'choking:node:handover-ready': {
      title: 'Airway cleared, seek prompt medical evaluation',
      instructionText:
        'Stop maneuvers once normal breathing returns. Seek prompt medical evaluation after any abdominal thrusts, chest thrusts, or persistent throat or breathing symptoms.',
      rationaleText:
        'Internal injury checks and airway swelling observation remain essential after thrust maneuvers.',
      options: {},
    },

    // 4. burns (13 nodes)
    'burns:node:cause-and-safety': {
      title: 'Identify burn cause and check immediate scene hazard',
      instructionText:
        'Stop the burning process safely before touching the person. Never approach live electrical hazards.',
      rationaleText: 'Thermal, chemical, and electrical burns require different immediate actions.',
      questionPrompt: 'What caused the burn?',
      options: {
        'burns:opt:cause-thermal': { label: 'Heat, flame, steam, or hot liquid (thermal)' },
        'burns:opt:cause-chemical': { label: 'Chemical liquid or dry chemical powder' },
        'burns:opt:cause-electrical': { label: 'Electrical current or shock' },
        'burns:opt:cause-unsure': {
          label: 'Unsure what caused it',
          uncertaintyNote:
            'Do not approach suspected electrical or active hazards and do not apply thermal cooling until burn cause is clear; seek urgent emergency evaluation.',
        },
      },
    },
    'burns:node:electrical-power-gate': {
      title: 'Electrical safety gate before approaching',
      instructionText:
        'Do not approach or touch someone near live electricity until the electrical power source is safely shut off.',
      rationaleText: 'Touching an energized casualty causes fatal rescuer electrocution.',
      questionPrompt: 'Has electrical power been completely shut off safely?',
      options: {
        'burns:opt:power-off-confirmed': { label: 'Yes, power is completely shut off' },
        'burns:opt:power-live-or-unsure': { label: 'No, power may still be live' },
        'burns:opt:power-status-unsure': {
          label: 'Unsure if electrical power is shut off',
          uncertaintyNote:
            'Treat uncertain electrical shutoff as still live; keep clear and call emergency services immediately.',
        },
      },
    },
    'burns:node:electrical-responsiveness-check': {
      title: 'After electrical power shutoff: check responsiveness and breathing',
      instructionText:
        'Now that electrical power is confirmed shut off, check responsiveness and normal breathing for no more than 10 seconds before urgent electrical burn evaluation.',
      rationaleText:
        'Electrical injuries can cause sudden unresponsiveness requiring immediate resuscitation, and always require urgent medical evaluation.',
      questionPrompt: 'Is the person responsive and breathing normally now that power is shut off?',
      options: {
        'burns:opt:electrical-responsive-breathing': {
          label: 'Yes, responsive and breathing normally (arrange urgent EMS)',
        },
        'burns:opt:electrical-unresponsive': {
          label: 'No, unresponsive or not breathing normally',
        },
        'burns:opt:electrical-response-unsure': {
          label: 'Unsure if responsive or breathing normally',
          uncertaintyNote:
            'Switch immediately to the Unresponsive and CPR breathing check if responsiveness after electrical shock is uncertain.',
        },
      },
    },
    'burns:node:electrical-hold-back': {
      title: 'Keep back and call emergency services immediately',
      instructionText:
        'Stay well clear of any suspected live electrical source and call local emergency services or utility rescue immediately.',
      rationaleText: 'Rescuer survival prevents secondary victims at electrical scenes.',
      options: {},
    },
    'burns:node:escalate-unresponsive': {
      title: 'Call emergency services and switch to Unresponsive and CPR protocol',
      instructionText:
        'Keep local emergency services on speakerphone immediately, open the Unresponsive and CPR protocol, check normal breathing for up to 10 seconds, and begin chest compressions if absent.',
      rationaleText:
        'Loss of consciousness or abnormal breathing requires immediate life-saving resuscitation.',
      options: {},
    },
    'burns:node:isolate-thermal': {
      title: 'Move away from heat source safely',
      instructionText:
        'Move the person away from the heat source and extinguish any flames safely.',
      rationaleText: 'Stopping thermal energy prevents deeper skin destruction.',
      questionPrompt: 'Confirm the burning source is stopped before cooling:',
      options: {
        'burns:opt:thermal-isolated-done': {
          label: 'Done, proceed to airway and high-risk check',
        },
      },
    },
    'burns:node:airway-risk-screen': {
      title: 'Screen for airway, face, large, or deep danger signs',
      instructionText:
        'Check for facial, mouth, or throat burns, smoke inhalation, hoarse voice, singed nasal hairs, white or charred painless skin, or large burns.',
      rationaleText:
        'Airway swelling can progress rapidly and requires urgent emergency transport even while cooling begins.',
      questionPrompt:
        'Are face or airway burns, smoke inhalation, breathing difficulty, or high-risk areas involved?',
      options: {
        'burns:opt:high-risk-present': { label: 'Yes (call EMS now while cooling)' },
        'burns:opt:no-airway-risk': { label: 'No airway or smoke danger signs' },
        'burns:opt:airway-risk-unsure': {
          label: 'Unsure about severity',
          uncertaintyNote:
            'Treat uncertain airway or large burns cautiously and arrange medical assessment.',
        },
      },
    },
    'burns:node:cool-running-water': {
      title: 'Cool thermal burn under cool running water (20 minutes)',
      instructionText:
        'Cool only the burned area under cool or lukewarm running water for 20 minutes as soon as possible. Do not apply ice, butter, or creams, and avoid chilling large body areas of young children or older adults.',
      rationaleText: 'Running water dissipates tissue heat and limits burn depth without ice injury.',
      questionPrompt: 'Did cooling begin or finish safely?',
      suggestedTimerLabel: 'Target 20 minutes thermal cooling (NHS)',
      options: {
        'burns:opt:cooling-done': { label: 'Cooled with running water, continue care' },
        'burns:opt:breathing-worsened-during-cooling': {
          label: 'Breathing became difficult during cooling',
        },
      },
    },
    'burns:node:chemical-rinse': {
      title: 'Brush dry powder carefully and rinse chemical burns continuously',
      instructionText:
        'Brush off dry powders carefully first without contaminating yourself, then rinse affected skin or eyes continuously with clean running water until pain eases or clinicians advise, keeping rinse runoff away from uninjured skin.',
      rationaleText:
        'Sustained dilution stops ongoing chemical tissue destruction without trapping chemical residue under dressings.',
      questionPrompt: 'Continue flushing continuously and arrange urgent emergency evaluation:',
      options: {
        'burns:opt:chemical-rinsing-ems': {
          label: 'Continuous flushing underway, proceed to urgent evaluation',
        },
        'burns:opt:chemical-collapsed': {
          label: 'Person became unresponsive or stopped breathing',
        },
        'burns:opt:chemical-rinse-unsure': {
          label: 'Unsure how long to flush or what chemical it is',
          uncertaintyNote:
            'Keep flushing continuously away from uninjured skin while speaking with emergency responders.',
        },
      },
    },
    'burns:node:remove-jewelry': {
      title: 'Gently remove jewelry and non-sticking clothing nearby',
      instructionText:
        'Gently remove rings, watches, belts, or loose non-sticking clothing near the burn before swelling starts. Do not pull away anything stuck to the skin.',
      rationaleText: 'Swelling can make tight rings or bands constrict circulation quickly.',
      questionPrompt: 'Are nearby non-sticking items removed safely?',
      options: {
        'burns:opt:items-cleared': { label: 'Done, proceed to sterile loose covering' },
      },
    },
    'burns:node:loose-cling-film': {
      title: 'Cover loosely without wrapping tightly or popping blisters',
      instructionText:
        'Lay clean cling film flat and loosely over cooled thermal burns (or a clean clear plastic bag for a hand, or sterile non-fluffy dressing). Never wrap tightly around a limb, apply to the face, or pop blisters.',
      rationaleText:
        'Clean loose covering protects exposed nerve endings and cuts infection risk without constricting swelling.',
      questionPrompt: 'Have you covered the burn safely?',
      options: {
        'burns:opt:covered-done': {
          label: 'Covered safely, review urgent evaluation signs',
        },
      },
    },
    'burns:node:urgent-evaluation': {
      title: 'Arrange urgent medical evaluation when high-risk criteria apply',
      instructionText:
        'Call emergency services or go urgently for burns on face, mouth, throat, hands, feet, joints, genitals, chemical or electrical causes, large or deep charred skin, smoke inhalation, or burns in infants or young children.',
      rationaleText: 'High-risk burns need specialist burn unit care even after initial cooling.',
      questionPrompt: 'Do any high-risk burn criteria apply or is breathing worsening?',
      options: {
        'burns:opt:ems-called-or-small-burn': {
          label: 'Ready for emergency handover summary',
        },
        'burns:opt:became-unresponsive': {
          label: 'Person became unresponsive or stopped breathing',
        },
        'burns:opt:urgent-eval-unsure': {
          label: 'Unsure if burn needs emergency evaluation',
          uncertaintyNote:
            'Treat uncertain burn extent, depth, or location cautiously and contact emergency services or urgent medical care.',
        },
      },
    },
    'burns:node:handover-ready': {
      title: 'Keep warm around uninjured areas and hand over details',
      instructionText:
        'Report burn cause (heat, chemical name, voltage), total cooling duration, and body regions affected to clinicians.',
      rationaleText: 'Cooling duration and chemical agent name directly guide hospital management.',
      options: {},
    },

    // 5. breathing-difficulty (5 nodes)
    'breathing-difficulty:node:assess-red-flags': {
      title: 'Check speech effort, severe warning signs, and possible causes',
      instructionText:
        'Assess whether the person is gasping, cannot finish sentences, has pale, grey, or blue lips, chest pain, throat or tongue swelling, coughing up blood, exhaustion, or confusion, or shows signs of choking.',
      rationaleText:
        'Differentiates anaphylaxis, choking, cardiac pain, and severe respiratory distress immediately.',
      questionPrompt: 'Which situation describes the breathing trouble right now?',
      options: {
        'breathing-difficulty:opt:severe-gasping-cyanosis': {
          label: 'Cannot speak sentences, gasping, or pale or blue lips',
        },
        'breathing-difficulty:opt:choking-while-eating': {
          label: 'Started suddenly while eating (possible choking)',
        },
        'breathing-difficulty:opt:throat-tongue-swelling': {
          label: 'Throat or tongue swelling, or possible allergic reaction',
        },
        'breathing-difficulty:opt:chest-pain-present': {
          label: 'Chest pain or heavy chest pressure present',
        },
        'breathing-difficulty:opt:breathless-speaking-short-phrases': {
          label: 'Short of breath without swelling, choking, or chest pain',
        },
        'breathing-difficulty:opt:initial-screen-unsure': {
          label: 'Unsure what caused breathing trouble',
          uncertaintyNote:
            'Call emergency services when acute breathlessness cause is unknown; keep seated upright.',
        },
      },
    },
    'breathing-difficulty:node:upright-posture': {
      title: 'Sit upright, stay calm, and loosen tight clothing',
      instructionText:
        'Stop activity and help the person sit upright or lean slightly forward comfortably. Keep calm, do not crowd them, loosen tight neck clothing, and never force them to lie flat.',
      rationaleText: 'Upright posture lowers diaphragm resistance and avoids worsening breathlessness.',
      questionPrompt:
        'Does the person have their own prescribed reliever inhaler (such as for asthma or COPD)?',
      options: {
        'breathing-difficulty:opt:has-own-inhaler': {
          label: 'Yes, has own prescribed reliever inhaler',
        },
        'breathing-difficulty:opt:no-personal-inhaler': {
          label: 'No prescribed inhaler available',
        },
        'breathing-difficulty:opt:inhaler-unsure': {
          label: 'Unsure if inhaler is theirs or prescribed',
          uncertaintyNote:
            'Never share someone else’s prescription inhaler; call emergency services immediately.',
        },
      },
    },
    'breathing-difficulty:node:prescribed-inhaler': {
      title: 'Assist with own prescribed reliever inhaler per action plan',
      instructionText:
        'Help the person retrieve and use their own prescribed reliever inhaler strictly following their personal action plan or prescription (using a spacer if available). Never use another person’s inhaler.',
      rationaleText:
        'Prompt reliever use relieves reversible bronchospasm safely when guided by their prescription.',
      questionPrompt:
        'How is breathing after resting upright and using their prescribed reliever?',
      options: {
        'breathing-difficulty:opt:breathing-improved': {
          label: 'Breathing easing, speaking better',
        },
        'breathing-difficulty:opt:no-improvement-worsening': {
          label: 'No improvement or breathing worsening',
        },
        'breathing-difficulty:opt:became-unresponsive': {
          label: 'Collapsed or stopped breathing normally',
        },
        'breathing-difficulty:opt:post-inhaler-unsure': {
          label: 'Unsure if improving',
          uncertaintyNote: 'Call emergency services if relief is uncertain or slow.',
        },
      },
    },
    'breathing-difficulty:node:ems-escalate': {
      title: 'Call emergency services and monitor continuously',
      instructionText:
        'Call your local emergency number immediately on speakerphone, keep the person seated upright, do not let them drive themselves, and begin CPR immediately if they become unresponsive without normal breathing.',
      rationaleText:
        'Failure to recover quickly or lack of prescribed reliever marks high risk of respiratory failure.',
      options: {},
    },
    'breathing-difficulty:node:handover-ready': {
      title: 'Continue close monitoring and share action plan details',
      instructionText:
        'Stay with the person continuously, arrange medical follow-up even if symptoms ease, and keep regular inhalers or action plans ready.',
      rationaleText: 'Relapse of bronchospasm can happen shortly after initial reliever puffs.',
      options: {},
    },

    // 6. chest-pain (7 nodes)
    'chest-pain:node:call-ems-first': {
      title: 'Call emergency services immediately on speakerphone',
      instructionText:
        'Treat any unexplained chest pain, pressure, tightness, or squeezing as a possible cardiac emergency. Call your local emergency number immediately without waiting and place the phone on speaker.',
      rationaleText:
        'Rapid ambulance transport reduces heart muscle damage and provides immediate defibrillation if arrest occurs.',
      questionPrompt: 'Have you called local emergency services on speakerphone?',
      options: {
        'chest-pain:opt:ems-called-yes': { label: 'Yes, EMS called on speaker' },
        'chest-pain:opt:calling-now': { label: 'Not yet, calling EMS right now' },
        'chest-pain:opt:ems-status-unsure': {
          label: 'Unsure if emergency services were called',
          uncertaintyNote:
            'If uncertain whether anyone called emergency services, call immediately on speakerphone right now while keeping the person still.',
        },
      },
    },
    'chest-pain:node:rest-seated': {
      title: 'Stop all exertion and rest in supported semi-seated position',
      instructionText:
        'Stop all movement immediately. Help the person rest calmly in a comfortable supported position, sitting with head and shoulders supported and knees bent. Do not let them walk around or drive.',
      rationaleText: 'Exertion increases cardiac oxygen demand.',
      questionPrompt:
        'Does the person carry their own prescribed angina medication (spray or tablets)?',
      options: {
        'chest-pain:opt:has-angina-meds': { label: 'Yes, has prescribed angina medication' },
        'chest-pain:opt:no-angina-meds': { label: 'No angina medication' },
        'chest-pain:opt:angina-unsure': { label: 'Unsure about medications' },
      },
    },
    'chest-pain:node:angina-medication': {
      title: 'Assist only with own prescribed angina spray or tablets',
      instructionText:
        'Help the person take their own prescribed angina spray or tablets strictly according to their personal medical instructions.',
      rationaleText: 'Supports relief for known angina while awaiting emergency evaluation.',
      questionPrompt: 'Continue keeping them seated calmly and check dispatcher aspirin instructions:',
      options: {
        'chest-pain:opt:angina-meds-taken': {
          label: 'Assisted per instructions, check dispatcher guidance',
        },
      },
    },
    'chest-pain:node:dispatcher-aspirin-screen': {
      title: 'Dispatcher-guided aspirin safety gate',
      instructionText:
        'While on the phone with emergency dispatchers, mention if an alert adult has uncoated aspirin nearby. NEVER give aspirin to anyone under 16, anyone with an aspirin allergy or bleeding disorder or contraindication, or without dispatcher or medical guidance.',
      rationaleText:
        'Prevents unauthorized self-administration where contraindications exist.',
      questionPrompt:
        'Did the emergency dispatcher or medical team confirm aspirin for an alert adult AND confirm zero contraindications?',
      options: {
        'chest-pain:opt:aspirin-dispatcher-advised': {
          label: 'Yes, dispatcher instructed aspirin and safe',
        },
        'chest-pain:opt:aspirin-not-advised-or-contraindicated': {
          label: 'No, contraindicated, or not advised by dispatcher',
        },
        'chest-pain:opt:aspirin-unsure': {
          label: 'Unsure, do not give aspirin',
          uncertaintyNote:
            'Never give aspirin when uncertain or without dispatcher or clinician instruction.',
        },
      },
    },
    'chest-pain:node:monitor-cpr-ready': {
      title: 'Monitor responsiveness, breathing, and pain while awaiting EMS',
      instructionText:
        'Watch pain spread (jaw, neck, back, arms), cold sweats, nausea, and breathing continuously. Be prepared to lay flat and begin CPR immediately if the person collapses.',
      rationaleText: 'Sudden cardiac arrest can arise abruptly during acute chest pain.',
      questionPrompt: 'What is the person’s status right now?',
      options: {
        'chest-pain:opt:stable-seated-waiting': {
          label: 'Still alert and resting while waiting for EMS',
        },
        'chest-pain:opt:pain-worsened': {
          label: 'Pain, sweating, or breathlessness worsening',
          uncertaintyNote:
            'Keep emergency dispatchers on speaker, continue strict resting posture with zero exertion, and prepare for immediate CPR if responsiveness or breathing stops.',
        },
        'chest-pain:opt:collapsed-unresponsive': {
          label: 'Collapsed, unresponsive, or stopped breathing normally',
        },
        'chest-pain:opt:monitoring-unsure': {
          label: 'Unsure if symptoms are changing',
          uncertaintyNote:
            'Keep the person resting calmly with emergency dispatchers on speaker and stay ready to start CPR immediately if they become unresponsive.',
        },
      },
    },
    'chest-pain:node:collapse-cpr': {
      title: 'Collapse during chest pain: switch immediately to CPR',
      instructionText:
        'Lay the person flat on a firm surface immediately and open the Unresponsive and CPR protocol while keeping dispatchers on speaker.',
      rationaleText:
        'Cardiac arrest from suspected cardiac pain demands immediate chest compressions.',
      options: {},
    },
    'chest-pain:node:handover-ready': {
      title: 'Prepared for ambulance handover',
      instructionText:
        'Report exact onset time, pain radiation, sweating or breathlessness, and any angina medication or dispatcher-advised aspirin taken.',
      rationaleText:
        'Exact symptom onset time determines urgent treatment eligibility.',
      options: {},
    },

    // 7. allergic-reaction (8 nodes)
    'allergic-reaction:node:anaphylaxis-screen': {
      title: 'Check for airway, breathing, or circulation danger signs',
      instructionText:
        'Check immediately for lip, tongue, or throat swelling, hoarse voice, difficulty swallowing, noisy breathing, wheezing, shortness of breath, dizziness, or collapse to distinguish anaphylaxis from mild localized hives.',
      rationaleText: 'Anaphylaxis progresses rapidly and cannot wait for antihistamine tablets.',
      questionPrompt:
        'Are any throat or tongue swelling, voice change, breathing trouble, or severe dizziness signs present?',
      options: {
        'allergic-reaction:opt:anaphylaxis-signs-yes': {
          label: 'Yes, breathing, throat, voice, or dizziness signs present',
        },
        'allergic-reaction:opt:mild-localized-only': {
          label: 'No, mild localized hives or itching only',
        },
        'allergic-reaction:opt:anaphylaxis-unsure': {
          label: 'Unsure if reaction is mild or severe',
          uncertaintyNote:
            'Treat uncertain airway or systemic reactions urgently as suspected anaphylaxis.',
        },
      },
    },
    'allergic-reaction:node:mild-monitor': {
      title: 'Mild localized reaction: remove trigger and monitor closely',
      instructionText:
        'Avoid or remove the suspected trigger safely without taking risks, and monitor closely for any throat, voice, breathing, or dizziness warning signs.',
      rationaleText: 'Skin hives can progress unexpectedly into systemic anaphylaxis.',
      questionPrompt: 'Did any swelling, breathing, or dizziness signs appear?',
      options: {
        'allergic-reaction:opt:staying-mild-stable': {
          label: 'Remaining mild hives or itching only',
        },
        'allergic-reaction:opt:escalated-to-anaphylaxis': {
          label: 'Swelling, breathing trouble, or dizziness started',
        },
        'allergic-reaction:opt:mild-progression-unsure': {
          label: 'Unsure if airway, throat, or systemic signs are starting',
          uncertaintyNote:
            'If unsure whether throat, breathing, or dizziness signs are developing, escalate immediately as suspected anaphylaxis.',
        },
      },
    },
    'allergic-reaction:node:autoinjector-check': {
      title: 'Check for prescribed adrenaline auto-injector',
      instructionText:
        'Do not wait for mild antihistamine tablets when anaphylaxis signs are present.',
      rationaleText: 'Intramuscular adrenaline is the first-line emergency intervention for anaphylaxis.',
      questionPrompt: 'Is the person’s prescribed adrenaline (epinephrine) auto-injector available?',
      options: {
        'allergic-reaction:opt:has-prescribed-injector': {
          label: 'Yes, prescribed auto-injector available',
        },
        'allergic-reaction:opt:no-injector-available': { label: 'No auto-injector available' },
        'allergic-reaction:opt:injector-unsure': {
          label: 'Unsure if auto-injector is available',
        },
      },
    },
    'allergic-reaction:node:autoinjector': {
      title: 'Administer prescribed adrenaline auto-injector into outer mid-thigh',
      instructionText:
        'Help the person administer their prescribed adrenaline auto-injector immediately at a 90-degree angle into the outer mid-thigh strictly according to device instructions.',
      rationaleText: 'Rapid mid-thigh adrenaline reverses airway edema and vasodilation.',
      questionPrompt: 'Note the exact injection time and call emergency services immediately:',
      options: {
        'allergic-reaction:opt:injector-administered': {
          label: 'Auto-injector given, now call EMS',
        },
      },
    },
    'allergic-reaction:node:call-ems': {
      title: 'Call emergency services immediately and choose safe posture',
      instructionText:
        'Call local emergency services immediately and state suspected anaphylaxis, even if an auto-injector has already been used or symptoms appear to ease. Never make the person stand up or walk suddenly.',
      rationaleText:
        'Sudden standing during anaphylaxis can trigger severe blood pressure drop; hospital observation is always needed.',
      questionPrompt: 'Which safe resting posture fits the person’s symptoms right now?',
      options: {
        'allergic-reaction:opt:posture-dizzy-shock': {
          label: 'Dizzy, faint, or shocked (lay flat, raise legs)',
        },
        'allergic-reaction:opt:posture-breathing-distress': {
          label: 'Short of breath without faintness (sit upright)',
        },
        'allergic-reaction:opt:posture-pregnant': { label: 'Pregnant (lay on left side)' },
        'allergic-reaction:opt:posture-mixed-or-unsure': {
          label: 'Both breathlessness and dizziness, or unsure of posture',
          uncertaintyNote:
            'Never make the person stand or walk; keep them still in the safest comfortable supported posture while following emergency dispatcher guidance.',
        },
      },
    },
    'allergic-reaction:node:position-and-monitor': {
      title: 'Remove trigger if safe and reassess after 5 to 15 minutes',
      instructionText:
        'Keep the person still in their safe posture, remove the trigger if safe, monitor breathing continuously, and follow device or dispatcher guidance on whether a second prescribed auto-injector is needed after 5 to 15 minutes if unimproved.',
      rationaleText:
        'Biphasic or refractory reactions may require repeat epinephrine while waiting for EMS.',
      questionPrompt: 'How are symptoms progressing?',
      suggestedTimerLabel: '5 to 15 min reassessment window (NHS / IFRC)',
      options: {
        'allergic-reaction:opt:stabilized-awaiting-ems': {
          label: 'Still alert and awaiting EMS',
        },
        'allergic-reaction:opt:no-improvement-second-dose': {
          label:
            'Unimproved or worsened after 5 to 15 min (follow device or dispatcher second dose and keep monitoring)',
          uncertaintyNote:
            'Follow device or dispatcher instructions for any prescribed second auto-injector and keep monitoring breathing continuously for collapse.',
        },
        'allergic-reaction:opt:collapsed-unresponsive': {
          label: 'Became unresponsive or stopped breathing normally',
        },
        'allergic-reaction:opt:reassessment-unsure': {
          label: 'Unsure if symptoms are improving',
          uncertaintyNote:
            'Keep emergency services on speakerphone, remain still, and watch breathing closely for sudden worsening or collapse.',
        },
      },
    },
    'allergic-reaction:node:collapse-cpr': {
      title: 'Collapse during allergic reaction: start CPR immediately',
      instructionText:
        'Lay the person flat on their back immediately, keep local emergency dispatchers on speakerphone, and open the Unresponsive and CPR protocol to begin CPR if normal breathing is absent.',
      rationaleText:
        'Unresponsive anaphylactic collapse without normal breathing requires immediate CPR.',
      options: {},
    },
    'allergic-reaction:node:handover-ready': {
      title: 'Prepared for emergency handover',
      instructionText:
        'Record suspected allergen, onset time, and exact time and dose of any prescribed auto-injector given until clinicians arrive.',
      rationaleText:
        'Dose timing determines hospital epinephrine and airway monitoring plans.',
      options: {},
    },

    // 8. fainting (8 nodes)
    'fainting:node:collapsed-or-prefaint': {
      title: 'Check whether person collapsed or feels faint while awake',
      instructionText:
        'Check area hazards first. If someone collapsed, test responsiveness and normal breathing immediately.',
      rationaleText:
        'An unresponsive non-breathing casualty is cardiac arrest until proven otherwise.',
      questionPrompt:
        'Has the person collapsed onto the ground, or are they awake and feeling faint?',
      options: {
        'fainting:opt:collapsed-unresponsive-or-not-breathing': {
          label: 'Collapsed and unresponsive or not breathing normally',
        },
        'fainting:opt:collapsed-breathing-normally': {
          label: 'Collapsed, breathing normally and waking',
        },
        'fainting:opt:awake-feeling-faint': { label: 'Awake, feeling dizzy or about to faint' },
        'fainting:opt:stage-unsure': {
          label: 'Unsure if breathing normally',
          uncertaintyNote:
            'If breathing or responsiveness after collapse is uncertain, switch immediately to the Unresponsive check.',
        },
      },
    },
    'fainting:node:fall-injury-check': {
      title: 'Inspect gently for head or fall injury before raising legs',
      instructionText:
        'Inspect gently for any fall or head injury from collapsing. Call local emergency services immediately if the person injured their head.',
      rationaleText:
        'NHS and IFRC guidance require urgent emergency evaluation if head or fall injury occurred.',
      questionPrompt: 'Is there any suspected head or fall injury?',
      options: {
        'fainting:opt:no-fall-injury': {
          label: 'No fall or head injury, breathing normally',
        },
        'fainting:opt:head-or-fall-injury-suspected': {
          label: 'Yes, hit head or injured in fall',
        },
        'fainting:opt:injury-unsure': { label: 'Unsure about fall injury' },
      },
    },
    'fainting:node:prefaint-position-choice': {
      title: 'Choose safe posture to prevent collapse',
      instructionText:
        'Help the person lie flat with legs elevated if space permits (or left side if pregnant), or sit with head lowered or leg-muscle tensing if lying down is impossible.',
      rationaleText:
        'Restores venous return to the brain before syncope leads to a fall injury.',
      questionPrompt: 'Is it safe and possible to lie flat right now?',
      options: {
        'fainting:opt:can-lie-flat': { label: 'Yes, can lie flat on back' },
        'fainting:opt:cannot-lie-flat': { label: 'No space, sitting safely instead' },
        'fainting:opt:pregnant-posture': { label: 'Pregnant, lay on left side' },
        'fainting:opt:prefaint-posture-unsure': {
          label: 'Unsure which resting position fits safely',
          uncertaintyNote:
            'Never pull someone upright quickly; help them rest calmly sitting or lying safely, loosen tight clothing, and watch 1-minute recovery and warning signs.',
        },
      },
    },
    'fainting:node:lie-flat-raise-legs': {
      title: 'Lie flat on back and raise and support legs',
      instructionText:
        'Help the person lie flat on their back and gently raise and support their legs (or place on their left side if pregnant).',
      rationaleText:
        'Supports cerebral blood flow quickly and prevents sudden collapse injuries.',
      questionPrompt: 'Proceed to loosening tight collar and observing recovery:',
      options: {
        'fainting:opt:supine-positioned': { label: 'Positioned flat with legs raised' },
      },
    },
    'fainting:node:head-between-knees': {
      title: 'Sit safely with head lowered or tense leg muscles',
      instructionText:
        'Sit safely with head lowered toward knees, or cross legs and tense calf and thigh muscles to support circulation until able to rest safely.',
      rationaleText: 'IFRC counter-pressure reduces risk of progressing to full faint.',
      questionPrompt: 'Proceed to loosening collar and watching for warning signs:',
      options: {
        'fainting:opt:seated-positioned': { label: 'Seated safely, check recovery' },
      },
    },
    'fainting:node:loosen-check-injury': {
      title: 'Loosen tight clothing and check 1-minute recovery and red flags',
      instructionText:
        'Loosen tight collar or waist clothing and ensure fresh air. Simple faints usually clear within 20 seconds to 1 minute. Do not pull someone upright quickly, splash water, or give drinks while drowsy.',
      rationaleText:
        'Failure to recover inside 1 minute, chest pain, palpitations, exertional collapse, or supine syncope signals potentially serious cardiac or neurological events.',
      questionPrompt:
        'Did the person recover full alertness inside 1 minute without any warning signs?',
      suggestedTimerLabel: '20 seconds to 1 minute recovery threshold (NHS)',
      options: {
        'fainting:opt:recovered-quickly-no-redflags': {
          label: 'Yes, fully alert under 1 minute, no red flags',
        },
        'fainting:opt:delayed-or-redflags-present': {
          label:
            'No (over 1 min), repeated faint, chest pain, palpitations, or exercise or lying collapse',
        },
        'fainting:opt:stopped-breathing': {
          label: 'Unresponsive or stopped breathing normally',
        },
        'fainting:opt:recovery-unsure': {
          label: 'Unsure if fully recovered or red flags exist',
        },
      },
    },
    'fainting:node:gradual-recovery': {
      title: 'Recover gradually and arrange medical checkup',
      instructionText:
        'Keep lying quietly until steady, help sit up slowly, offer water only when fully alert, do not allow self-driving, and advise prompt medical checkup.',
      rationaleText:
        'Sudden standing commonly causes recurrent fainting; medical evaluation checks hidden causes.',
      options: {},
    },
    'fainting:node:escalate-followup': {
      title: 'Call emergency services for red flags or delayed recovery',
      instructionText:
        'Call local emergency services immediately, report exact duration of unconsciousness, activity beforehand, and any fall impact, and start CPR immediately if normal breathing stops.',
      rationaleText:
        'Exertional, supine, or prolonged syncope carries urgent cardiac or neurological risk.',
      options: {},
    },
  },
};
