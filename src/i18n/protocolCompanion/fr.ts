import type { ProtocolGraphLocaleBundle } from './types.ts';

export const protocolGraphFr: ProtocolGraphLocaleBundle = {
  unknownKeys: {
    'scene-safety': 'Sécurité de la scène non confirmée',
    responsiveness: 'État de réactivité incertain',
    'normal-breathing': 'Présence d’une respiration normale non confirmée',
    'spinal-injury-suspicion': 'Suspicion de traumatisme du rachis non confirmée',
    'aed-availability': 'Disponibilité d’un DAE non confirmée',
    'ems-call-status': 'Statut de l’appel aux secours incertain',
    'embedded-object-status': 'Présence d’un corps étranger dans la plaie non confirmée',
    'tourniquet-eligibility': 'Indication d’un garrot ou gravité sur membre non confirmée',
    'shock-progression': 'Signes de choc non confirmés',
    'choking-severity': 'Gravité de l’étouffement ou efficacité de la toux incertaine',
    'choking-age-band': 'Âge ou grossesse éventuelle non confirmés',
    'choking-clearance': 'Dégagement complet des voies aériennes non confirmé',
    'burn-cause': 'Origine de la brûlure non confirmée',
    'electrical-power-off': 'Coupure complète du courant électrique non confirmée',
    'electrical-responsiveness': 'Réactivité et respiration après électrisation non confirmées',
    'burn-severity-extent': 'Profondeur, étendue ou atteinte respiratoire non confirmées',
    'chemical-or-voltage-name': 'Nom du produit chimique ou durée de rinçage inconnus',
    'high-risk-burn-criteria': 'Critères de brûlure à haut risque non confirmés',
    'breathing-cause': 'Cause de la détresse respiratoire inconnue',
    'prescribed-inhaler-status': 'Disponibilité d’un inhalateur personnel prescrit incertaine',
    'ems-call-confirmed': 'Appel effectif aux secours non confirmé',
    'angina-medication-status': 'Traitement personnel contre l’angine de poitrine incertain',
    'aspirin-status': 'Consigne du régulateur ou contre-indications à l’aspirine inconnues',
    'chest-pain-progression': 'Évolution de la douleur thoracique ou de l’essoufflement incertaine',
    'anaphylaxis-signs': 'Signes d’anaphylaxie (gorge, souffle, malaise) incertains',
    'autoinjector-status': 'Disponibilité d’un auto-injecteur d’adrénaline prescrit incertaine',
    'safe-posture-priority': 'Posture de repos prioritaire incertaine',
    'anaphylaxis-progression': 'Amélioration après prise en charge de l’anaphylaxie incertaine',
    'fall-head-injury': 'Choc crânien ou blessure de chute non confirmés',
    'prefaint-posture': 'Meilleure position d’attente contre le malaise incertaine',
    'recovery-duration-and-redflags': 'Réveil complet sous 1 minute ou signes d’alerte non confirmés',
  },
  limitationNotices: {
    pendingReview:
      'Des gestes spécialisés supplémentaires sur cette branche attendent une validation clinique qualifiée. Suivez les consignes de repli sourcées ci-dessous et contactez les secours locaux.',
    unresolvedPendingReview:
      'Les manœuvres détaillées de cette branche ne sont pas encore rédigées ni validées cliniquement et restent volontairement bloquées. Suivez les consignes de sécurité ci-dessous et appelez les secours locaux.',
  },
  rules: {
    'unresponsive:conflict:no-downgrade-during-arrest':
      'Une respiration anormale a été signalée : ne classez pas la situation comme stable sans reconfirmer une respiration normale.',
    'unresponsive:rule:abnormal-breathing-cpr':
      'L’inconscience avec respiration absente ou anormale déclenche immédiatement l’appel urgent aux secours et la RCP.',
    'severe-bleeding:conflict:tourniquet-recheck':
      'Le niveau urgent reste actif car une perte de réaction a déjà été signalée.',
    'severe-bleeding:rule:unresponsive-redirect':
      'Une perte de connaissance lors d’une hémorragie sévère bascule aussitôt vers le protocole Personne inconsciente et RCP.',
    'choking:conflict:infant-adult-mismatch':
      'Un nourrisson de moins d’un an ne doit jamais recevoir de compressions abdominales : reconfirmez l’âge.',
    'choking:rule:unresponsive-cpr':
      'Un effondrement ou une perte de réaction pendant un étouffement bascule aussitôt vers la RCP.',
    'burns:conflict:power-not-off-proceed':
      'Ne considérez pas la zone comme sûre tant que la coupure du courant électrique n’est pas confirmée.',
    'burns:rule:chemical-or-electrical-urgent':
      'Les brûlures chimiques, électriques, respiratoires ou avec perte de réaction maintiennent l’urgence active.',
    'breathing:conflict:stay-urgent-on-cyanosis':
      'L’urgence reste maintenue après le signalement de signes de respiration anormale.',
    'breathing:rule:abnormal-or-no-inhaler':
      'Une respiration anormale ou l’absence de traitement de secours personnel impose l’appel immédiat aux secours.',
    'chest-pain:conflict:unresponsive-collapse':
      'Une personne qui s’effondre pendant une douleur thoracique ne peut pas rester en simple attente.',
    'chest-pain:rule:always-urgent':
      'Une suspicion de douleur cardiaque reste une urgence même si la gêne semble diminuer.',
    'allergic-reaction:conflict:no-downgrade-to-mild':
      'Dès qu’un signe d’anaphylaxie apparaît, ne redescendez pas vers la conduite d’urticaire légère.',
    'allergic-reaction:rule:anaphylaxis-ems-lock':
      'Une anaphylaxie suspectée maintient l’appel urgent aux secours même après amélioration sous adrénaline.',
    'fainting:conflict:head-trauma-no-leg-lift':
      'L’évaluation médicale urgente reste active en raison d’un choc ou signe d’alerte signalé.',
    'fainting:rule:unresponsive-cpr':
      'Une perte de réaction ou respiration anormale bascule aussitôt vers Personne inconsciente et RCP.',
  },
  nodes: {
    // 1. unresponsive (13 nodes)
    'unresponsive:node:safety-call': {
      title: 'Sécurité des abords et alerte immédiate',
      instructionText:
        'Vérifiez d’abord que la zone est sûre (circulation, électricité, incendie, risque de chute) avant d’approcher.',
      rationaleText:
        'La protection du sauveteur évite un suraccident et permet d’aider sans interruption.',
      questionPrompt: 'La zone est-elle sûre pour approcher la personne ?',
      options: {
        'unresponsive:opt:scene-safe-yes': { label: 'Oui, la zone est sûre' },
        'unresponsive:opt:scene-hazard-present': { label: 'Non, danger immédiat présent' },
        'unresponsive:opt:scene-safe-unsure': {
          label: 'Incertain sur la sécurité',
          uncertaintyNote:
            'N’entrez pas dans une zone incertaine ou dangereuse ; restez à distance et appelez les secours.',
        },
      },
    },
    'unresponsive:node:check-response': {
      title: 'Vérifier la réactivité',
      instructionText:
        'Secouez doucement mais fermement les épaules et demandez à voix haute si la personne vous entend.',
      rationaleText:
        'Tester la voix et le toucher repère immédiatement une inconscience pour alerter sans délai.',
      questionPrompt: 'La personne réagit-elle à votre voix forte et au toucher des épaules ?',
      options: {
        'unresponsive:opt:no-response': { label: 'Aucune réaction (inconsciente)' },
        'unresponsive:opt:responds-alert': { label: 'Oui, se réveille ou réagit' },
        'unresponsive:opt:response-unsure': {
          label: 'Incertain si elle réagit',
          uncertaintyNote:
            'En cas de doute sur la réaction, libérez les voies aériennes et contrôlez la respiration immédiatement.',
        },
      },
    },
    'unresponsive:node:airway-breathing': {
      title: 'Libérer les voies aériennes et vérifier la respiration normale',
      instructionText:
        'Appelez les secours locaux sur haut-parleur, demandez un DAE, basculez prudemment la tête en arrière en soulevant le menton, puis regardez, écoutez et sentez une respiration normale pendant 10 secondes maximum. De rares halètements lents ne sont pas une respiration normale.',
      rationaleText:
        'Distinguer en 10 secondes une respiration normale d’une respiration absente ou agonique oriente entre PLS et compressions thoraciques immédiates.',
      questionPrompt: 'La personne respire-t-elle normalement (souffles réguliers, sans halètements) ?',
      suggestedTimerLabel: 'Vérifier pendant 10 secondes au maximum',
      options: {
        'unresponsive:opt:breathing-normal': { label: 'Oui, respiration normale' },
        'unresponsive:opt:breathing-abnormal-gasps': {
          label: 'Aucune respiration ou halètements seuls',
        },
        'unresponsive:opt:breathing-unsure': {
          label: 'Incertain si la respiration est normale',
          uncertaintyNote:
            'En cas de doute sur la normalité de la respiration, débutez aussitôt les compressions thoraciques.',
        },
      },
    },
    'unresponsive:node:spinal-screen': {
      title: 'Vérifier l’absence de suspicion de traumatisme du rachis',
      instructionText:
        'Confirmez qu’aucune atteinte de la colonne vertébrale n’est suspectée avant de placer sur le côté en PLS une personne inconsciente qui respire normalement.',
      rationaleText:
        'Les guides IFRC limitent la mise en PLS aux situations sans lésion suspectée du rachis.',
      questionPrompt: 'Une lésion de la colonne vertébrale (traumatisme du cou ou du dos) est-elle suspectée ?',
      options: {
        'unresponsive:opt:no-spinal-suspected': { label: 'Aucune suspicion de traumatisme du rachis' },
        'unresponsive:opt:spinal-suspected': { label: 'Oui, traumatisme du rachis suspecté' },
        'unresponsive:opt:spinal-unsure': {
          label: 'Incertain concernant un traumatisme du rachis',
          uncertaintyNote:
            'Ne supposez pas l’absence de lésion en cas de doute ; gardez les secours sur haut-parleur.',
        },
      },
    },
    'unresponsive:node:recovery-position': {
      title: 'Mettre en position latérale de sécurité (PLS) et surveiller',
      instructionText:
        'Installez la personne sur le côté en PLS avec les voies aériennes ouvertes, gardez les secours sur haut-parleur et surveillez sa respiration en continu.',
      rationaleText:
        'La position sur le côté limite le risque d’obstruction par la langue ou les liquides en attendant les secours.',
      questionPrompt: 'Avez-vous installé la personne en position latérale de sécurité ?',
      options: {
        'unresponsive:opt:recovery-done': { label: 'Fait, surveillance respiratoire en cours' },
        'unresponsive:opt:recovery-breathing-stopped': {
          label: 'La respiration s’est arrêtée pendant la mise en PLS',
        },
      },
    },
    'unresponsive:node:monitor-airway-in-place': {
      title: 'Surveiller les voies aériennes sans déplacement inutile',
      instructionText:
        'Maintenez la personne immobile tout en gardant les voies aériennes libres et en contrôlant sa respiration en continu jusqu’aux consignes du régulateur ou des secours.',
      rationaleText:
        'Limite les mouvements du rachis si une lésion est possible sauf détresse des voies aériennes.',
      questionPrompt: 'Poursuivre le contrôle des voies aériennes et de la respiration :',
      blockedSafeGuidance:
        'En cas de suspicion de traumatisme du rachis, ne déplacez pas la personne en PLS (la mise sur le côté est réservée aux cas sans lésion rachidienne suspectée). Gardez immédiatement les secours locaux sur haut-parleur et surveillez sa respiration de près. Les instructions détaillées de maintien spécifique du rachis attendent une validation clinique.',
      options: {
        'unresponsive:opt:in-place-monitoring': {
          label: 'Passer à la réévaluation respiratoire',
        },
        'unresponsive:opt:in-place-stopped-breathing': {
          label: 'La respiration s’est arrêtée ou simples halètements',
        },
      },
    },
    'unresponsive:node:reassess-recovery': {
      title: 'Réévaluer la respiration en attendant les secours',
      instructionText:
        'Contrôlez la respiration en continu pendant l’attente. Une personne inconsciente peut cesser de respirer normalement à tout moment.',
      rationaleText: 'La détection immédiate d’un arrêt respiratoire permet de démarrer la RCP sans retard.',
      questionPrompt: 'Qu’observez-vous en ce moment ?',
      options: {
        'unresponsive:opt:recovery-still-normal': {
          label: 'Respire toujours normalement, secours en route',
        },
        'unresponsive:opt:recovery-worsened': {
          label: 'Ne respire plus ou halète seulement',
        },
        'unresponsive:opt:recovery-recheck-unsure': {
          label: 'Incertain si la respiration reste normale',
          uncertaintyNote:
            'Re-vérifiez la respiration sur 10 secondes maximum ou commencez aussitôt la RCP.',
        },
      },
    },
    'unresponsive:node:cpr-compressions': {
      title: 'Débuter les compressions thoraciques sur un plan dur',
      instructionText:
        'Allongez la personne sur le dos sur une surface ferme, vérifiez l’appel aux secours, placez les mains au centre du thorax et appuyez fort et vite (100 à 120 par minute, 5 à 6 cm de profondeur, relâchement complet). Alternez avec 2 insufflations toutes les 30 compressions uniquement si vous êtes formé et volontaire.',
      rationaleText:
        'Les compressions continues maintiennent l’irrigation vitale du cœur et du cerveau en attendant le DAE ou les secours.',
      questionPrompt: 'Un défibrillateur (DAE) est-il disponible ou en train d’arriver ?',
      options: {
        'unresponsive:opt:aed-arrived': { label: 'Oui, un DAE est ici maintenant' },
        'unresponsive:opt:no-aed-continuing': {
          label: 'Pas encore de DAE, poursuite des compressions',
        },
        'unresponsive:opt:aed-status-unsure': {
          label: 'Incertain si un DAE arrive',
          uncertaintyNote:
            'Poursuivez les compressions sans interruption pendant qu’un témoin cherche un DAE.',
        },
      },
    },
    'unresponsive:node:aed-pads': {
      title: 'Allumer le DAE et poser les électrodes sur le thorax',
      instructionText:
        'Allumez le DAE, posez les électrodes sur le torse nu et sec selon le schéma, écartez tout le monde pendant l’analyse, délivrez le choc uniquement si indiqué puis reprenez immédiatement les compressions.',
      rationaleText:
        'Une défibrillation précoce associée à des compressions continues maximise les chances de survie.',
      questionPrompt: 'Suivez les annonces vocales du DAE et reprenez aussitôt la RCP :',
      options: {
        'unresponsive:opt:aed-cycle-resumed': { label: 'DAE utilisé, RCP reprise' },
      },
    },
    'unresponsive:node:reassess-cpr': {
      title: 'Poursuivre les cycles de RCP jusqu’aux secours ou signes de vie nets',
      instructionText:
        'N’interrompez pas les compressions plus de 10 secondes sans consigne du DAE ni retour manifeste d’une respiration normale.',
      rationaleText:
        'Maintient la circulation sanguine jusqu’à la prise en charge par les secours ou la reprise d’une respiration normale.',
      questionPrompt: 'Quelle est la situation actuelle ?',
      options: {
        'unresponsive:opt:cpr-still-continuing': {
          label: 'Poursuite de la RCP ou suivi des consignes du DAE',
        },
        'unresponsive:opt:signs-of-life-returned': {
          label: 'Signes évidents de vie et reprise d’une respiration normale',
        },
        'unresponsive:opt:ems-taking-over': { label: 'Équipe de secours arrivée sur place' },
        'unresponsive:opt:cpr-outcome-unsure': {
          label: 'Incertain si la respiration a repris',
          uncertaintyNote:
            'En cas de doute sur le retour d’une respiration normale, poursuivez la RCP jusqu’au relais médical.',
        },
      },
    },
    'unresponsive:node:escalate-call': {
      title: 'Rester à l’abri et alerter les secours immédiatement',
      instructionText:
        'N’entrez pas dans une zone dangereuse. Appelez aussitôt votre numéro d’urgence local et signalez exactement le danger et l’état de la victime.',
      rationaleText:
        'Les équipes équipées doivent sécuriser tout danger actif avant l’approche.',
      options: {},
    },
    'unresponsive:node:conscious-redirect': {
      title: 'La personne est consciente',
      instructionText:
        'Gardez la personne au calme, surveillez l’apparition d’un malaise ou d’une douleur thoracique, et demandez un avis médical.',
      rationaleText:
        'Une personne réactive n’a pas besoin de RCP mais la cause du malaise initial doit être vérifiée.',
      blockedSafeGuidance:
        'La personne a réagi : les gestes de RCP pour victime inconsciente ne s’appliquent pas. Restez près d’elle, appelez les secours en cas de signes graves ou de nouvelle perte de réaction, et demandez un avis médical. La suite du branchement pour victime consciente attend une validation clinique.',
      options: {},
    },
    'unresponsive:node:handover-ready': {
      title: 'Prêt pour le relais aux secours',
      instructionText:
        'Indiquez l’heure du contrôle respiratoire, si la RCP ou un DAE ont été utilisés, et poursuivez la surveillance jusqu’au relais complet.',
      rationaleText: 'Une chronologie précise accélère la prise en charge médicale.',
      options: {},
    },

    // 2. severe-bleeding (10 nodes)
    'severe-bleeding:node:safety-call': {
      title: 'Vérifier la sécurité et appeler immédiatement les secours',
      instructionText:
        'Vérifiez d’abord la sécurité de la scène. Un saignement externe important menace la vie. Appelez les secours sur haut-parleur et mettez des gants jetables s’ils sont à portée de main sans retarder la compression.',
      rationaleText: 'L’alerte rapide et la protection débutent la maîtrise sans perte de temps.',
      questionPrompt: 'La scène est-elle sûre et les secours sont-ils alertés ?',
      options: {
        'severe-bleeding:opt:safe-ems-started': {
          label: 'Scène sûre, passage à l’exposition de la plaie',
        },
        'severe-bleeding:opt:unsure-safety': {
          label: 'Incertain sur la sécurité ou appel secours non joint',
          uncertaintyNote:
            'Maintenez l’appel aux secours sur haut-parleur tout en n’agissant que si la zone est sûre.',
        },
      },
    },
    'severe-bleeding:node:expose-check-object': {
      title: 'Exposer la plaie et vérifier la présence d’un objet planté',
      instructionText:
        'Écartez ou découpez rapidement les vêtements autour de la plaie pour voir l’origine exacte du sang et vérifier si un objet est fiché dedans.',
      rationaleText:
        'Appuyer directement sur un objet planté l’enfonce davantage ; une plaie avec objet nécessite un calage autour.',
      questionPrompt: 'Y a-t-il un corps étranger planté dans la plaie ?',
      options: {
        'severe-bleeding:opt:object-present': {
          label: 'Oui, un objet est fiché dans la plaie',
        },
        'severe-bleeding:opt:no-embedded-object': { label: 'Aucun objet visible dans la plaie' },
        'severe-bleeding:opt:object-unsure': {
          label: 'Incertain (visibilité difficile)',
          uncertaintyNote:
            'Évitez de presser directement au centre avant d’être sûr qu’aucun objet n’est présent ; calez autour des bords.',
        },
      },
    },
    'severe-bleeding:node:embedded-object': {
      title: 'Laisser l’objet en place et comprimer autour des deux côtés',
      instructionText:
        'Ne retirez jamais l’objet. Appuyez fermement de part et d’autre de l’objet et calez avec des compresses autour pour le stabiliser.',
      rationaleText:
        'L’objet peut obturer un vaisseau lésé ; son retrait aggraverait brutalement l’hémorragie.',
      questionPrompt: 'Avez-vous calé et appuyé de chaque côté sans retirer l’objet ?',
      options: {
        'severe-bleeding:opt:embedded-stabilized-done': {
          label: 'Fait, calage et pression maintenus autour',
        },
      },
    },
    'severe-bleeding:node:direct-pressure': {
      title: 'Exercer une pression directe ferme et continue',
      instructionText:
        'Appuyez fermement et sans relâcher directement sur la plaie avec un pansement stérile, un linge propre ou la main protégée.',
      rationaleText:
        'La compression directe est le geste principal pour arrêter une hémorragie externe.',
      questionPrompt:
        'Tout en maintenant une pression directe ferme, le sang traverse-t-il le pansement ?',
      options: {
        'severe-bleeding:opt:bleeding-controlled': {
          label: 'Non, le saignement ralentit ou semble maîtrisé',
        },
        'severe-bleeding:opt:blood-soaking-through': {
          label: 'Oui, le sang imbibe vite le pansement',
        },
        'severe-bleeding:opt:control-unsure': {
          label: 'Incertain si le saignement est arrêté',
          uncertaintyNote:
            'Ne soulevez pas le pansement pour regarder ; empilez un nouveau linge propre par-dessus si le sang traverse.',
        },
      },
    },
    'severe-bleeding:node:layer-dressings': {
      title: 'Empiler des pansements propres sans retirer le premier',
      instructionText:
        'Laissez la première épaisseur en place et ajoutez des compresses propres par-dessus en maintenant une compression directe continue.',
      rationaleText:
        'Retirer un pansement imbibé arrache les caillots débutants et relance le saignement.',
      questionPrompt:
        'Une hémorragie d’un membre reste-t-elle incontrôlée malgré la superposition sous pression ferme ?',
      options: {
        'severe-bleeding:opt:uncontrolled-limb': {
          label: 'Oui, hémorragie grave d’un bras ou d’une jambe non maîtrisée',
        },
        'severe-bleeding:opt:torso-neck-groin': {
          label: 'Saignement au cou, au tronc ou à l’aine (pas un membre)',
        },
        'severe-bleeding:opt:layered-controlled': {
          label: 'La compression superposée a ralenti le saignement',
        },
        'severe-bleeding:opt:limb-check-unsure': {
          label: 'Incertain si un garrot s’applique',
          uncertaintyNote:
            'Maintenez la pression directe ferme et continue sur les pansements empilés, gardez le régulateur sur haut-parleur et surveillez les signes de choc.',
        },
      },
    },
    'severe-bleeding:node:tourniquet': {
      title: 'Poser un garrot manufacturé de membre et noter l’heure',
      instructionText:
        'Appliquez un garrot manufacturé au-dessus de la plaie (ou un pansement hémostatique avec pression) selon le mode d’emploi et notez l’heure exacte de pose.',
      rationaleText:
        'Le garrot manufacturé stoppe une hémorragie artérielle incontrôlable d’un membre.',
      questionPrompt: 'Gardez le garrot visible avec l’heure notée et passez au soin du choc :',
      blockedSafeGuidance:
        'Maintenez une compression manuelle directe ferme et continue sur la plaie en empilant des pansements propres sans soulever ceux déjà imbibés. Ne posez jamais de ficelle, fil ou ceinture improvisée, et restez sur haut-parleur avec les secours. Les instructions détaillées de pose de garrot attendent une validation clinique.',
      options: {
        'severe-bleeding:opt:tourniquet-logged': {
          label: 'Fait, passer à la prise en charge du choc',
        },
      },
    },
    'severe-bleeding:node:non-limb-sustained-pressure': {
      title: 'Maintenir la pression manuelle ferme hors membre',
      instructionText:
        'Maintenez une pression manuelle directe ferme et continue sans lien étroit improvisé tout en guidant les secours.',
      rationaleText:
        'Aucun garrot ne s’applique au cou, au tronc ou à l’aine ; la pression manuelle continue reste essentielle.',
      questionPrompt: 'Poursuivre la pression ferme et surveiller le choc :',
      blockedSafeGuidance:
        'Maintenez une pression manuelle directe continue sur les pansements empilés sans soulever la première couche, n’utilisez pas de compression à distance ni de lien fin improvisé, et gardez les secours locaux sur haut-parleur. Les instructions de méchage hémostatique jonctionnel attendent une validation clinique.',
      options: {
        'severe-bleeding:opt:non-limb-proceed-shock': {
          label: 'Pression ferme maintenue, vérifier la prévention du choc',
        },
      },
    },
    'severe-bleeding:node:shock-care': {
      title: 'Prévenir le choc et couvrir la personne',
      instructionText:
        'Allongez la personne à plat, couvrez-la contre le froid et surveillez conscience et respiration jusqu’au relais des secours.',
      rationaleText:
        'Une perte de sang importante provoque vite un choc hypovolémique et une hypothermie.',
      questionPrompt: 'Comment réagit la personne en attendant les secours ?',
      options: {
        'severe-bleeding:opt:stable-waiting-ems': {
          label: 'Éveillée et respire régulièrement, compression tenue',
        },
        'severe-bleeding:opt:worsened-shock-signs': {
          label: 'Devient pâle, froide, vertigineuse ou le saignement reprend',
        },
        'severe-bleeding:opt:collapsed-unresponsive': {
          label: 'A perdu connaissance ou ne respire plus normalement',
        },
        'severe-bleeding:opt:shock-unsure': {
          label: 'Incertain sur les signes de choc',
          uncertaintyNote:
            'Laissez la personne allongée au chaud, maintenez la compression et informez le régulateur.',
        },
      },
    },
    'severe-bleeding:node:escalate-unresponsive': {
      title: 'Basculer aussitôt vers Personne inconsciente et RCP',
      instructionText:
        'Si la personne perd connaissance et cesse de respirer normalement, contrôlez la respiration et débutez la RCP tout en maintenant l’alerte secours.',
      rationaleText: 'L’arrêt cardiaque prime tout en gardant la compression si possible.',
      options: {},
    },
    'severe-bleeding:node:handover-ready': {
      title: 'Maintenir le contrôle jusqu’au relais médical',
      instructionText:
        'Maintenez la compression directe (ou le garrot visible avec l’heure de pose notée) jusqu’à la prise en charge médicale.',
      rationaleText: 'Relâcher la pression trop tôt expose à une reprise brutale du saignement.',
      options: {},
    },

    // 3. choking (11 nodes)
    'choking:node:severity-check': {
      title: 'Distinguer obstruction légère et obstruction grave',
      instructionText:
        'Vérifiez si la personne tousse fort, parle, pleure ou respire (légère) ou si aucun son ne sort, sans toux efficace ni respiration (grave).',
      rationaleText:
        'La toux efficace est le moyen le plus sûr de désobstruction ; les manœuvres physiques visent uniquement l’étouffement grave.',
      questionPrompt: 'La personne peut-elle tousser fort, parler ou respirer maintenant ?',
      options: {
        'choking:opt:mild-can-cough': { label: 'Oui, toux efficace ou parole possible' },
        'choking:opt:severe-silent-cannot-breathe': {
          label: 'Non, toux silencieuse ou impossibilité de parler ou respirer',
        },
        'choking:opt:already-unresponsive': { label: 'Personne inconsciente ou effondrée' },
        'choking:opt:severity-unsure': {
          label: 'Incertain de la gravité',
          uncertaintyNote:
            'Si la respiration ou toux efficace n’est pas confirmée, alertez les secours et vérifiez l’âge.',
        },
      },
    },
    'choking:node:mild-cough': {
      title: 'Encourager la toux forte en continu',
      instructionText:
        'Encouragez la personne à continuer de tousser fort. Ne frappez pas dans le dos et ne mettez pas les doigts dans la bouche tant que la toux reste efficace, tout en restant tout près.',
      rationaleText: 'Intervenir durant une toux forte peut aggraver le blocage.',
      questionPrompt: 'Comment la toux évolue-t-elle ?',
      options: {
        'choking:opt:mild-cleared': { label: 'Objet rejeté, respiration redevenue aisée' },
        'choking:opt:mild-became-severe': {
          label: 'La toux devient faible ou silencieuse, ou la respiration bloque',
        },
        'choking:opt:mild-continuing': { label: 'Continue de tousser fort' },
        'choking:opt:mild-unsure': {
          label: 'Incertain si les voies se dégagent',
          uncertaintyNote:
            'En cas de doute sur l’efficacité de la toux, vérifiez l’âge et préparez l’appel aux secours.',
        },
      },
    },
    'choking:node:age-and-pregnancy': {
      title: 'Vérifier l’âge avant les manœuvres de désobstruction',
      instructionText:
        'Appelez immédiatement les secours locaux devant un étouffement grave et appliquez strictement la technique adaptée à l’âge.',
      rationaleText:
        'Les compressions abdominales sont strictement INTERDITES chez le nourrisson de moins d’un an et chez la femme enceinte.',
      questionPrompt: 'Qui a besoin d’aide ?',
      options: {
        'choking:opt:adult-or-child-over-1': {
          label: 'Adulte ou enfant de plus d’un an (non enceinte)',
        },
        'choking:opt:pregnant-individual': { label: 'Femme enceinte (plus d’un an)' },
        'choking:opt:infant-under-1': { label: 'Nourrisson de moins d’un an' },
        'choking:opt:age-unsure': {
          label: 'Incertain sur l’âge ou une grossesse',
          uncertaintyNote:
            'Ne pratiquez jamais de compressions abdominales sans pouvoir exclure un nourrisson ou une grossesse.',
        },
      },
    },
    'choking:node:adult-back-blows': {
      title: 'Adulte et enfant de plus d’un an : jusqu’à 5 claques dans le dos',
      instructionText:
        'Placez-vous derrière sur le côté, soutenez le thorax, penchez la personne bien en avant et donnez jusqu’à 5 claques fermes entre les omoplates avec le talon de la main en vérifiant après chaque claque.',
      rationaleText: 'Vérifier après chaque claque permet d’arrêter dès le dégagement.',
      questionPrompt: 'Les claques dans le dos ont-elles libéré les voies aériennes ?',
      options: {
        'choking:opt:adult-blows-cleared': { label: 'Oui, objet expulsé et respiration revenue' },
        'choking:opt:adult-blows-failed': {
          label: 'Non, toujours bloqué après 5 claques',
        },
        'choking:opt:adult-collapsed-during-blows': {
          label: 'S’est effondrée ou devenue inconsciente',
        },
        'choking:opt:adult-blows-unsure': {
          label: 'Incertain si l’objet est expulsé',
          uncertaintyNote:
            'En cas de doute chez un adulte ou enfant de plus d’un an non enceinte, appelez les secours et passez à jusqu’à 5 compressions abdominales.',
        },
      },
    },
    'choking:node:adult-abdominal-thrusts': {
      title: 'Adulte et enfant de plus d’un an : jusqu’à 5 compressions abdominales',
      instructionText:
        'Placez le poing fermé juste au-dessus du nombril et sous le sternum, tirez vivement vers l’intérieur et le haut jusqu’à 5 fois, et appelez immédiatement les secours si le blocage persiste après un cycle.',
      rationaleText:
        'Alterner 5 claques dorsales et 5 compressions abdominales libère la pression en toute sécurité hors nourrisson et grossesse.',
      questionPrompt: 'Quel est le résultat après ces compressions abdominales ?',
      options: {
        'choking:opt:adult-thrusts-cleared': {
          label: 'Oui, dégagé (avis médical nécessaire ensuite)',
        },
        'choking:opt:adult-still-choking-repeat': {
          label: 'Toujours obstrué, reprise de 5 claques dorsales',
        },
        'choking:opt:adult-thrusts-collapsed': {
          label: 'Inconsciente et arrêt respiratoire',
        },
        'choking:opt:adult-thrusts-unsure': {
          label: 'Incertain si la respiration a repris',
          uncertaintyNote:
            'Vérifiez l’appel immédiat aux secours et reprenez 5 claques dorsales tout en guettant une perte de connaissance.',
        },
      },
    },
    'choking:node:infant-back-blows': {
      title: 'Nourrisson de moins d’un an : jusqu’à 5 claques dorsales (JAMAIS abdominales)',
      instructionText:
        'Allongez le bébé à plat ventre sur votre avant-bras ou cuisse, tête plus basse que le buste en soutenant mâchoire et tête, puis donnez jusqu’à 5 claques fermes entre les omoplates.',
      rationaleText:
        'Les compressions abdominales risquent des lésions organiques graves avant un an.',
      questionPrompt: 'Les claques dorsales ont-elles dégagé les voies du nourrisson ?',
      options: {
        'choking:opt:infant-blows-cleared': {
          label: 'Oui, dégagé et pleure ou respire normalement',
        },
        'choking:opt:infant-blows-failed': { label: 'Non, toujours bloqué après 5 claques' },
        'choking:opt:infant-collapsed-during-blows': { label: 'Le bébé est devenu mou ou inconscient' },
        'choking:opt:infant-blows-unsure': {
          label: 'Incertain si l’air passe',
          uncertaintyNote:
            'N’appliquez jamais de compressions abdominales avant 1 an ; appelez les secours et passez aux 5 compressions thoraciques à 2 doigts.',
        },
      },
    },
    'choking:node:infant-chest-thrusts': {
      title: 'Nourrisson de moins d’un an : jusqu’à 5 compressions thoraciques',
      instructionText:
        'Retournez le bébé sur le dos sur votre avant-bras ou cuisse, tête plus basse que le tronc, placez 2 doigts au centre du thorax juste sous la ligne des mamelons et donnez jusqu’à 5 compressions thoraciques.',
      rationaleText:
        'Alterner 5 claques dorsales et 5 compressions thoraciques désobstruent sans traumatisme abdominal.',
      questionPrompt: 'Que se passe-t-il après ces 5 compressions thoraciques ?',
      options: {
        'choking:opt:infant-thrusts-cleared': {
          label: 'Oui, dégagé (avis médical indispensable)',
        },
        'choking:opt:infant-still-choking-repeat': {
          label: 'Toujours obstrué, retour à 5 claques dorsales',
        },
        'choking:opt:infant-thrusts-collapsed': {
          label: 'Devenu inconscient ou arrêt respiratoire',
        },
        'choking:opt:infant-thrusts-unsure': {
          label: 'Incertain si le nourrisson respire normalement',
          uncertaintyNote:
            'Jamais de compressions abdominales ; gardez les secours en ligne et reprenez prudemment 5 claques dorsales en vérifiant la réaction.',
        },
      },
    },
    'choking:node:pregnant-safety-stop': {
      title: 'Règle sécurité grossesse : pas de compressions abdominales',
      instructionText:
        'Ne pratiquez jamais de compressions abdominales chez une femme enceinte. Appelez immédiatement les secours sur haut-parleur et commencez la RCP si elle perd connaissance sans respiration normale.',
      rationaleText:
        'Les sources actuelles interdisent les compressions abdominales pendant la grossesse ; les instructions précises de compressions thoraciques dédiées attendent validation clinique.',
      blockedSafeGuidance:
        'Ne réalisez jamais de compressions abdominales chez une femme enceinte. Appelez immédiatement les secours locaux sur haut-parleur et débutez la RCP si la personne perd connaissance sans respiration normale. Les gestes détaillés spécifiques de compressions thoraciques en grossesse restent bloqués en attente de validation clinique.',
      options: {},
    },
    'choking:node:escalate-unknown-age': {
      title: 'Appeler les secours pour confirmer le geste sûr',
      instructionText:
        'Appelez immédiatement les secours locaux sur haut-parleur. N’appliquez jamais de compressions abdominales sans exclure un âge inférieur à 1 an ou une grossesse.',
      rationaleText: 'Évite des gestes dangereux quand le profil reste incertain.',
      options: {},
    },
    'choking:node:collapse-cpr': {
      title: 'Effondrement : appeler les secours et démarrer la RCP',
      instructionText:
        'Allongez la personne prudemment sur un plan dur, appelez immédiatement les secours locaux et débutez la RCP.',
      rationaleText: 'Un étouffement suivi d’inconscience exige une réanimation immédiate.',
      options: {},
    },
    'choking:node:handover-ready': {
      title: 'Voies libérées, avis médical rapide conseillé',
      instructionText:
        'Arrêtez les manœuvres dès le retour d’une respiration normale. Consultez rapidement un médecin après toute compression abdominale ou thoracique, ou si une gêne respiratoire persiste.',
      rationaleText:
        'Un examen vérifie l’absence de lésion interne ou d’œdème secondaire.',
      options: {},
    },

    // 4. burns (13 nodes)
    'burns:node:cause-and-safety': {
      title: 'Identifier la cause de la brûlure et vérifier les dangers',
      instructionText:
        'Interrompez la cause de brûlure sans vous mettre en danger. N’approchez jamais une source électrique active.',
      rationaleText:
        'Les brûlures thermiques, chimiques et électriques suivent des premiers gestes très différents.',
      questionPrompt: 'Quelle est la cause de la brûlure ?',
      options: {
        'burns:opt:cause-thermal': { label: 'Chaleur, flamme, vapeur ou liquide chaud (thermique)' },
        'burns:opt:cause-chemical': { label: 'Produit chimique liquide ou poudre sèche' },
        'burns:opt:cause-electrical': { label: 'Courant électrique ou électrisation' },
        'burns:opt:cause-unsure': {
          label: 'Incertain sur la cause',
          uncertaintyNote:
            'N’approchez aucune zone électrique suspecte et ne refroidissez pas à l’eau avant d’avoir identifié la cause ; demandez une évaluation urgente.',
        },
      },
    },
    'burns:node:electrical-power-gate': {
      title: 'Contrôle électrique impératif avant approche',
      instructionText:
        'Ne touchez jamais ni n’approchez une personne proche d’une source électrique active avant la coupure certaine du courant.',
      rationaleText: 'Toucher une victime encore électrisée entraîne l’électrocution du sauveteur.',
      questionPrompt: 'Le courant électrique est-il entièrement et sûrement coupé ?',
      options: {
        'burns:opt:power-off-confirmed': { label: 'Oui, alimentation électrique coupée' },
        'burns:opt:power-live-or-unsure': { label: 'Non, le courant est peut-être encore actif' },
        'burns:opt:power-status-unsure': {
          label: 'Incertain si le courant est coupé',
          uncertaintyNote:
            'Considérez toute alimentation incertaine comme active ; gardez vos distances et appelez les secours immédiatement.',
        },
      },
    },
    'burns:node:electrical-responsiveness-check': {
      title: 'Après coupure électrique : vérifier réaction et respiration',
      instructionText:
        'Une fois le courant sûrement coupé, contrôlez la réaction et la respiration normale pendant 10 secondes maximum avant toute évaluation urgente.',
      rationaleText:
        'Un choc électrique peut provoquer un arrêt brutal et impose toujours un bilan médical urgent.',
      questionPrompt: 'La personne est-elle réactive et respire-t-elle normalement maintenant que le courant est coupé ?',
      options: {
        'burns:opt:electrical-responsive-breathing': {
          label: 'Oui, consciente et respire normalement (bilan urgent nécessaire)',
        },
        'burns:opt:electrical-unresponsive': {
          label: 'Non, inconsciente ou respiration anormale',
        },
        'burns:opt:electrical-response-unsure': {
          label: 'Incertain sur la réaction ou la respiration',
          uncertaintyNote:
            'Basculez immédiatement vers le protocole Personne inconsciente et contrôle respiratoire si le doute persiste.',
        },
      },
    },
    'burns:node:electrical-hold-back': {
      title: 'Rester à l’écart et alerter immédiatement les secours',
      instructionText:
        'Restez loin de toute source électrique suspectée active et appelez aussitôt les secours locaux ou le gestionnaire réseau.',
      rationaleText: 'Protéger le sauveteur évite une seconde victime d’électrisation.',
      options: {},
    },
    'burns:node:escalate-unresponsive': {
      title: 'Appeler les secours et passer au protocole Personne inconsciente',
      instructionText:
        'Gardez les secours sur haut-parleur, ouvrez le protocole Personne inconsciente, contrôlez la respiration sur 10 secondes et débutez la RCP si absente.',
      rationaleText: 'Toute perte de conscience ou d’arrêt respiratoire exige la réanimation d’urgence.',
      options: {},
    },
    'burns:node:isolate-thermal': {
      title: 'Éloigner de la source de chaleur en sécurité',
      instructionText:
        'Écartez la personne de la source chaude et éteignez toute flamme en sécurité.',
      rationaleText: 'Stopper la chaleur évite l’approfondissement de la brûlure.',
      questionPrompt: 'Confirmez que la source de chaleur est arrêtée avant de refroidir :',
      options: {
        'burns:opt:thermal-isolated-done': {
          label: 'Fait, vérifier les signes respiratoires et de gravité',
        },
      },
    },
    'burns:node:airway-risk-screen': {
      title: 'Rechercher brûlure du visage, fumées ou critères de gravité',
      instructionText:
        'Vérifiez toute brûlure du visage, de la bouche ou de la gorge, inhalation de fumées, voix rauque, poils nasaux brûlés, peau blanche ou carbonisée insensible, ou grande étendue.',
      rationaleText:
        'Un œdème des voies aériennes peut s’aggraver vite et impose un transport médical urgent même pendant le refroidissement.',
      questionPrompt:
        'Y a-t-il brûlure du visage ou voies respiratoires, fumées, gêne respiratoire ou zone à haut risque ?',
      options: {
        'burns:opt:high-risk-present': {
          label: 'Oui (appeler les secours maintenant tout en refroidissant)',
        },
        'burns:opt:no-airway-risk': { label: 'Aucun signe respiratoire ou d’inhalation' },
        'burns:opt:airway-risk-unsure': {
          label: 'Incertain de la gravité',
          uncertaintyNote:
            'Traitez toute étendue ou atteinte respiratoire incertaine avec prudence et demandez un avis urgent.',
        },
      },
    },
    'burns:node:cool-running-water': {
      title: 'Refroidir la brûlure thermique à l’eau courante (20 minutes)',
      instructionText:
        'Passez uniquement la zone brûlée sous l’eau courante fraîche ou tiède pendant 20 minutes dès que possible. N’appliquez jamais de glace, de beurre ni de crème, et évitez l’hypothermie chez le jeune enfant ou la personne âgée.',
      rationaleText:
        'L’eau courante dissipe la chaleur tissulaire sans léser la peau contrairement à la glace.',
      questionPrompt: 'Le refroidissement à l’eau a-t-il démarré ou abouti sans complication ?',
      suggestedTimerLabel: 'Objectif 20 minutes de refroidissement (NHS)',
      options: {
        'burns:opt:cooling-done': { label: 'Refroidi à l’eau courante, poursuivre' },
        'burns:opt:breathing-worsened-during-cooling': {
          label: 'La respiration est devenue difficile pendant le refroidissement',
        },
      },
    },
    'burns:node:chemical-rinse': {
      title: 'Brosser la poudre sèche puis rincer la brûlure chimique en continu',
      instructionText:
        'Époussetez avec soin toute poudre sèche sans vous contaminer, puis rincez abondamment à l’eau claire courante (peau ou yeux) jusqu’à l’atténuation ou l’avis médical en orientant l’eau vers l’extérieur.',
      rationaleText:
        'La dilution continue stoppe l’action chimique sans piéger le produit sous un pansement.',
      questionPrompt: 'Poursuivre le rinçage continu et organiser l’évaluation d’urgence :',
      options: {
        'burns:opt:chemical-rinsing-ems': {
          label: 'Rinçage continu en cours, voir évaluation urgente',
        },
        'burns:opt:chemical-collapsed': {
          label: 'La personne est devenue inconsciente ou ne respire plus',
        },
        'burns:opt:chemical-rinse-unsure': {
          label: 'Incertain sur le produit ou la durée du rinçage',
          uncertaintyNote:
            'Poursuivez le rinçage abondant en éloignant l’eau des zones saines tout en restant en ligne avec les secours.',
        },
      },
    },
    'burns:node:remove-jewelry': {
      title: 'Retirer doucement bijoux et vêtements non collés à proximité',
      instructionText:
        'Ôtez bagues, montres, ceintures ou vêtements non adhérents autour de la brûlure avant que le gonflement n’apparaisse. Ne tirez jamais sur un tissu collé.',
      rationaleText: 'L’œdème peut comprimer rapidement la circulation sous les bagues ou sangles.',
      questionPrompt: 'Les objets ou vêtements non collés autour sont-ils retirés ?',
      options: {
        'burns:opt:items-cleared': {
          label: 'Fait, passer au recouvrement stérile sans serrer',
        },
      },
    },
    'burns:node:loose-cling-film': {
      title: 'Protéger sans serrer et ne jamais percer les cloques',
      instructionText:
        'Posez un film alimentaire propre à plat sans serrer (ou sac plastique propre pour une main, ou compresse stérile non pelucheuse). N’enroulez jamais circulairement autour d’un membre, ne couvrez pas le visage avec du film et ne percez aucune cloque.',
      rationaleText: 'Protège les terminaisons nerveuses et limite l’infection sans garrotter.',
      questionPrompt: 'La brûlure est-elle protégée sans compression ?',
      options: {
        'burns:opt:covered-done': { label: 'Protégée sûrement, vérifier les critères d’urgence' },
      },
    },
    'burns:node:urgent-evaluation': {
      title: 'Organiser une évaluation médicale urgente selon les critères de gravité',
      instructionText:
        'Contactez les secours ou consultez en urgence pour brûlure du visage, bouche, gorge, mains, pieds, articulations, organes génitaux, origine chimique ou électrique, grande surface, peau profonde ou carbonisée, inhalation de fumées ou nourrisson.',
      rationaleText: 'Les brûlures à risque nécessitent une prise en charge spécialisée rapide.',
      questionPrompt: 'Un critère de gravité ou une aggravation respiratoire est-il présent ?',
      options: {
        'burns:opt:ems-called-or-small-burn': {
          label: 'Prêt pour le rapport de transmission',
        },
        'burns:opt:became-unresponsive': {
          label: 'Personne devenue inconsciente ou arrêt respiratoire',
        },
        'burns:opt:urgent-eval-unsure': {
          label: 'Incertain si un avis urgent est nécessaire',
          uncertaintyNote:
            'Par prudence devant une profondeur ou étendue incertaine, contactez les secours ou un médecin.',
        },
      },
    },
    'burns:node:handover-ready': {
      title: 'Maintenir au chaud hors zone lésée et transmettre les faits',
      instructionText:
        'Indiquez aux secours l’origine (chaleur, nom du produit chimique, tension électrique), la durée du refroidissement et les zones touchées.',
      rationaleText: 'La durée de refroidissement et l’agent causal guident les soins hospitaliers.',
      options: {},
    },

    // 5. breathing-difficulty (5 nodes)
    'breathing-difficulty:node:assess-red-flags': {
      title: 'Vérifier l’élocution, les signes graves et la cause possible',
      instructionText:
        'Évaluez si la personne halète, ne finit pas ses phrases, a les lèvres pâles, grises ou bleues, une douleur thoracique, un gonflement de la gorge ou langue, des crachats de sang, un épuisement ou des signes d’étouffement.',
      rationaleText:
        'Permet de distinguer aussitôt anaphylaxie, étouffement, douleur thoracique et détresse respiratoire.',
      questionPrompt: 'Quelle situation décrit le mieux la gêne respiratoire actuelle ?',
      options: {
        'breathing-difficulty:opt:severe-gasping-cyanosis': {
          label: 'Phrases impossibles, halètement ou lèvres pâles ou bleues',
        },
        'breathing-difficulty:opt:choking-while-eating': {
          label: 'Apparue brutalement en mangeant (étouffement possible)',
        },
        'breathing-difficulty:opt:throat-tongue-swelling': {
          label: 'Gonflement gorge ou langue, ou allergie grave possible',
        },
        'breathing-difficulty:opt:chest-pain-present': {
          label: 'Douleur thoracique ou oppression associée',
        },
        'breathing-difficulty:opt:breathless-speaking-short-phrases': {
          label: 'Essoufflement sans gonflement, étouffement ni douleur thoracique',
        },
        'breathing-difficulty:opt:initial-screen-unsure': {
          label: 'Incertain sur la cause de la gêne respiratoire',
          uncertaintyNote:
            'Appelez les secours si la cause d’une détresse aiguë est inconnue et gardez la personne assise droite.',
        },
      },
    },
    'breathing-difficulty:node:upright-posture': {
      title: 'Installer en position assise droite et desserrer le col',
      instructionText:
        'Arrêtez tout effort, aidez la personne à s’asseoir bien droite ou légèrement penchée en avant sans l’entourer de trop près, desserrez le col et ne la forcez jamais à s’allonger.',
      rationaleText: 'La position assise facilite le travail du diaphragme et limite l’oppression.',
      questionPrompt:
        'La personne dispose-t-elle de son propre inhalateur de secours prescrit (asthme ou BPCO) ?',
      options: {
        'breathing-difficulty:opt:has-own-inhaler': {
          label: 'Oui, inhalateur personnel prescrit disponible',
        },
        'breathing-difficulty:opt:no-personal-inhaler': {
          label: 'Aucun inhalateur personnel disponible',
        },
        'breathing-difficulty:opt:inhaler-unsure': {
          label: 'Incertain si cet inhalateur lui est prescrit',
          uncertaintyNote:
            'N’utilisez jamais l’inhalateur d’une autre personne ; appelez immédiatement les secours.',
        },
      },
    },
    'breathing-difficulty:node:prescribed-inhaler': {
      title: 'Aider avec son propre inhalateur prescrit selon son plan d’action',
      instructionText:
        'Aidez la personne à utiliser son propre inhalateur de secours prescrit conformément à son ordonnance ou plan d’action (avec chambre d’inhalation si disponible). N’utilisez jamais celui d’un tiers.',
      rationaleText:
        'Le bronchodilatateur prescrit lève le bronchospasme selon le protocole personnel.',
      questionPrompt:
        'Comment évolue la respiration au repos assis et après l’inhalateur personnel ?',
      options: {
        'breathing-difficulty:opt:breathing-improved': {
          label: 'Respiration apaisée, parole plus facile',
        },
        'breathing-difficulty:opt:no-improvement-worsening': {
          label: 'Aucune amélioration ou aggravation',
        },
        'breathing-difficulty:opt:became-unresponsive': {
          label: 'Effondrement ou arrêt d’une respiration normale',
        },
        'breathing-difficulty:opt:post-inhaler-unsure': {
          label: 'Incertain si la respiration s’améliore',
          uncertaintyNote: 'Appelez les secours si le soulagement reste lent ou incertain.',
        },
      },
    },
    'breathing-difficulty:node:ems-escalate': {
      title: 'Appeler les secours et surveiller sans relâche',
      instructionText:
        'Appelez immédiatement votre numéro d’urgence local sur haut-parleur, gardez la personne assise droite, ne la laissez jamais conduire et débutez la RCP si elle perd conscience sans respiration normale.',
      rationaleText:
        'L’absence de soulagement rapide ou d’inhalateur prescrit expose à une détresse sévère.',
      options: {},
    },
    'breathing-difficulty:node:handover-ready': {
      title: 'Poursuivre la surveillance et préparer le suivi médical',
      instructionText:
        'Ne laissez pas la personne seule, organisez un avis médical même après amélioration et gardez son plan d’action à portée.',
      rationaleText: 'Une rechute peut survenir rapidement après une première amélioration.',
      options: {},
    },

    // 6. chest-pain (7 nodes)
    'chest-pain:node:call-ems-first': {
      title: 'Appeler immédiatement les secours sur haut-parleur',
      instructionText:
        'Considérez toute douleur, pression, oppression ou serrement thoracique inexpliqué comme une urgence cardiaque possible. Appelez sans attendre votre numéro d’urgence local sur haut-parleur.',
      rationaleText:
        'La prise en charge médicalisée rapide limite les lésions cardiaques et assure une défibrillation immédiate si besoin.',
      questionPrompt: 'Avez-vous appelé les secours locaux sur haut-parleur ?',
      options: {
        'chest-pain:opt:ems-called-yes': { label: 'Oui, secours appelés sur haut-parleur' },
        'chest-pain:opt:calling-now': { label: 'Pas encore, appel aux secours en cours' },
        'chest-pain:opt:ems-status-unsure': {
          label: 'Incertain si quelqu’un a déjà appelé les secours',
          uncertaintyNote:
            'En cas de doute, appelez immédiatement sur haut-parleur tout en laissant la personne immobile.',
        },
      },
    },
    'chest-pain:node:rest-seated': {
      title: 'Arrêter tout effort et installer en position assise soutenue',
      instructionText:
        'Interrompez tout mouvement immédiatement. Installez la personne calmement, adossée et soutenue, genoux légèrement pliés. Ne la laissez ni marcher ni conduire.',
      rationaleText: 'Tout effort augmente le besoin en oxygène du cœur.',
      questionPrompt:
        'La personne porte-t-elle son propre traitement prescrit contre l’angine de poitrine ?',
      options: {
        'chest-pain:opt:has-angina-meds': { label: 'Oui, traitement prescrit disponible' },
        'chest-pain:opt:no-angina-meds': { label: 'Pas de traitement pour angor' },
        'chest-pain:opt:angina-unsure': { label: 'Incertain sur le traitement personnel' },
      },
    },
    'chest-pain:node:angina-medication': {
      title: 'Aider uniquement avec son traitement personnel prescrit',
      instructionText:
        'Aidez la personne à prendre son propre spray ou comprimé contre l’angor selon son ordonnance habituelle.',
      rationaleText: 'Aide au soulagement d’un angor connu en attendant l’équipe médicale.',
      questionPrompt:
        'Maintenez le repos assis et vérifiez les consignes du régulateur concernant l’aspirine :',
      options: {
        'chest-pain:opt:angina-meds-taken': {
          label: 'Traitement aidé selon ordonnance, vérifier le régulateur',
        },
      },
    },
    'chest-pain:node:dispatcher-aspirin-screen': {
      title: 'Vérification stricte avec le régulateur avant toute aspirine',
      instructionText:
        'Signalez au régulateur si un adulte conscient dispose d’aspirine non enrobée à proximité. Ne donnez JAMAIS d’aspirine avant 16 ans, en cas d’allergie, de risque hémorragique ou contre-indication, ou sans consigne claire du régulateur ou médecin.',
      rationaleText:
        'Évite toute administration inappropriée si une contre-indication existe.',
      questionPrompt:
        'Le régulateur ou médecin a-t-il indiqué de donner de l’aspirine à un adulte alerte sans contre-indication ?',
      options: {
        'chest-pain:opt:aspirin-dispatcher-advised': {
          label: 'Oui, recommandé par le régulateur et sûr',
        },
        'chest-pain:opt:aspirin-not-advised-or-contraindicated': {
          label: 'Non, contre-indiqué ou non demandé par le régulateur',
        },
        'chest-pain:opt:aspirin-unsure': {
          label: 'Incertain, ne pas donner d’aspirine',
          uncertaintyNote:
            'Ne donnez jamais d’aspirine en cas de doute ou sans instruction médicale directe.',
        },
      },
    },
    'chest-pain:node:monitor-cpr-ready': {
      title: 'Surveiller conscience, respiration et douleur jusqu’aux secours',
      instructionText:
        'Observez l’extension de la douleur (mâchoire, cou, dos, bras), les sueurs froides, nausées et respiration. Tenez-vous prêt à allonger à plat et débuter la RCP si la personne s’effondre.',
      rationaleText: 'Un arrêt cardiaque soudain peut survenir durant une douleur thoracique.',
      questionPrompt: 'Quel est l’état de la personne actuellement ?',
      options: {
        'chest-pain:opt:stable-seated-waiting': {
          label: 'Toujours alerte et au repos en attendant les secours',
        },
        'chest-pain:opt:pain-worsened': {
          label: 'Douleur, sueurs ou essoufflement en aggravation',
          uncertaintyNote:
            'Gardez le régulateur sur haut-parleur, maintenez le repos strict sans effort et préparez la RCP si perte de conscience ou d’air.',
        },
        'chest-pain:opt:collapsed-unresponsive': {
          label: 'Effondrée, inconsciente ou ne respire plus normalement',
        },
        'chest-pain:opt:monitoring-unsure': {
          label: 'Incertain si l’état change',
          uncertaintyNote:
            'Maintenez le repos au calme avec les secours sur haut-parleur et soyez prêt à débuter la RCP si perte de réaction.',
        },
      },
    },
    'chest-pain:node:collapse-cpr': {
      title: 'Effondrement sur douleur thoracique : RCP immédiate',
      instructionText:
        'Allongez aussitôt la personne sur le dos sur un plan dur et ouvrez le protocole Personne inconsciente tout en gardant les secours sur haut-parleur.',
      rationaleText: 'L’arrêt cardiaque impose des compressions thoraciques immédiates.',
      options: {},
    },
    'chest-pain:node:handover-ready': {
      title: 'Prêt pour le bilan transmis aux secours',
      instructionText:
        'Précisez l’heure exacte de début, l’irradiation de la douleur, les sueurs ou essoufflement, et tout médicament pris avec accord médical.',
      rationaleText: 'L’heure précise du début oriente directement les traitements d’urgence.',
      options: {},
    },

    // 7. allergic-reaction (8 nodes)
    'allergic-reaction:node:anaphylaxis-screen': {
      title: 'Rechercher les signes graves respiratoires, laryngés ou généraux',
      instructionText:
        'Vérifiez d’emblée tout gonflement des lèvres, langue ou gorge, voix rauque, gêne à avaler, sifflement, essoufflement, vertige intense ou malaise pour différencier une anaphylaxie d’une urticaire locale.',
      rationaleText:
        'L’anaphylaxie évolue vite et ne doit pas attendre un comprimé antihistaminique.',
      questionPrompt:
        'Existe-t-il un gonflement gorge ou langue, une voix modifiée, une gêne respiratoire ou un vertige important ?',
      options: {
        'allergic-reaction:opt:anaphylaxis-signs-yes': {
          label: 'Oui, signes respiratoires, gorge/voix ou malaise présents',
        },
        'allergic-reaction:opt:mild-localized-only': {
          label: 'Non, plaques cutanées ou démangeaisons légères isolées',
        },
        'allergic-reaction:opt:anaphylaxis-unsure': {
          label: 'Incertain si la réaction est légère ou grave',
          uncertaintyNote:
            'Traitez toute atteinte respiratoire ou générale incertaine comme une anaphylaxie suspectée.',
        },
      },
    },
    'allergic-reaction:node:mild-monitor': {
      title: 'Réaction cutanée localisée : éloigner le déclencheur et surveiller',
      instructionText:
        'Écartez l’allergène suspect sans prise de risque et surveillez étroitement l’apparition de tout signe au niveau de la gorge, voix, respiration ou vertige.',
      rationaleText: 'Une réaction d’abord cutanée peut s’aggraver brusquement en anaphylaxie.',
      questionPrompt: 'Un gonflement, une gêne respiratoire ou un malaise est-il apparu ?',
      options: {
        'allergic-reaction:opt:staying-mild-stable': {
          label: 'Reste limité à une gêne cutanée légère',
        },
        'allergic-reaction:opt:escalated-to-anaphylaxis': {
          label: 'Apparition de gonflement, gêne respiratoire ou vertige',
        },
        'allergic-reaction:opt:mild-progression-unsure': {
          label: 'Incertain si des signes généraux ou laryngés débutent',
          uncertaintyNote:
            'Au moindre doute sur la gorge, le souffle ou un malaise, déclenchez la conduite anaphylaxie.',
        },
      },
    },
    'allergic-reaction:node:autoinjector-check': {
      title: 'Vérifier la disponibilité d’un auto-injecteur d’adrénaline prescrit',
      instructionText:
        'N’attendez pas l’effet d’antihistaminiques oraux face à des signes d’anaphylaxie.',
      rationaleText:
        'L’adrénaline intramusculaire est le traitement d’urgence prioritaire de l’anaphylaxie.',
      questionPrompt:
        'Un auto-injecteur d’adrénaline prescrit à la personne est-il disponible tout de suite ?',
      options: {
        'allergic-reaction:opt:has-prescribed-injector': {
          label: 'Oui, auto-injecteur prescrit disponible',
        },
        'allergic-reaction:opt:no-injector-available': {
          label: 'Aucun auto-injecteur disponible',
        },
        'allergic-reaction:opt:injector-unsure': {
          label: 'Incertain si un auto-injecteur est disponible',
        },
      },
    },
    'allergic-reaction:node:autoinjector': {
      title: 'Administrer l’auto-injecteur prescrit face externe de la cuisse',
      instructionText:
        'Aidez la personne à injecter son auto-injecteur d’adrénaline prescrit à angle droit dans la face externe de la cuisse selon le mode d’emploi du dispositif.',
      rationaleText:
        'L’injection dans le muscle externe de la cuisse freine rapidement le gonflement et la chute de tension.',
      questionPrompt: 'Notez l’heure exacte d’injection et appelez aussitôt les secours :',
      options: {
        'allergic-reaction:opt:injector-administered': {
          label: 'Auto-injecteur administré, alerter les secours maintenant',
        },
      },
    },
    'allergic-reaction:node:call-ems': {
      title: 'Appeler les secours immédiatement et choisir la posture adaptée',
      instructionText:
        'Appelez immédiatement les secours en mentionnant une suspicion d’anaphylaxie, même après utilisation d’adrénaline ou amélioration apparente. Ne relevez jamais brusquement ni ne faites marcher la personne.',
      rationaleText:
        'Le passage brutal debout peut provoquer un collapsus grave ; une surveillance hospitalière reste indispensable.',
      questionPrompt: 'Quelle posture de sécurité correspond aux symptômes actuels ?',
      options: {
        'allergic-reaction:opt:posture-dizzy-shock': {
          label: 'Vertige, faiblesse ou malaise (allongée jambes surélevées)',
        },
        'allergic-reaction:opt:posture-breathing-distress': {
          label: 'Essoufflement sans malaise (assise droite)',
        },
        'allergic-reaction:opt:posture-pregnant': { label: 'Femme enceinte (côté gauche)' },
        'allergic-reaction:opt:posture-mixed-or-unsure': {
          label: 'Essoufflement et vertige ensemble, ou posture incertaine',
          uncertaintyNote:
            'Ne laissez pas la personne se lever ni marcher ; gardez-la immobile dans la position confortable la plus sûre selon l’avis du régulateur.',
        },
      },
    },
    'allergic-reaction:node:position-and-monitor': {
      title: 'Écarter le déclencheur si possible et réévaluer à 5 à 15 minutes',
      instructionText:
        'Maintenez la posture sûre, éloignez l’allergène sans risque, surveillez la respiration en continu et suivez le dispositif ou le régulateur pour un éventuel second auto-injecteur prescrit après 5 à 15 minutes faute d’amélioration.',
      rationaleText:
        'Une réaction persistante ou biphasique peut nécessiter une seconde injection prescrite.',
      questionPrompt: 'Comment évoluent les symptômes ?',
      suggestedTimerLabel: 'Fenêtre de réévaluation 5 à 15 min (NHS / IFRC)',
      options: {
        'allergic-reaction:opt:stabilized-awaiting-ems': {
          label: 'Toujours consciente et en attente des secours',
        },
        'allergic-reaction:opt:no-improvement-second-dose': {
          label:
            'Non améliorée ou aggravée après 5 à 15 min (suivre consigne 2e dose et surveiller)',
          uncertaintyNote:
            'Suivez les consignes du dispositif ou du régulateur pour une seconde dose prescrite tout en surveillant la respiration.',
        },
        'allergic-reaction:opt:collapsed-unresponsive': {
          label: 'Devenue inconsciente ou arrêt respiratoire normal',
        },
        'allergic-reaction:opt:reassessment-unsure': {
          label: 'Incertain si les symptômes s’améliorent',
          uncertaintyNote:
            'Gardez les secours sur haut-parleur, restez immobile et guettez toute aggravation ou perte de conscience.',
        },
      },
    },
    'allergic-reaction:node:collapse-cpr': {
      title: 'Effondrement anaphylactique : démarrer la RCP immédiatement',
      instructionText:
        'Allongez la personne à plat dos immédiatement, gardez les secours sur haut-parleur et ouvrez le protocole Personne inconsciente pour débuter la RCP si la respiration normale est absente.',
      rationaleText:
        'L’arrêt cardiaque au cours d’une anaphylaxie exige une RCP immédiate.',
      options: {},
    },
    'allergic-reaction:node:handover-ready': {
      title: 'Prêt pour le relais aux secours',
      instructionText:
        'Notez l’allergène suspecté, l’heure du début et l’heure exacte de toute dose d’adrénaline administrée jusqu’à l’arrivée médicale.',
      rationaleText: 'Les horaires d’injection guident la surveillance hospitalière.',
      options: {},
    },

    // 8. fainting (8 nodes)
    'fainting:node:collapsed-or-prefaint': {
      title: 'Vérifier s’il y a eu chute au sol ou sensation de malaise éveillé',
      instructionText:
        'Contrôlez d’abord les dangers alentour. En cas de chute, vérifiez immédiatement la réactivité et la respiration normale.',
      rationaleText:
        'Une victime inconsciente sans respiration normale relève d’une urgence cardiaque immédiate.',
      questionPrompt:
        'La personne s’est-elle effondrée au sol ou reste-t-elle éveillée avec sensation de malaise ?',
      options: {
        'fainting:opt:collapsed-unresponsive-or-not-breathing': {
          label: 'Effondrée et inconsciente ou respiration anormale',
        },
        'fainting:opt:collapsed-breathing-normally': {
          label: 'Effondrée mais respire normalement et reprend ses esprits',
        },
        'fainting:opt:awake-feeling-faint': {
          label: 'Éveillée, vertigineuse ou proche du malaise',
        },
        'fainting:opt:stage-unsure': {
          label: 'Incertain si la respiration est normale',
          uncertaintyNote:
            'Si la respiration ou la réaction reste incertaine après chute, basculez aussitôt vers Personne inconsciente.',
        },
      },
    },
    'fainting:node:fall-injury-check': {
      title: 'Vérifier doucement l’absence de blessure ou choc crânien',
      instructionText:
        'Recherchez calmement toute blessure de chute ou choc à la tête. Appelez immédiatement les secours si la personne s’est cogné la tête.',
      rationaleText:
        'Les guides exigent un avis urgent si un choc à la tête ou blessure de chute s’est produit.',
      questionPrompt: 'Une blessure de chute ou un choc à la tête est-il suspecté ?',
      options: {
        'fainting:opt:no-fall-injury': {
          label: 'Aucune blessure ni choc crânien, respiration normale',
        },
        'fainting:opt:head-or-fall-injury-suspected': {
          label: 'Oui, choc à la tête ou blessure lors de la chute',
        },
        'fainting:opt:injury-unsure': { label: 'Incertain concernant une blessure de chute' },
      },
    },
    'fainting:node:prefaint-position-choice': {
      title: 'Choisir une posture sûre pour prévenir la chute',
      instructionText:
        'Aidez la personne à s’allonger à plat jambes surélevées si possible (ou côté gauche en grossesse), ou à s’asseoir tête penchée entre les genoux ou jambes contractées faute de place.',
      rationaleText:
        'Favorise le retour sanguin cérébral avant qu’un malaise ne provoque une chute.',
      questionPrompt: 'Est-il possible et sûr de s’allonger à plat actuellement ?',
      options: {
        'fainting:opt:can-lie-flat': { label: 'Oui, allongement possible sur le dos' },
        'fainting:opt:cannot-lie-flat': { label: 'Pas de place, position assise sûre' },
        'fainting:opt:pregnant-posture': { label: 'Femme enceinte, côté gauche' },
        'fainting:opt:prefaint-posture-unsure': {
          label: 'Incertain sur la meilleure posture sûre',
          uncertaintyNote:
            'Ne relevez jamais vite la personne ; aidez-la à rester assise ou allongée calmement, desserrez le col et surveillez le réveil sous 1 minute.',
        },
      },
    },
    'fainting:node:lie-flat-raise-legs': {
      title: 'Allonger à plat dos et surélever les jambes',
      instructionText:
        'Aidez la personne à s’allonger sur le dos et surélevez doucement ses jambes en appui (ou côté gauche si grossesse).',
      rationaleText: 'Soutient la circulation cérébrale rapidement et prévient les chutes.',
      questionPrompt: 'Desserrer le col et surveiller la récupération :',
      options: {
        'fainting:opt:supine-positioned': { label: 'Allongée jambes surélevées' },
      },
    },
    'fainting:node:head-between-knees': {
      title: 'S’asseoir tête abaissée ou contracter les muscles des jambes',
      instructionText:
        'Asseyez-la tête penchée vers les genoux ou faites croiser et contracter mollets et cuisses pour soutenir la pression artérielle en attendant de pouvoir s’allonger.',
      rationaleText: 'Les manœuvres de contre-pression limitent la perte de connaissance complète.',
      questionPrompt: 'Desserrer le col et vérifier les signes d’alerte :',
      options: {
        'fainting:opt:seated-positioned': { label: 'Assise sûrement, contrôle du réveil' },
      },
    },
    'fainting:node:loosen-check-injury': {
      title: 'Desserrer les vêtements et vérifier le réveil sous 1 minute et les signes d’alerte',
      instructionText:
        'Desserrez le col ou la ceinture et aérez. Un malaise simple cède généralement entre 20 secondes et 1 minute. Ne relevez jamais brusquement, ne jetez pas d’eau et ne donnez rien à boire tant que la vigilance reste diminuée.',
      rationaleText:
        'Un réveil dépassant 1 minute, une douleur thoracique, des palpitations ou un malaise à l’effort ou allongé imposent un avis urgent.',
      questionPrompt:
        'La personne a-t-elle retrouvé une vigilance complète en moins d’1 minute sans signe d’alerte ?',
      suggestedTimerLabel: 'Fenêtre de réveil 20 secondes à 1 minute (NHS)',
      options: {
        'fainting:opt:recovered-quickly-no-redflags': {
          label: 'Oui, éveil complet sous 1 minute, aucun signe d’alerte',
        },
        'fainting:opt:delayed-or-redflags-present': {
          label:
            'Non (plus d’1 min), récidive, douleur thoracique, palpitations ou malaise à l’effort ou allongé',
        },
        'fainting:opt:stopped-breathing': {
          label: 'Inconsciente ou arrêt d’une respiration normale',
        },
        'fainting:opt:recovery-unsure': {
          label: 'Incertain si l’éveil est complet ou s’il existe un signe d’alerte',
        },
      },
    },
    'fainting:node:gradual-recovery': {
      title: 'Lever très progressif et avis médical conseillé',
      instructionText:
        'Laissez allongée au calme jusqu’à stabilisation, relevez très progressivement en position assise, ne donnez de l’eau qu’une fois pleinement réveillée, interdisez la conduite et recommandez une évaluation médicale.',
      rationaleText:
        'Se relever trop vite favorise la rechute ; un bilan recherche les causes sous-jacentes.',
      options: {},
    },
    'fainting:node:escalate-followup': {
      title: 'Appeler les secours pour signes d’alerte ou réveil retardé',
      instructionText:
        'Appelez immédiatement les secours locaux, précisez la durée exacte d’inconscience, l’activité précédente et toute chute, et débutez la RCP si la respiration normale s’arrête.',
      rationaleText:
        'Les malaises prolongés, à l’effort ou allongés comportent un risque sérieux nécessitant un bilan rapide.',
      options: {},
    },
  },
};
