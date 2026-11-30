import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearOnDeviceAiPreferenceMetadata,
  computeAiReadinessSummary,
  detectRuntimePlatformKind,
  executeOfflineGuardedInference,
  loadOnDeviceAiPreferenceMetadata,
  ON_DEVICE_AI_META_STORAGE_KEY,
  OnDeviceAiController,
  saveOnDeviceAiPreferenceMetadata,
} from '../src/services/onDeviceAiController.ts';
import type {
  InitializableGenerativeModel,
  LanguageModelAvailabilityProvider,
  OnDeviceAiStateSnapshot,
  PromptApiCreateOptionsConfig,
  StorageLike,
} from '../src/services/onDeviceAiController.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import { ar } from '../src/i18n/ar.ts';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem(key) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    setItem(key, value) {
      map.set(key, value);
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

const SAMPLE_CREATE_OPTIONS: PromptApiCreateOptionsConfig = {
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
  initialPrompts: [{ role: 'system', content: [{ type: 'text', value: 'system instruction' }] }],
};

test('checkAvailability passes exact shared createOptions and handles missing Prompt API', async () => {
  const missingController = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => null,
    getModelForInitialization: () => ({ model: null, failureReason: 'unavailable' }),
    isOnline: () => true,
  });

  const unavailableSnap = await missingController.checkAvailability();
  assert.equal(unavailableSnap.nativeAvailability, 'unavailable');
  assert.equal(unavailableSnap.lifecycleState, 'unavailable');
  assert.equal(unavailableSnap.isPreparing, false);

  let receivedOptions: PromptApiCreateOptionsConfig | undefined;
  const provider: LanguageModelAvailabilityProvider = {
    async availability(options) {
      receivedOptions = options;
      return 'downloadable';
    },
  };

  const downloadableController = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => provider,
    getModelForInitialization: () => ({ model: null }),
    isOnline: () => true,
  });

  const downloadableSnap = await downloadableController.checkAvailability();
  assert.deepEqual(receivedOptions, SAMPLE_CREATE_OPTIONS);
  assert.equal(downloadableSnap.nativeAvailability, 'downloadable');
  assert.equal(downloadableSnap.lifecycleState, 'downloadable');
});

test('prepareModel transitions cleanly with real download progress and verifies readiness', async () => {
  let currentNative: 'downloadable' | 'available' = 'downloadable';
  let initializeCalls = 0;
  const observedStates: string[] = [];

  const provider: LanguageModelAvailabilityProvider = {
    async availability() {
      return currentNative;
    },
  };

  const model: InitializableGenerativeModel = {
    async initializeDeviceModel(onDownloadProgress) {
      initializeCalls += 1;
      onDownloadProgress?.(0);
      onDownloadProgress?.(0.35);
      onDownloadProgress?.(0.8);
      currentNative = 'available';
      onDownloadProgress?.(1);
    },
  };

  const storage = createMemoryStorage();
  const controller = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => provider,
    getModelForInitialization: () => ({ model }),
    isOnline: () => true,
    storage: () => storage,
  });

  controller.subscribe((snap) => {
    observedStates.push(
      `${snap.lifecycleState}:${snap.downloadProgress === null ? 'null' : snap.downloadProgress}`,
    );
  });

  const finalSnap = await controller.prepareModel();
  assert.equal(initializeCalls, 1);
  assert.equal(finalSnap.lifecycleState, 'ready');
  assert.equal(finalSnap.nativeAvailability, 'available');
  assert.equal(finalSnap.isPreparing, false);
  assert.ok(observedStates.includes('downloading:null'));
  assert.ok(observedStates.includes('downloading:0.35'));
  assert.ok(observedStates.includes('downloading:0.8'));
  assert.ok(observedStates.some((s) => s.startsWith('initializing:')));
  assert.equal(loadOnDeviceAiPreferenceMetadata(storage).preparationRequested, true);
});

test('prepareModel keeps indeterminate null progress when SDK never reports >0 progress', async () => {
  let currentNative: 'downloadable' | 'available' = 'downloadable';
  const progressValues: Array<number | null> = [];

  const controller = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return currentNative;
      },
    }),
    getModelForInitialization: () => ({
      model: {
        async initializeDeviceModel(onDownloadProgress) {
          onDownloadProgress?.(0);
          currentNative = 'available';
        },
      },
    }),
    isOnline: () => true,
    storage: () => createMemoryStorage(),
  });

  controller.subscribe((snap) => {
    progressValues.push(snap.downloadProgress);
  });

  const finalSnap = await controller.prepareModel();
  assert.equal(finalSnap.lifecycleState, 'ready');
  assert.ok(progressValues.every((v) => v === null));
});

test('prepareModel deduplicates concurrent calls and ignores mid-flight checkAvailability', async () => {
  let releaseDownload: (() => void) | undefined;
  let initializeCalls = 0;
  let currentNative: 'downloadable' | 'available' = 'downloadable';

  const controller = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return currentNative;
      },
    }),
    getModelForInitialization: () => ({
      model: {
        async initializeDeviceModel(onDownloadProgress) {
          initializeCalls += 1;
          onDownloadProgress?.(0.42);
          await new Promise<void>((resolve) => {
            releaseDownload = () => {
              currentNative = 'available';
              resolve();
            };
          });
        },
      },
    }),
    isOnline: () => true,
    storage: () => createMemoryStorage(),
  });

  const firstCall = controller.prepareModel();
  const secondCall = controller.prepareModel();

  await new Promise((r) => setTimeout(r, 10));
  const midFlightCheck = await controller.checkAvailability();
  assert.equal(midFlightCheck.lifecycleState, 'downloading');
  assert.equal(midFlightCheck.isPreparing, true);
  assert.equal(midFlightCheck.downloadProgress, 0.42);

  releaseDownload?.();
  const [snap1, snap2] = await Promise.all([firstCall, secondCall]);
  assert.equal(initializeCalls, 1);
  assert.equal(snap1.lifecycleState, 'ready');
  assert.equal(snap2.lifecycleState, 'ready');
});

test('prepareModel never marks ready on unsupported device, unverified completion, error, or cancel', async () => {
  const unavailableCtrl = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return 'unavailable';
      },
    }),
    getModelForInitialization: () => ({
      model: { async initializeDeviceModel() {} },
    }),
    isOnline: () => true,
  });
  const unavailRes = await unavailableCtrl.prepareModel();
  assert.equal(unavailRes.lifecycleState, 'unavailable');

  const unverifiedCtrl = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return 'downloadable';
      },
    }),
    getModelForInitialization: () => ({
      model: { async initializeDeviceModel() {} },
    }),
    isOnline: () => true,
    storage: () => createMemoryStorage(),
  });
  const unverifiedRes = await unverifiedCtrl.prepareModel();
  assert.equal(unverifiedRes.lifecycleState, 'failed');
  assert.equal(unverifiedRes.errorCode, 'verification-failed');

  const failedCtrl = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return 'downloadable';
      },
    }),
    getModelForInitialization: () => ({
      model: {
        async initializeDeviceModel() {
          throw new Error('Disk space unavailable');
        },
      },
    }),
    isOnline: () => true,
    storage: () => createMemoryStorage(),
  });
  const failedRes = await failedCtrl.prepareModel();
  assert.equal(failedRes.lifecycleState, 'failed');
  assert.equal(failedRes.errorCode, 'initialization-failed');

  const cancelledCtrl = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return 'downloadable';
      },
    }),
    getModelForInitialization: () => ({
      model: {
        async initializeDeviceModel() {
          const abortErr = new Error('Cancelled');
          abortErr.name = 'AbortError';
          throw abortErr;
        },
      },
    }),
    isOnline: () => true,
    storage: () => createMemoryStorage(),
  });
  const cancelledRes = await cancelledCtrl.prepareModel();
  assert.equal(cancelledRes.lifecycleState, 'cancelled');
  assert.equal(cancelledRes.errorCode, 'cancelled');
});

test('prepareModel refuses download cleanly when browser is offline', async () => {
  let initializeCalls = 0;
  const controller = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return 'downloadable';
      },
    }),
    getModelForInitialization: () => ({
      model: {
        async initializeDeviceModel() {
          initializeCalls += 1;
        },
      },
    }),
    isOnline: () => false,
  });

  const snap = await controller.prepareModel();
  assert.equal(initializeCalls, 0);
  assert.equal(snap.lifecycleState, 'failed');
  assert.equal(snap.errorCode, 'offline-required');
});

test('executeOfflineGuardedInference prevents cloud fallback offline and accepts ON_DEVICE offline when ready', async () => {
  let nativeStatus: 'unavailable' | 'downloadable' | 'available' = 'unavailable';
  const controller = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return nativeStatus;
      },
    }),
    getModelForInitialization: () => ({ model: null }),
    isOnline: () => false,
  });

  let generateCalls = 0;
  const unavailableOffline = await executeOfflineGuardedInference({
    isOnline: () => false,
    controller,
    onDeviceSource: 'ON_DEVICE' as const,
    generate: async () => {
      generateCalls += 1;
      return { text: '{"topicId":"burns"}', inferenceSource: 'IN_CLOUD' as const };
    },
    parseValidated: (text, src) => ({ text, src }),
  });
  assert.equal(generateCalls, 0);
  assert.deepEqual(unavailableOffline, { ok: false, reason: 'offline' });

  nativeStatus = 'downloadable';
  const downloadableOffline = await executeOfflineGuardedInference({
    isOnline: () => false,
    controller,
    onDeviceSource: 'ON_DEVICE' as const,
    generate: async () => {
      generateCalls += 1;
      return { text: '{"topicId":"burns"}', inferenceSource: 'IN_CLOUD' as const };
    },
    parseValidated: (text, src) => ({ text, src }),
  });
  assert.equal(generateCalls, 0);
  assert.deepEqual(downloadableOffline, { ok: false, reason: 'offline' });

  nativeStatus = 'available';
  const readyOffline = await executeOfflineGuardedInference({
    isOnline: () => false,
    controller,
    onDeviceSource: 'ON_DEVICE' as const,
    generate: async () => {
      generateCalls += 1;
      return { text: '{"topicId":"burns"}', inferenceSource: 'ON_DEVICE' as const };
    },
    parseValidated: (text, src) => ({ text, src }),
  });
  assert.equal(generateCalls, 1);
  assert.equal(readyOffline.ok, true);
  if (readyOffline.ok) {
    assert.equal(readyOffline.data.src, 'ON_DEVICE');
  }

  const sneakyCloudWhileOffline = await executeOfflineGuardedInference({
    isOnline: () => false,
    controller,
    onDeviceSource: 'ON_DEVICE' as const,
    generate: async () => {
      generateCalls += 1;
      return { text: '{"topicId":"burns"}', inferenceSource: 'IN_CLOUD' as const };
    },
    parseValidated: (text, src) => ({ text, src }),
  });
  assert.deepEqual(sneakyCloudWhileOffline, { ok: false, reason: 'offline' });

  nativeStatus = 'unavailable';
  const onlineCloudFallback = await executeOfflineGuardedInference({
    isOnline: () => true,
    controller,
    onDeviceSource: 'ON_DEVICE' as const,
    generate: async () => {
      generateCalls += 1;
      return { text: '{"topicId":"choking"}', inferenceSource: 'IN_CLOUD' as const };
    },
    parseValidated: (text, src) => ({ text, src }),
  });
  assert.equal(onlineCloudFallback.ok, true);
  if (onlineCloudFallback.ok) {
    assert.equal(onlineCloudFallback.data.src, 'IN_CLOUD');
  }
});

test('executeOfflineGuardedInference awaits in-flight initializing phase before inference', async () => {
  const order: string[] = [];
  let releaseInit: (() => void) | undefined;

  const controller = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return 'available';
      },
    }),
    getModelForInitialization: () => ({
      model: {
        async initializeDeviceModel() {
          await new Promise<void>((resolve) => {
            releaseInit = () => {
              order.push('init-done');
              resolve();
            };
          });
        },
      },
    }),
    isOnline: () => false,
    storage: () => createMemoryStorage(),
  });

  const preparePromise = controller.prepareModel();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(controller.getSnapshot().lifecycleState, 'initializing');

  const inferencePromise = executeOfflineGuardedInference({
    isOnline: () => false,
    controller,
    onDeviceSource: 'ON_DEVICE' as const,
    generate: async () => {
      order.push('generate-called');
      return { text: '{"topicId":"fainting"}', inferenceSource: 'ON_DEVICE' as const };
    },
    parseValidated: (text, src) => ({ text, src }),
  });

  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual(order, []);

  releaseInit?.();
  const [prepSnap, inferRes] = await Promise.all([preparePromise, inferencePromise]);
  assert.equal(prepSnap.lifecycleState, 'ready');
  assert.equal(inferRes.ok, true);
  assert.deepEqual(order, ['init-done', 'generate-called']);
});

test('non-sensitive preference metadata never acts as readiness proof', async () => {
  const storage = createMemoryStorage();
  saveOnDeviceAiPreferenceMetadata(
    { preparationRequested: true, onboardingDismissed: true },
    storage,
  );

  const rawStored = storage.getItem(ON_DEVICE_AI_META_STORAGE_KEY);
  assert.notEqual(rawStored, null);
  if (rawStored === null) {
    throw new Error('Expected stored preference metadata string');
  }
  assert.deepEqual(JSON.parse(rawStored), {
    version: 1,
    preparationRequested: true,
    onboardingDismissed: true,
  });

  // Even with preparationRequested=true stored previously, live checkAvailability is authoritative.
  const controller = new OnDeviceAiController({
    createOptions: SAMPLE_CREATE_OPTIONS,
    getLanguageModelProvider: () => ({
      async availability() {
        return 'downloadable';
      },
    }),
    getModelForInitialization: () => ({ model: null }),
    isOnline: () => true,
    storage: () => storage,
  });

  const liveSnap = await controller.checkAvailability();
  assert.equal(liveSnap.lifecycleState, 'downloadable');

  clearOnDeviceAiPreferenceMetadata(storage);
  assert.deepEqual(loadOnDeviceAiPreferenceMetadata(storage), {
    version: 1,
    preparationRequested: false,
    onboardingDismissed: false,
  });
});

test('status indicator mapping covers all states and never reports Cloud AI offline', () => {
  const mkSnap = (
    lifecycleState: OnDeviceAiStateSnapshot['lifecycleState'],
    nativeAvailability: OnDeviceAiStateSnapshot['nativeAvailability'] = 'unavailable',
  ): OnDeviceAiStateSnapshot => ({
    lifecycleState,
    nativeAvailability,
    downloadProgress: null,
    errorCode: 'none',
    isPreparing: lifecycleState === 'downloading' || lifecycleState === 'initializing',
    lastCheckedAt: 1,
  });

  assert.equal(
    computeAiReadinessSummary(mkSnap('not-checked', 'not-checked'), {
      isOnline: true,
      firebaseReady: false,
    }).systemIndicator,
    'not-checked',
  );
  assert.equal(
    computeAiReadinessSummary(mkSnap('unavailable', 'unavailable'), {
      isOnline: true,
      firebaseReady: true,
    }).onDeviceIndicator,
    'not-supported',
  );
  assert.equal(
    computeAiReadinessSummary(mkSnap('unavailable', 'unavailable'), {
      isOnline: true,
      firebaseReady: true,
    }).systemIndicator,
    'cloud-available',
  );
  assert.equal(
    computeAiReadinessSummary(mkSnap('downloadable', 'downloadable'), {
      isOnline: true,
      firebaseReady: true,
    }).onDeviceIndicator,
    'download-required',
  );
  assert.equal(
    computeAiReadinessSummary(mkSnap('downloading', 'downloading'), {
      isOnline: true,
      firebaseReady: true,
    }).systemIndicator,
    'preparing',
  );
  assert.equal(
    computeAiReadinessSummary(mkSnap('ready', 'available'), {
      isOnline: false,
      firebaseReady: true,
    }).systemIndicator,
    'ready-on-device',
  );
  assert.equal(
    computeAiReadinessSummary(mkSnap('unavailable', 'unavailable'), {
      isOnline: false,
      firebaseReady: true,
    }).systemIndicator,
    'offline-unavailable',
  );
  assert.equal(
    computeAiReadinessSummary(mkSnap('downloadable', 'downloadable'), {
      isOnline: false,
      firebaseReady: true,
    }).systemIndicator,
    'offline-unavailable',
  );
});

test('EN, FR, and AR translations define all required status labels cleanly without em dashes', () => {
  const requiredKeys = [
    'not-checked',
    'not-supported',
    'download-required',
    'preparing',
    'ready-on-device',
    'cloud-available',
    'offline-unavailable',
  ] as const;

  assert.equal(en.aiPrep.title, 'Prepare AI for offline use');
  assert.equal(en.aiPrep.indicators['not-checked'], 'Not checked');
  assert.equal(en.aiPrep.indicators['not-supported'], 'Not supported');
  assert.equal(en.aiPrep.indicators['download-required'], 'Download required');
  assert.equal(en.aiPrep.indicators.preparing, 'Preparing');
  assert.equal(en.aiPrep.indicators['ready-on-device'], 'Ready on this device');
  assert.equal(en.aiPrep.indicators['cloud-available'], 'Cloud AI available');
  assert.equal(en.aiPrep.indicators['offline-unavailable'], 'Offline AI unavailable');

  for (const dict of [en, fr, ar]) {
    assert.equal(dict.aiPrep.disclosures.length, 6);
    for (const key of requiredKeys) {
      assert.ok(dict.aiPrep.indicators[key].trim().length > 0);
    }
    const serialized = JSON.stringify(dict.aiPrep);
    assert.ok(!serialized.includes('\u2014'), `Found forbidden em dash in ${dict.meta.locale}.aiPrep`);
  }
});

test('detectRuntimePlatformKind distinguishes Android, iPhone/iPad, and Desktop accurately', () => {
  assert.equal(
    detectRuntimePlatformKind({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/134.0.0.0 Safari/537.36',
    }),
    'desktop-browser',
  );
  assert.equal(
    detectRuntimePlatformKind({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/134.0.0.0 Mobile Safari/537.36',
    }),
    'android-browser',
  );
  assert.equal(
    detectRuntimePlatformKind({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    }),
    'ios-browser',
  );
  assert.equal(
    detectRuntimePlatformKind({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
      maxTouchPoints: 5,
    }),
    'ios-browser',
  );
  assert.equal(detectRuntimePlatformKind(null), 'unknown-runtime');
});

test('platform capability statuses truthfully separate Android/iOS, Desktop on-device, Cloud, and Local guidance', () => {
  const mkSnap = (
    lifecycleState: OnDeviceAiStateSnapshot['lifecycleState'],
    nativeAvailability: OnDeviceAiStateSnapshot['nativeAvailability'] = 'unavailable',
  ): OnDeviceAiStateSnapshot => ({
    lifecycleState,
    nativeAvailability,
    downloadProgress: null,
    errorCode: 'none',
    isPreparing: false,
    lastCheckedAt: 1,
  });

  // Android without Prompt API online -> Native not integrated, Cloud available, Local guidance ready
  const androidOnline = computeAiReadinessSummary(mkSnap('unavailable', 'unavailable'), {
    isOnline: true,
    firebaseReady: true,
    platform: 'android-browser',
    hasBrowserPromptApi: false,
  });
  assert.equal(androidOnline.platformCapabilityIndicator, 'native-not-integrated');
  assert.equal(androidOnline.cloudStatusIndicator, 'cloud-available');
  assert.equal(androidOnline.localGuidanceStatusIndicator, 'local-guidance-ready');

  // iPhone offline without Prompt API -> Native not integrated, Offline AI unavailable, Local guidance ready
  const iosOffline = computeAiReadinessSummary(mkSnap('unavailable', 'unavailable'), {
    isOnline: false,
    firebaseReady: true,
    platform: 'ios-browser',
    hasBrowserPromptApi: false,
  });
  assert.equal(iosOffline.platformCapabilityIndicator, 'native-not-integrated');
  assert.equal(iosOffline.cloudStatusIndicator, 'offline-unavailable');
  assert.equal(iosOffline.localGuidanceStatusIndicator, 'local-guidance-ready');

  // Desktop Chrome with Prompt API missing/unsupported -> On-device model unsupported
  const desktopUnsupported = computeAiReadinessSummary(mkSnap('unavailable', 'unavailable'), {
    isOnline: true,
    firebaseReady: true,
    platform: 'desktop-browser',
    hasBrowserPromptApi: true,
  });
  assert.equal(desktopUnsupported.platformCapabilityIndicator, 'on-device-unsupported');

  // Desktop Chrome verified ready -> Desktop on-device AI available
  const desktopReadyOffline = computeAiReadinessSummary(mkSnap('ready', 'available'), {
    isOnline: false,
    firebaseReady: true,
    platform: 'desktop-browser',
    hasBrowserPromptApi: true,
  });
  assert.equal(desktopReadyOffline.platformCapabilityIndicator, 'desktop-on-device-available');
  assert.equal(desktopReadyOffline.cloudStatusIndicator, 'offline-unavailable');

  // All 6 exact English platform & offline readiness status labels exist verbatim
  assert.equal(en.aiPrep.cloudCapabilities['cloud-available'], 'Cloud AI available');
  assert.equal(en.aiPrep.cloudCapabilities['firebase-unconfigured'], 'Cloud AI unavailable');
  assert.equal(
    en.aiPrep.platformCapabilities['desktop-on-device-available'],
    'Desktop on-device AI ready',
  );
  assert.equal(
    en.aiPrep.platformCapabilities['native-not-integrated'],
    'Native on-device AI not integrated',
  );
  assert.equal(
    en.aiPrep.platformCapabilities['on-device-unsupported'],
    'On-device AI unsupported',
  );
  assert.equal(en.aiPrep.cloudCapabilities['offline-unavailable'], 'Offline AI unavailable');
  assert.equal(en.aiPrep.localGuidanceReady, 'Local emergency guidance available');

  for (const dict of [en, fr, ar]) {
    assert.ok(!JSON.stringify(dict.offlineReadiness).includes('\u2014'));
  }
});
