import assert from 'node:assert/strict';
import test from 'node:test';
import { ar } from '../src/i18n/ar.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import {
  evaluateOfflineReadinessDetails,
  performStoragePersistenceRequest,
  refreshOfflineReadiness,
  requestOfflineStoragePersistence,
  type OfflineCacheAuditInput,
} from '../src/lib/offlineCache.ts';

function createBaseAuditInput(
  overrides: Partial<OfflineCacheAuditInput> = {},
): OfflineCacheAuditInput {
  return {
    isProduction: true,
    isSupportedEnvironment: true,
    registrationFailed: false,
    hasController: true,
    hasActiveWorker: true,
    hasInstallingOrWaitingWorker: false,
    hasMatchingCacheName: true,
    matchedShellCore: true,
    matchedActiveBundleAssets: true,
    protocolsBundledReady: true,
    cachedIllustrationCount: 14,
    expectedIllustrationCount: 14,
    staticAssetsCachedCount: 5,
    expectedStaticAssetsCount: 5,
    storagePersistence: 'not-persisted',
    quotaError: false,
    verifiedAt: 1000,
    ...overrides,
  };
}

test('evaluateOfflineReadinessDetails reports ready only when SW control, shell, protocols, illustrations, and static assets all verify', () => {
  const ready = evaluateOfflineReadinessDetails(createBaseAuditInput({ storagePersistence: 'persisted' }));
  assert.equal(ready.status, 'ready');
  assert.equal(ready.legacyStatus, 'active');
  assert.equal(ready.serviceWorkerControlled, true);
  assert.equal(ready.appShellCached, true);
  assert.equal(ready.protocolsBundledReady, true);
  assert.equal(ready.cachedIllustrationCount, 14);
  assert.equal(ready.staticAssetsCachedCount, 5);
  assert.equal(ready.storagePersistence, 'persisted');
});

test('evaluateOfflineReadinessDetails reports partial when illustrations or static assets are incomplete or SW not yet controlling', () => {
  const missingImages = evaluateOfflineReadinessDetails(
    createBaseAuditInput({ cachedIllustrationCount: 10 }),
  );
  assert.equal(missingImages.status, 'partial');

  const noControllerYet = evaluateOfflineReadinessDetails(
    createBaseAuditInput({ hasController: false, hasActiveWorker: true }),
  );
  assert.equal(noControllerYet.status, 'partial');
  assert.equal(noControllerYet.serviceWorkerControlled, false);
});

test('evaluateOfflineReadinessDetails distinguishes installing, not-cached, dev-only, unsupported, and quota failure', () => {
  const installing = evaluateOfflineReadinessDetails(
    createBaseAuditInput({
      hasController: false,
      hasActiveWorker: false,
      hasInstallingOrWaitingWorker: true,
      hasMatchingCacheName: false,
      matchedShellCore: false,
      matchedActiveBundleAssets: false,
      cachedIllustrationCount: 0,
      staticAssetsCachedCount: 0,
    }),
  );
  assert.equal(installing.status, 'installing');

  const notCached = evaluateOfflineReadinessDetails(
    createBaseAuditInput({
      hasController: false,
      hasActiveWorker: false,
      hasInstallingOrWaitingWorker: false,
      hasMatchingCacheName: false,
      matchedShellCore: false,
      matchedActiveBundleAssets: false,
      cachedIllustrationCount: 0,
      staticAssetsCachedCount: 0,
    }),
  );
  assert.equal(notCached.status, 'not-cached');

  const devOnly = evaluateOfflineReadinessDetails(createBaseAuditInput({ isProduction: false }));
  assert.equal(devOnly.status, 'dev-only');

  const unsupported = evaluateOfflineReadinessDetails(
    createBaseAuditInput({ isSupportedEnvironment: false }),
  );
  assert.equal(unsupported.status, 'unsupported');

  const quotaBlocked = evaluateOfflineReadinessDetails(
    createBaseAuditInput({
      hasController: false,
      hasActiveWorker: false,
      hasMatchingCacheName: false,
      matchedShellCore: false,
      matchedActiveBundleAssets: false,
      cachedIllustrationCount: 0,
      staticAssetsCachedCount: 0,
      quotaError: true,
    }),
  );
  assert.equal(quotaBlocked.status, 'unavailable');
  assert.equal(quotaBlocked.quotaError, true);
});

test('performStoragePersistenceRequest handles true, false, unsupported, and rejected outcomes accurately', async () => {
  const baseDetails = evaluateOfflineReadinessDetails(createBaseAuditInput());
  let refreshCount = 0;
  const refresh = async () => {
    refreshCount += 1;
    return baseDetails;
  };

  assert.equal(
    await performStoragePersistenceRequest({ persist: async () => true, refresh }),
    'persisted',
  );
  assert.equal(
    await performStoragePersistenceRequest({ persist: async () => false, refresh }),
    'not-persisted',
  );
  assert.equal(
    await performStoragePersistenceRequest({ persist: null, refresh }),
    'unsupported',
  );
  assert.equal(
    await performStoragePersistenceRequest({
      persist: async () => {
        throw new Error('storage blocked');
      },
      refresh,
    }),
    'error',
  );
  assert.equal(refreshCount, 4);
});

test('refreshOfflineReadiness and requestOfflineStoragePersistence deduplicate concurrent calls without clearing caches', async () => {
  const originalNavigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  let persistCalls = 0;
  let persistedState = false;
  let deleteCalls = 0;
  let keysCalls = 0;
  let resolvePersist: ((granted: boolean) => void) | null = null;

  const mockNavigator = {
    serviceWorker: {
      controller: null,
      async getRegistration() {
        return undefined;
      },
    },
    storage: {
      async persisted() {
        return persistedState;
      },
      persist() {
        persistCalls += 1;
        return new Promise<boolean>((resolve) => {
          resolvePersist = (granted: boolean) => {
            persistedState = granted;
            resolve(granted);
          };
        });
      },
    },
  };

  const mockWindow = {
    location: { origin: 'https://resq.local', pathname: '/' },
    caches: {
      async keys() {
        keysCalls += 1;
        return [];
      },
      async open() {
        throw new Error('no caches');
      },
      async delete() {
        deleteCalls += 1;
        return false;
      },
    },
  };

  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: mockNavigator,
  });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: mockWindow,
  });

  try {
    const [firstRefresh, secondRefresh] = await Promise.all([
      refreshOfflineReadiness(),
      refreshOfflineReadiness(),
    ]);
    assert.equal(firstRefresh.verifiedAt, secondRefresh.verifiedAt);
    assert.equal(deleteCalls, 0);
    assert.ok(keysCalls <= 1);

    const p1 = requestOfflineStoragePersistence();
    const p2 = requestOfflineStoragePersistence();
    assert.equal(persistCalls, 1);
    assert.ok(resolvePersist);
    (resolvePersist as (granted: boolean) => void)(false);
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.equal(r1, 'not-persisted');
    assert.equal(r2, 'not-persisted');

    const p3 = requestOfflineStoragePersistence();
    assert.equal(persistCalls, 2);
    assert.ok(resolvePersist);
    (resolvePersist as (granted: boolean) => void)(true);
    assert.equal(await p3, 'persisted');
    assert.equal(deleteCalls, 0);
  } finally {
    if (originalNavigatorDescriptor) {
      Object.defineProperty(globalThis, 'navigator', originalNavigatorDescriptor);
    } else {
      delete (globalThis as { navigator?: unknown }).navigator;
    }
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
    } else {
      delete (globalThis as { window?: unknown }).window;
    }
  }
});

test('EN, FR, and AR offline readiness feedback strings cover every outcome without em dashes', () => {
  for (const dict of [en, fr, ar]) {
    assert.ok(dict.offlineReadiness.verifyingBtn.length > 0);
    assert.ok(dict.offlineReadiness.requestingPersistenceBtn.length > 0);
    for (const key of [
      'ready',
      'partial',
      'installing',
      'not-cached',
      'dev-only',
      'unsupported',
      'unavailable',
      'error',
    ] as const) {
      const value = dict.offlineReadiness.cacheCheckFeedback[key];
      assert.ok(value.includes('{time}'), `Missing {time} placeholder for ${key}`);
      assert.ok(!value.includes('—'), `Unexpected em dash in ${key}`);
    }
    for (const key of ['persisted', 'not-persisted', 'unsupported', 'error'] as const) {
      const value = dict.offlineReadiness.persistenceFeedback[key];
      assert.ok(value.length > 0);
      assert.ok(!value.includes('—'), `Unexpected em dash in persistence ${key}`);
    }
  }
});
