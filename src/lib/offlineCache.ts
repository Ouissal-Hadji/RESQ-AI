import { FIRST_AID_MEDIA_MANIFEST } from '../data/firstAidMedia.ts';
import { TOPICS } from '../data/topics.ts';

export type OfflineCacheStatus =
  | 'active'
  | 'installing'
  | 'dev-only'
  | 'unsupported'
  | 'unavailable';

export type OfflineReadinessStatus =
  | 'ready'
  | 'partial'
  | 'installing'
  | 'not-cached'
  | 'dev-only'
  | 'unsupported'
  | 'unavailable';

export type StoragePersistenceStatus =
  | 'persisted'
  | 'not-persisted'
  | 'unsupported'
  | 'error';

export interface OfflineReadinessDetails {
  status: OfflineReadinessStatus;
  legacyStatus: OfflineCacheStatus;
  serviceWorkerControlled: boolean;
  serviceWorkerRegistered: boolean;
  appShellCached: boolean;
  protocolsBundledReady: boolean;
  cachedIllustrationCount: number;
  expectedIllustrationCount: number;
  staticAssetsCachedCount: number;
  expectedStaticAssetsCount: number;
  storagePersistence: StoragePersistenceStatus;
  quotaError: boolean;
  verifiedAt: number | null;
}

export interface OfflineCacheAuditInput {
  isProduction: boolean;
  isSupportedEnvironment: boolean;
  registrationFailed: boolean;
  hasController: boolean;
  hasActiveWorker: boolean;
  hasInstallingOrWaitingWorker: boolean;
  hasMatchingCacheName: boolean;
  matchedShellCore: boolean;
  matchedActiveBundleAssets: boolean;
  protocolsBundledReady: boolean;
  cachedIllustrationCount: number;
  expectedIllustrationCount: number;
  staticAssetsCachedCount: number;
  expectedStaticAssetsCount: number;
  storagePersistence: StoragePersistenceStatus;
  quotaError: boolean;
  verifiedAt: number | null;
}

type StatusListener = (status: OfflineCacheStatus) => void;
type DetailsListener = (details: OfflineReadinessDetails) => void;

export const CACHE_PREFIX = 'resq-ai-shell-';
export const REQUIRED_STATIC_ASSET_URLS: readonly string[] = [
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
];
export const EXPECTED_TOPIC_COUNT = 8;

const statusListeners = new Set<StatusListener>();
const detailsListeners = new Set<DetailsListener>();

let registered = false;
let registrationFailed = false;
let currentDetails: OfflineReadinessDetails = buildInitialReadinessDetails();

function isSupportedBrowserContext(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !('caches' in window)
  ) {
    return false;
  }
  return Boolean(window.isSecureContext);
}

function getIsProduction(): boolean {
  const env = (import.meta as unknown as { env?: { PROD?: boolean } }).env;
  return Boolean(env?.PROD);
}

function getInitialStoragePersistenceStatus(): StoragePersistenceStatus {
  if (typeof navigator === 'undefined' || !navigator.storage?.persisted) {
    return 'unsupported';
  }
  return 'not-persisted';
}

function buildInitialReadinessDetails(): OfflineReadinessDetails {
  const isProd = getIsProduction();
  const supported = isSupportedBrowserContext();
  const protocolsBundledReady = TOPICS.length === EXPECTED_TOPIC_COUNT;
  const expectedIllustrationCount = FIRST_AID_MEDIA_MANIFEST.length;
  const expectedStaticAssetsCount = REQUIRED_STATIC_ASSET_URLS.length;

  let status: OfflineReadinessStatus;
  let legacyStatus: OfflineCacheStatus;

  if (!supported) {
    status = 'unsupported';
    legacyStatus = 'unsupported';
  } else if (!isProd) {
    status = 'dev-only';
    legacyStatus = 'dev-only';
  } else {
    status = 'installing';
    legacyStatus = 'installing';
  }

  return {
    status,
    legacyStatus,
    serviceWorkerControlled:
      typeof navigator !== 'undefined' && Boolean(navigator.serviceWorker?.controller),
    serviceWorkerRegistered: false,
    appShellCached: false,
    protocolsBundledReady,
    cachedIllustrationCount: 0,
    expectedIllustrationCount,
    staticAssetsCachedCount: 0,
    expectedStaticAssetsCount,
    storagePersistence: getInitialStoragePersistenceStatus(),
    quotaError: false,
    verifiedAt: null,
  };
}

/**
 * Pure evaluator computing offline readiness strictly from verified browser cache
 * and service worker state (never trusting `navigator.onLine`).
 */
export function evaluateOfflineReadinessDetails(
  input: OfflineCacheAuditInput,
): OfflineReadinessDetails {
  const appShellCached = input.matchedShellCore && input.matchedActiveBundleAssets;
  const allIllustrationsCached =
    input.expectedIllustrationCount > 0 &&
    input.cachedIllustrationCount >= input.expectedIllustrationCount;
  const allStaticCached =
    input.expectedStaticAssetsCount > 0 &&
    input.staticAssetsCachedCount >= input.expectedStaticAssetsCount;
  const serviceWorkerRegistered =
    input.hasController || input.hasActiveWorker || input.hasInstallingOrWaitingWorker;

  let status: OfflineReadinessStatus;
  let legacyStatus: OfflineCacheStatus;

  if (!input.isSupportedEnvironment) {
    status = 'unsupported';
    legacyStatus = 'unsupported';
  } else if (!input.isProduction) {
    status = 'dev-only';
    legacyStatus = 'dev-only';
  } else if (input.registrationFailed && !input.hasMatchingCacheName) {
    status = 'unavailable';
    legacyStatus = 'unavailable';
  } else if (
    input.hasController &&
    appShellCached &&
    input.protocolsBundledReady &&
    allIllustrationsCached &&
    allStaticCached &&
    !input.quotaError
  ) {
    status = 'ready';
    legacyStatus = 'active';
  } else if (input.hasInstallingOrWaitingWorker && !appShellCached) {
    status = 'installing';
    legacyStatus = 'installing';
  } else if (
    input.quotaError &&
    !appShellCached &&
    input.cachedIllustrationCount === 0 &&
    !input.hasMatchingCacheName
  ) {
    status = 'unavailable';
    legacyStatus = 'unavailable';
  } else if (
    input.hasMatchingCacheName ||
    appShellCached ||
    input.cachedIllustrationCount > 0 ||
    input.staticAssetsCachedCount > 0 ||
    input.hasActiveWorker
  ) {
    status = 'partial';
    legacyStatus = input.hasActiveWorker && appShellCached ? 'active' : 'installing';
  } else {
    status = 'not-cached';
    legacyStatus = 'installing';
  }

  return {
    status,
    legacyStatus,
    serviceWorkerControlled: input.hasController,
    serviceWorkerRegistered,
    appShellCached,
    protocolsBundledReady: input.protocolsBundledReady,
    cachedIllustrationCount: input.cachedIllustrationCount,
    expectedIllustrationCount: input.expectedIllustrationCount,
    staticAssetsCachedCount: input.staticAssetsCachedCount,
    expectedStaticAssetsCount: input.expectedStaticAssetsCount,
    storagePersistence: input.storagePersistence,
    quotaError: input.quotaError,
    verifiedAt: input.verifiedAt,
  };
}

function setDetails(next: OfflineReadinessDetails): void {
  const prevLegacy = currentDetails.legacyStatus;
  currentDetails = next;

  for (const listener of detailsListeners) {
    listener(next);
  }
  if (next.legacyStatus !== prevLegacy) {
    for (const listener of statusListeners) {
      listener(next.legacyStatus);
    }
  }
}

function getActiveDocumentBundlePaths(): string[] {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return [];
  }
  const paths = new Set<string>();
  const elements = document.querySelectorAll('script[src], link[rel="stylesheet"][href]');
  for (const el of elements) {
    const rawAttr = el.getAttribute('src') || el.getAttribute('href');
    if (!rawAttr) {
      continue;
    }
    try {
      const resolved = new URL(rawAttr, window.location.origin);
      if (resolved.origin === window.location.origin && resolved.pathname.startsWith('/assets/')) {
        paths.add(resolved.pathname);
      }
    } catch {
      // Ignore malformed attribute values.
    }
  }
  return Array.from(paths);
}

async function readStoragePersistenceStatus(): Promise<StoragePersistenceStatus> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persisted) {
    return 'unsupported';
  }
  try {
    const persisted = await navigator.storage.persisted();
    if (persisted) {
      return 'persisted';
    }
    return typeof navigator.storage.persist === 'function' ? 'not-persisted' : 'unsupported';
  } catch {
    return 'error';
  }
}

function isQuotaOrStorageError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const name = 'name' in error ? String((error as { name?: unknown }).name) : '';
  return name === 'QuotaExceededError' || name === 'SecurityError';
}

async function inspectLiveCacheAndWorkers(
  registration?: ServiceWorkerRegistration,
): Promise<OfflineReadinessDetails> {
  const isProd = getIsProduction();
  const supported = isSupportedBrowserContext();
  const protocolsBundledReady = TOPICS.length === EXPECTED_TOPIC_COUNT;
  const expectedIllustrationCount = FIRST_AID_MEDIA_MANIFEST.length;
  const expectedStaticAssetsCount = REQUIRED_STATIC_ASSET_URLS.length;
  const storagePersistence = await readStoragePersistenceStatus();

  if (!supported || !isProd) {
    return evaluateOfflineReadinessDetails({
      isProduction: isProd,
      isSupportedEnvironment: supported,
      registrationFailed,
      hasController: false,
      hasActiveWorker: false,
      hasInstallingOrWaitingWorker: false,
      hasMatchingCacheName: false,
      matchedShellCore: false,
      matchedActiveBundleAssets: false,
      protocolsBundledReady,
      cachedIllustrationCount: 0,
      expectedIllustrationCount,
      staticAssetsCachedCount: 0,
      expectedStaticAssetsCount,
      storagePersistence,
      quotaError: false,
      verifiedAt: Date.now(),
    });
  }

  let reg = registration;
  if (!reg) {
    try {
      reg = await navigator.serviceWorker.getRegistration('/');
    } catch {
      reg = undefined;
    }
  }

  const hasController = Boolean(navigator.serviceWorker.controller);
  const hasActiveWorker = Boolean(reg?.active && reg.active.state === 'activated');
  const hasInstallingOrWaitingWorker = Boolean(reg?.installing || reg?.waiting);

  let hasMatchingCacheName = false;
  let matchedShellCore = false;
  let matchedActiveBundleAssets = false;
  let cachedIllustrationCount = 0;
  let staticAssetsCachedCount = 0;
  let quotaError = false;

  try {
    const cacheKeys = await window.caches.keys();
    const versionedKeys = cacheKeys.filter((key) => key.startsWith(CACHE_PREFIX));
    hasMatchingCacheName = versionedKeys.length > 0;

    if (versionedKeys.length > 0) {
      const openedCaches = await Promise.all(
        versionedKeys.map((key) => window.caches.open(key)),
      );
      const activeBundlePaths = getActiveDocumentBundlePaths();

      let targetCache = openedCaches[openedCaches.length - 1];
      if (activeBundlePaths.length > 0) {
        for (const candidate of openedCaches) {
          const matches = await Promise.all(
            activeBundlePaths.map((p) => candidate.match(p, { ignoreVary: true })),
          );
          if (matches.every(Boolean)) {
            targetCache = candidate;
            break;
          }
        }
      }

      const [rootMatch, indexMatch] = await Promise.all([
        targetCache.match('/', { ignoreSearch: true, ignoreVary: true }),
        targetCache.match('/index.html', { ignoreSearch: true, ignoreVary: true }),
      ]);
      matchedShellCore = Boolean(rootMatch || indexMatch);

      if (activeBundlePaths.length > 0) {
        const assetMatches = await Promise.all(
          activeBundlePaths.map((p) => targetCache.match(p, { ignoreVary: true })),
        );
        matchedActiveBundleAssets = assetMatches.every(Boolean);
      } else {
        const requests = await targetCache.keys();
        let hasJs = false;
        let hasCss = false;
        for (const req of requests) {
          const pathname = new URL(req.url).pathname;
          if (pathname.startsWith('/assets/') && pathname.endsWith('.js')) {
            hasJs = true;
          }
          if (pathname.startsWith('/assets/') && pathname.endsWith('.css')) {
            hasCss = true;
          }
        }
        matchedActiveBundleAssets = hasJs && hasCss;
      }

      const staticMatches = await Promise.all(
        REQUIRED_STATIC_ASSET_URLS.map((url) => targetCache.match(url, { ignoreVary: true })),
      );
      staticAssetsCachedCount = staticMatches.filter(Boolean).length;

      const illustrationMatches = await Promise.all(
        FIRST_AID_MEDIA_MANIFEST.map((entry) =>
          targetCache.match(entry.imagePath, { ignoreVary: true }),
        ),
      );
      cachedIllustrationCount = illustrationMatches.filter(Boolean).length;
    }
  } catch (error) {
    quotaError = isQuotaOrStorageError(error) || true;
  }

  return evaluateOfflineReadinessDetails({
    isProduction: isProd,
    isSupportedEnvironment: supported,
    registrationFailed,
    hasController,
    hasActiveWorker,
    hasInstallingOrWaitingWorker,
    hasMatchingCacheName,
    matchedShellCore,
    matchedActiveBundleAssets,
    protocolsBundledReady,
    cachedIllustrationCount,
    expectedIllustrationCount,
    staticAssetsCachedCount,
    expectedStaticAssetsCount,
    storagePersistence,
    quotaError,
    verifiedAt: Date.now(),
  });
}

async function cleanupDevServiceWorkers(): Promise<void> {
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((reg) => {
          const scriptUrl =
            reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
          return scriptUrl.endsWith('/sw.js');
        })
        .map((reg) => reg.unregister()),
    );
  } catch {
    // Ignore cleanup errors during local development.
  }
}

function observeWorker(worker: ServiceWorker | null, registration: ServiceWorkerRegistration): void {
  if (!worker) {
    return;
  }
  worker.addEventListener('statechange', () => {
    void refreshOfflineReadiness(registration);
  });
}

async function startRegistration(): Promise<void> {
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    registrationFailed = false;

    observeWorker(registration.installing, registration);
    observeWorker(registration.waiting, registration);
    observeWorker(registration.active, registration);

    registration.addEventListener('updatefound', () => {
      observeWorker(registration.installing, registration);
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      void refreshOfflineReadiness(registration);
    });

    await refreshOfflineReadiness(registration);
  } catch {
    let existingRegistration: ServiceWorkerRegistration | undefined;
    try {
      existingRegistration = await navigator.serviceWorker.getRegistration('/');
    } catch {
      existingRegistration = undefined;
    }

    if (existingRegistration?.active || navigator.serviceWorker.controller) {
      registrationFailed = false;
      await refreshOfflineReadiness(existingRegistration);
      return;
    }

    registrationFailed = true;
    await refreshOfflineReadiness();
  }
}

export interface StoragePersistenceRequestDeps {
  persist?: (() => Promise<boolean>) | null;
  refresh: () => Promise<OfflineReadinessDetails>;
}

let pendingReadinessRefresh: Promise<OfflineReadinessDetails> | null = null;
let pendingPersistenceRequest: Promise<StoragePersistenceStatus> | null = null;

/**
 * Performs a read-only inspection of caches and service workers without clearing stored entries.
 * Deduplicates overlapping default calls cleanly.
 */
export async function refreshOfflineReadiness(
  registration?: ServiceWorkerRegistration,
): Promise<OfflineReadinessDetails> {
  if (!registration && pendingReadinessRefresh) {
    return pendingReadinessRefresh;
  }

  const run = async (): Promise<OfflineReadinessDetails> => {
    const next = await inspectLiveCacheAndWorkers(registration);
    setDetails(next);
    return next;
  };

  if (registration) {
    return run();
  }

  pendingReadinessRefresh = run().finally(() => {
    pendingReadinessRefresh = null;
  });
  return pendingReadinessRefresh;
}

/**
 * Pure testable implementation for requesting persistent browser storage without ever
 * reporting success when navigator.storage.persist() returns false, is missing, or rejects.
 */
export async function performStoragePersistenceRequest(
  deps: StoragePersistenceRequestDeps,
): Promise<StoragePersistenceStatus> {
  if (typeof deps.persist !== 'function') {
    await deps.refresh();
    return 'unsupported';
  }
  try {
    const granted = await deps.persist();
    await deps.refresh();
    return granted ? 'persisted' : 'not-persisted';
  } catch {
    await deps.refresh();
    return 'error';
  }
}

/**
 * Requests durable persistent storage via browser Storage API when supported.
 * Prevents concurrent duplicate requests, handles rejected/false outcomes honestly,
 * and refreshes readiness details cleanly after completion.
 */
export async function requestOfflineStoragePersistence(): Promise<StoragePersistenceStatus> {
  if (pendingPersistenceRequest) {
    return pendingPersistenceRequest;
  }

  const persistFn =
    typeof navigator !== 'undefined' && typeof navigator.storage?.persist === 'function'
      ? () => navigator.storage.persist()
      : null;

  pendingPersistenceRequest = performStoragePersistenceRequest({
    persist: persistFn,
    refresh: () => refreshOfflineReadiness(),
  }).finally(() => {
    pendingPersistenceRequest = null;
  });

  return pendingPersistenceRequest;
}

export function registerOfflineServiceWorker(): void {
  if (registered) {
    return;
  }
  registered = true;

  if (!isSupportedBrowserContext()) {
    void refreshOfflineReadiness();
    return;
  }

  if (!getIsProduction()) {
    void cleanupDevServiceWorkers();
    void refreshOfflineReadiness();
    return;
  }

  window.addEventListener('focus', () => {
    void refreshOfflineReadiness();
  });

  // Immediately inspect existing Cache Storage and active controller (e.g., when opened offline).
  void refreshOfflineReadiness();

  if (document.readyState === 'complete') {
    void startRegistration();
  } else {
    window.addEventListener(
      'load',
      () => {
        void startRegistration();
      },
      { once: true },
    );
  }
}

export function getOfflineCacheStatus(): OfflineCacheStatus {
  return currentDetails.legacyStatus;
}

export function subscribeOfflineCacheStatus(listener: StatusListener): () => void {
  statusListeners.add(listener);
  listener(currentDetails.legacyStatus);
  return () => {
    statusListeners.delete(listener);
  };
}

export function getOfflineReadinessDetails(): OfflineReadinessDetails {
  return currentDetails;
}

export function subscribeOfflineReadinessDetails(listener: DetailsListener): () => void {
  detailsListeners.add(listener);
  listener(currentDetails);
  return () => {
    detailsListeners.delete(listener);
  };
}
