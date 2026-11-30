import assert from 'node:assert/strict';
import test from 'node:test';
import { PROTOCOL_GRAPHS } from '../src/data/protocolGraphs.ts';
import { ar } from '../src/i18n/ar.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import {
  getLocalizedUnknownKeyLabel,
  PROTOCOL_GRAPH_TRANSLATIONS,
} from '../src/i18n/protocolCompanion/index.ts';
import {
  clearSavedIncidentDraft,
  DRAFT_RETENTION_HOURS,
  loadSavedIncidentDraft,
  saveIncidentDraft,
  setDraftPersistenceEnabled,
} from '../src/lib/draftStorage.ts';
import {
  buildCompanionHandoffProjection,
  formatReliableClockTime,
  startProtocolCompanionSession,
  submitExplicitOptionChoice,
} from '../src/lib/protocolCompanionSession.ts';
import {
  doesVoiceMatchLocale,
  inspectSpeechCapability,
  pauseSpeechPlayback,
  resumeSpeechPlayback,
  selectMatchingSystemVoice,
  startSpeechSynthesisPlayback,
  stopSpeechPlayback,
  type SpeechPlaybackStatus,
  type SpeechSynthesisRuntimeLike,
  type SpeechUtteranceLike,
  type SpeechVoiceLike,
} from '../src/lib/speechSynthesis.ts';
import type {
  IncidentDraft,
  Locale,
  LocationState,
  SessionAiAssist,
  UserProfile,
} from '../src/types/app.ts';
import { buildSafeTelHref } from '../src/utils/emergencyDial.ts';
import { copyHandoffText, shareHandoffText } from '../src/utils/handoffShare.ts';
import {
  buildHandoffSummary,
  resolveEffectiveStatuses,
} from '../src/utils/handoffSummary.ts';

const BASE_EMPTY_DRAFT: IncidentDraft = {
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
  status: 'granted',
  shareInHandoff: false,
  latitude: 48.85661,
  longitude: 2.35222,
  accuracyMeters: 12,
  manualLocation: '14 Rue de Rivoli, Paris',
};

const AUTHORIZED_LOCATION: LocationState = {
  ...HIDDEN_LOCATION,
  shareInHandoff: true,
};

const BASE_PROFILE: UserProfile = {
  displayName: 'Sam',
  localEmergencyNumber: '112',
  medicalNotes: 'Severe peanut allergy; carries auto-injector',
  includeMedicalNotesInHandoff: false,
};

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

function withMockBrowserStorage(fn: (storage: Storage) => void): void {
  const globalRecord = globalThis as unknown as { window?: { localStorage: Storage } };
  const hadWindow = Object.prototype.hasOwnProperty.call(globalRecord, 'window');
  const previousWindow = globalRecord.window;
  const storage = createMemoryStorage();
  globalRecord.window = { localStorage: storage };

  try {
    fn(storage);
  } finally {
    if (hadWindow) {
      globalRecord.window = previousWindow;
    } else {
      delete globalRecord.window;
    }
  }
}

function createFakeUtterance(text: string): SpeechUtteranceLike {
  return {
    text,
    lang: '',
    rate: 1,
    pitch: 1,
    voice: null,
    onstart: null,
    onpause: null,
    onresume: null,
    onend: null,
    onerror: null,
  };
}

test('handoff summary distinguishes user facts from AI wording, confirmed actions, reported changes, unknowns, timestamps, and authorized location', () => {
  const tStart = Date.UTC(2026, 10, 29, 14, 15, 0);
  const tStep1 = tStart + 60_000;
  const tStep2 = tStart + 120_000;
  const tStep3 = tStart + 180_000;

  let session = startProtocolCompanionSession('severe-bleeding', BASE_EMPTY_DRAFT, tStart);
  session = submitExplicitOptionChoice(
    session,
    'severe-bleeding:opt:safe-ems-started',
    tStep1,
  ).nextSession;
  session = submitExplicitOptionChoice(
    session,
    'severe-bleeding:opt:object-present',
    tStep2,
  ).nextSession;
  session = submitExplicitOptionChoice(
    session,
    'severe-bleeding:opt:embedded-stabilized-done',
    tStep3,
  ).nextSession;

  const projection = buildCompanionHandoffProjection(session, 'en', en);
  assert.ok(projection);
  assert.equal(projection.confirmedChecks.length, 1);
  assert.equal(projection.reportedChanges.length, 1);
  assert.equal(projection.confirmedActions.length, 1);

  const aiAssist: SessionAiAssist = {
    summary: 'Possible deep laceration on right forearm after broken glass contact.',
    facts: ['Right forearm laceration', 'Glass cut mechanism'],
  };

  const draft: IncidentDraft = {
    subject: 'someone',
    topicId: 'severe-bleeding',
    whatHappened: 'Cut forearm on shattered kitchen glass',
    observedSigns: ['severe_bleeding'],
    responsiveness: 'responsive',
    normalBreathing: 'normal',
    incidentTime: 'Just now',
    notes: 'Pressing clean kitchen towel over wound.',
    customSummary: null,
  };

  const hiddenSummary = buildHandoffSummary(
    draft,
    HIDDEN_LOCATION,
    BASE_PROFILE,
    en,
    aiAssist,
    projection,
  );

  // Selected topic, user situation, and AI-drafted wording stay distinct
  assert.ok(
    hiddenSummary.includes(
      `${en.handoff.summaryTemplate.selectedTopic}: ${en.topics['severe-bleeding'].title}`,
    ),
  );
  assert.ok(
    hiddenSummary.includes(
      `${en.handoff.summaryTemplate.whatHappened}: Cut forearm on shattered kitchen glass`,
    ),
  );
  assert.ok(
    hiddenSummary.includes(`${en.handoff.summaryTemplate.aiDraftedWording}: ${aiAssist.summary}`),
  );
  assert.ok(
    hiddenSummary.includes(
      `${en.handoff.summaryTemplate.aiExtractedFacts}: Right forearm laceration, Glass cut mechanism`,
    ),
  );

  // Confirmed checks vs confirmed attempted actions vs reported worsening
  assert.ok(hiddenSummary.includes(`${en.handoff.summaryTemplate.confirmedChecks}:`));
  assert.ok(hiddenSummary.includes(`${en.handoff.summaryTemplate.confirmedActions}:`));
  assert.ok(hiddenSummary.includes(`${en.handoff.summaryTemplate.reportedChanges}:`));

  // Session timestamps included cleanly without faked clocks
  const expectedStartClock = formatReliableClockTime(tStart, 'en');
  assert.ok(expectedStartClock);
  assert.ok(hiddenSummary.includes(expectedStartClock));

  // Location & medical notes must stay hidden unless explicitly shared
  assert.ok(hiddenSummary.includes(en.handoff.summaryTemplate.locationHidden));
  assert.ok(!hiddenSummary.includes('48.85661'));
  assert.ok(!hiddenSummary.includes('Rue de Rivoli'));
  assert.ok(!hiddenSummary.includes('peanut allergy'));

  // Enabling sharing explicitly exposes location and medical notes
  const sharedSummary = buildHandoffSummary(
    draft,
    AUTHORIZED_LOCATION,
    { ...BASE_PROFILE, includeMedicalNotesInHandoff: true },
    en,
    aiAssist,
    projection,
  );
  assert.ok(sharedSummary.includes('14 Rue de Rivoli, Paris | GPS: 48.85661, 2.35222'));
  assert.ok(sharedSummary.includes('Severe peanut allergy; carries auto-injector'));
});

test('uncertain and blocked choices never become completed actions, unknowns project cleanly, and invalid timestamps are omitted', () => {
  // Use 0ms unreliable timestamp to verify timeline never invents fake HH:MM values
  let session = startProtocolCompanionSession('burns', BASE_EMPTY_DRAFT, 0);
  session = submitExplicitOptionChoice(session, 'burns:opt:cause-electrical', 0).nextSession;
  session = submitExplicitOptionChoice(session, 'burns:opt:power-status-unsure', 0).nextSession;

  const projection = buildCompanionHandoffProjection(session, 'en', en);
  assert.ok(projection);
  assert.equal(projection.formattedStartTime, null);
  assert.equal(projection.confirmedActions.length, 0);
  assert.ok(projection.unknownDetails.length > 0);
  assert.equal(projection.entries[0]?.formattedTime, null);

  // Blocked branch test on unresponsive responder path (responds-alert -> unresolved-pending-clinical-review)
  let blockedSession = startProtocolCompanionSession(
    'unresponsive',
    BASE_EMPTY_DRAFT,
    1_700_000_000_000,
  );
  blockedSession = submitExplicitOptionChoice(
    blockedSession,
    'unresponsive:opt:scene-safe-yes',
    1_700_000_010_000,
  ).nextSession;
  blockedSession = submitExplicitOptionChoice(
    blockedSession,
    'unresponsive:opt:responds-alert',
    1_700_000_020_000,
  ).nextSession;

  const blockedProj = buildCompanionHandoffProjection(blockedSession, 'en', en);
  assert.ok(blockedProj);
  assert.equal(blockedProj.confirmedActions.length, 0);
  assert.ok(blockedProj.blockedStopNotes.length >= 1);

  const summary = buildHandoffSummary(
    BASE_EMPTY_DRAFT,
    HIDDEN_LOCATION,
    BASE_PROFILE,
    en,
    null,
    projection,
  );
  assert.ok(summary.includes(`${en.handoff.summaryTemplate.unknownOrUnanswered}:`));
  assert.ok(!summary.includes('[00:00]'));
});

test('resolveEffectiveStatuses prioritizes non-unknown draft overrides and falls back to companion session findings', () => {
  let session = startProtocolCompanionSession('unresponsive', BASE_EMPTY_DRAFT);
  session = submitExplicitOptionChoice(session, 'unresponsive:opt:scene-safe-yes').nextSession;
  session = submitExplicitOptionChoice(session, 'unresponsive:opt:no-response').nextSession;
  const projection = buildCompanionHandoffProjection(session, 'en', en);

  const derivedOnly = resolveEffectiveStatuses(BASE_EMPTY_DRAFT, projection);
  assert.equal(derivedOnly.responsiveness, 'unresponsive');

  const userOverridden = resolveEffectiveStatuses(
    { ...BASE_EMPTY_DRAFT, responsiveness: 'responsive', normalBreathing: 'normal' },
    projection,
  );
  assert.equal(userOverridden.responsiveness, 'responsive');
  assert.equal(userOverridden.normalBreathing, 'normal');
});

test('draft storage preserves opt-in drafts across reload, expires after 4 hours, purges corruption, and excludes GPS/AI/companion secrets', () => {
  const realDateNow = Date.now;
  let now = 1_760_000_000_000;
  Date.now = () => now;

  try {
    withMockBrowserStorage((storage) => {
      setDraftPersistenceEnabled(true);

      const dirtyPayload = {
        ...BASE_EMPTY_DRAFT,
        subject: 'someone' as const,
        topicId: 'choking' as const,
        whatHappened: 'Coughing forcefully at dinner table',
        responsiveness: 'responsive' as const,
        normalBreathing: 'abnormal' as const,
        // Extra fields must be stripped before hitting storage
        gpsCoordinates: '48.85, 2.35',
        companionTimeline: [{ nodeId: 'secret' }],
        aiResponse: 'Should not persist',
      } as unknown as IncidentDraft;

      assert.equal(saveIncidentDraft(dirtyPayload), true);
      const rawStored = storage.getItem('resq-ai:incident-draft:v2') ?? '';
      assert.ok(rawStored.length > 0);
      assert.ok(!rawStored.includes('48.85'));
      assert.ok(!rawStored.includes('companionTimeline'));
      assert.ok(!rawStored.includes('aiResponse'));

      // Reload well inside 4h window restores draft intact
      now += (DRAFT_RETENTION_HOURS - 1) * 60 * 60 * 1000;
      const loadedFresh = loadSavedIncidentDraft(BASE_EMPTY_DRAFT);
      assert.equal(loadedFresh.hasSavedDraft, true);
      assert.equal(loadedFresh.draft.topicId, 'choking');
      assert.equal(loadedFresh.draft.whatHappened, 'Coughing forcefully at dinner table');

      // Moving past 4h TTL expires and deletes stored draft
      now += 2 * 60 * 60 * 1000;
      const loadedExpired = loadSavedIncidentDraft(BASE_EMPTY_DRAFT);
      assert.equal(loadedExpired.hasSavedDraft, false);
      assert.equal(storage.getItem('resq-ai:incident-draft:v2'), null);

      // Corrupted JSON gets cleaned automatically
      storage.setItem('resq-ai:incident-draft:v2', '{broken-json');
      const loadedCorrupted = loadSavedIncidentDraft(BASE_EMPTY_DRAFT);
      assert.equal(loadedCorrupted.hasSavedDraft, false);
      assert.equal(storage.getItem('resq-ai:incident-draft:v2'), null);

      // Disabling persistence immediately removes stored drafts
      saveIncidentDraft({
        ...BASE_EMPTY_DRAFT,
        whatHappened: 'Temporary note',
      });
      assert.ok(storage.getItem('resq-ai:incident-draft:v2'));
      setDraftPersistenceEnabled(false);
      assert.equal(storage.getItem('resq-ai:incident-draft:v2'), null);

      clearSavedIncidentDraft();
    });
  } finally {
    Date.now = realDateNow;
  }
});

test('copyHandoffText, shareHandoffText fallbacks, and buildSafeTelHref behave safely under failure conditions', async () => {
  // Primary async clipboard succeeds
  assert.equal(
    await copyHandoffText('summary text', {
      writeClipboard: async () => undefined,
      execCommandCopy: () => false,
    }),
    'clipboard',
  );

  // Async clipboard failure falls back cleanly to execCommand copy
  assert.equal(
    await copyHandoffText('summary text', {
      writeClipboard: async () => {
        throw new Error('Clipboard blocked');
      },
      execCommandCopy: () => true,
    }),
    'exec-command',
  );

  // Both copy paths fail cleanly
  assert.equal(
    await copyHandoffText('summary text', {
      writeClipboard: async () => {
        throw new Error('Clipboard blocked');
      },
      execCommandCopy: () => false,
    }),
    'failed',
  );

  // Native share success returns shared without calling clipboard
  let fallbackTriggered = false;
  assert.equal(
    await shareHandoffText(
      { title: 'Handoff', text: 'Body' },
      {
        nativeShare: async () => undefined,
        writeClipboard: async () => {
          fallbackTriggered = true;
        },
      },
    ),
    'shared',
  );
  assert.equal(fallbackTriggered, false);

  // Native share AbortError returns cancelled without triggering clipboard fallback
  const abortError = new Error('User cancelled share sheet');
  abortError.name = 'AbortError';
  assert.equal(
    await shareHandoffText(
      { title: 'Handoff', text: 'Body' },
      {
        nativeShare: async () => {
          throw abortError;
        },
        writeClipboard: async () => {
          fallbackTriggered = true;
        },
      },
    ),
    'cancelled',
  );
  assert.equal(fallbackTriggered, false);

  // Unsupported or non-abort share error falls back cleanly to clipboard copy
  assert.equal(
    await shareHandoffText(
      { title: 'Handoff', text: 'Body' },
      {
        nativeShare: async () => {
          throw new Error('Share target unavailable');
        },
        writeClipboard: async () => {
          fallbackTriggered = true;
        },
      },
    ),
    'fallback-copied',
  );
  assert.equal(fallbackTriggered, true);

  // Safe tel URI builder rejects invalid / empty / dangerous inputs
  assert.equal(buildSafeTelHref('112'), 'tel:112');
  assert.equal(buildSafeTelHref(' +33 15 '), 'tel:+3315');
  assert.equal(buildSafeTelHref('javascript:alert(1)'), 'tel:1'); // strips non-phone characters safely
  assert.equal(buildSafeTelHref('abc---'), null);
  assert.equal(buildSafeTelHref('   '), null);
});

test('speech synthesis inspects EN/FR/AR system voices honestly and manages Play, Pause, Resume, Stop lifecycle', () => {
  const voicesEnFr: SpeechVoiceLike[] = [
    { name: 'English UK Local', lang: 'en-GB', localService: true, default: true },
    { name: 'French France', lang: 'fr_FR', localService: false, default: false },
  ];

  // Missing runtime -> unsupported
  assert.equal(inspectSpeechCapability('en', null).availability, 'unsupported');

  // Empty getVoices -> no-voices-loaded
  const emptySynth: SpeechSynthesisRuntimeLike = {
    speaking: false,
    paused: false,
    getVoices: () => [],
    speak: () => undefined,
    cancel: () => undefined,
  };
  assert.equal(inspectSpeechCapability('en', emptySynth).availability, 'no-voices-loaded');

  // Requesting Arabic when only EN/FR voices exist must report missing-locale-voice (no silent fallback)
  const enFrSynth: SpeechSynthesisRuntimeLike = {
    speaking: false,
    paused: false,
    getVoices: () => voicesEnFr,
    speak: () => undefined,
    pause: () => undefined,
    resume: () => undefined,
    cancel: () => undefined,
  };
  assert.equal(inspectSpeechCapability('ar', enFrSynth).availability, 'missing-locale-voice');
  assert.equal(selectMatchingSystemVoice(voicesEnFr, 'ar'), null);
  assert.equal(doesVoiceMatchLocale('ar_SA', 'ar'), true);
  assert.equal(doesVoiceMatchLocale('en-US', 'ar'), false);

  const frInspection = inspectSpeechCapability('fr', enFrSynth);
  assert.equal(frInspection.availability, 'ready');
  assert.equal(frInspection.matchedVoiceName, 'French France');
  assert.equal(frInspection.canPauseResume, true);

  // Refusing playback when voice for locale is absent
  const arRefusal = startSpeechSynthesisPlayback({
    text: 'ملخص الطوارئ',
    locale: 'ar',
    synth: enFrSynth,
    createUtterance: createFakeUtterance,
    onStatusChange: () => undefined,
  });
  assert.equal(arRefusal.started, false);
  assert.equal(arRefusal.reason, 'missing-locale-voice');

  // Full EN lifecycle test with Play, Pause, Resume, Stop, and error/cancel distinction
  const spokenUtterances: SpeechUtteranceLike[] = [];
  let cancelCount = 0;
  let pausedCalled = false;
  let resumedCalled = false;
  const statuses: SpeechPlaybackStatus[] = [];

  const fullSynth: SpeechSynthesisRuntimeLike = {
    speaking: false,
    paused: false,
    getVoices: () => [
      ...voicesEnFr,
      { name: 'Arabic Saudi', lang: 'ar-SA', localService: true },
    ],
    speak(utterance) {
      spokenUtterances.push(utterance);
      utterance.onstart?.();
    },
    pause() {
      pausedCalled = true;
      spokenUtterances[spokenUtterances.length - 1]?.onpause?.();
    },
    resume() {
      resumedCalled = true;
      spokenUtterances[spokenUtterances.length - 1]?.onresume?.();
    },
    cancel() {
      cancelCount += 1;
      spokenUtterances[spokenUtterances.length - 1]?.onerror?.({ error: 'canceled' });
    },
  };

  assert.equal(inspectSpeechCapability('ar', fullSynth).availability, 'ready');

  const startRes = startSpeechSynthesisPlayback({
    text: 'Patient unresponsive. Emergency call initiated.',
    locale: 'en',
    synth: fullSynth,
    createUtterance: createFakeUtterance,
    onStatusChange: (status) => statuses.push(status),
  });
  assert.equal(startRes.started, true);
  assert.equal(spokenUtterances.length, 1);
  assert.equal(spokenUtterances[0]?.lang, 'en-GB');
  assert.equal(pauseSpeechPlayback(fullSynth), true);
  assert.equal(pausedCalled, true);
  assert.equal(resumeSpeechPlayback(fullSynth), true);
  assert.equal(resumedCalled, true);
  stopSpeechPlayback(fullSynth);
  assert.ok(cancelCount >= 2);
  assert.deepEqual(statuses, ['speaking', 'speaking', 'paused', 'speaking', 'idle']);

  // Real error sets error state (unlike canceled/interrupted)
  const errStatuses: SpeechPlaybackStatus[] = [];
  startSpeechSynthesisPlayback({
    text: 'Test audio',
    locale: 'en',
    synth: {
      ...fullSynth,
      cancel: () => undefined,
      speak(u) {
        u.onerror?.({ error: 'audio-hardware' });
      },
    },
    createUtterance: createFakeUtterance,
    onStatusChange: (s) => errStatuses.push(s),
  });
  assert.equal(errStatuses[errStatuses.length - 1], 'error');
});

test('all graph unknownKeys and Phase D UI copy are localized in EN, FR, and AR with proper RTL direction and zero em dashes', () => {
  assert.equal(en.meta.dir, 'ltr');
  assert.equal(fr.meta.dir, 'ltr');
  assert.equal(ar.meta.dir, 'rtl');

  const discoveredUnknownKeys = new Set<string>();
  for (const graph of Object.values(PROTOCOL_GRAPHS)) {
    for (const node of Object.values(graph.nodes)) {
      for (const opt of node.options ?? []) {
        if (opt.setsHandoffUnknownKey) {
          discoveredUnknownKeys.add(opt.setsHandoffUnknownKey);
        }
      }
    }
  }
  assert.ok(discoveredUnknownKeys.size >= 31);

  for (const locale of ['en', 'fr', 'ar'] as const satisfies readonly Locale[]) {
    const unknownDict = PROTOCOL_GRAPH_TRANSLATIONS[locale].unknownKeys;
    for (const key of discoveredUnknownKeys) {
      const label = unknownDict[key];
      assert.ok(label && label.trim().length > 0, `Missing ${locale} unknownKeys entry for ${key}`);
      assert.equal(
        getLocalizedUnknownKeyLabel(locale, key),
        label,
        `Helper returned fallback instead of localized label for ${locale}:${key}`,
      );
      assert.ok(!label.includes('\u2014'), `Em dash found in unknownKeys[${locale}][${key}]`);
    }
  }

  // Verify Phase D handoff and speech controls contain zero em dashes and non-empty text
  for (const [locale, dict] of [
    ['en', en],
    ['fr', fr],
    ['ar', ar],
  ] as const) {
    const inspectStrings = (obj: unknown, path: string) => {
      if (typeof obj === 'string') {
        assert.ok(obj.trim().length > 0, `Empty string at ${locale}.${path}`);
        assert.ok(!obj.includes('\u2014'), `Em dash found at ${locale}.${path}: ${obj}`);
        return;
      }
      if (obj && typeof obj === 'object') {
        for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
          inspectStrings(v, `${path}.${k}`);
        }
      }
    };
    inspectStrings(dict.handoff, 'handoff');
  }

  // Verify Arabic RTL handoff projection & summary rendering
  const tAr = Date.UTC(2026, 10, 29, 9, 5, 0);
  let arSession = startProtocolCompanionSession('choking', BASE_EMPTY_DRAFT, tAr);
  arSession = submitExplicitOptionChoice(arSession, 'choking:opt:severity-severe', tAr + 30_000).nextSession;
  const arProj = buildCompanionHandoffProjection(arSession, 'ar', ar);
  assert.ok(arProj);
  const arSummary = buildHandoffSummary(
    { ...BASE_EMPTY_DRAFT, topicId: 'choking', whatHappened: 'اختناق أثناء الأكل' },
    HIDDEN_LOCATION,
    BASE_PROFILE,
    ar,
    null,
    arProj,
  );
  assert.ok(arSummary.includes(ar.handoff.summaryTemplate.header));
  assert.ok(arSummary.includes(ar.topics.choking.title));
  assert.ok(arSummary.includes('اختناق أثناء الأكل'));
});
