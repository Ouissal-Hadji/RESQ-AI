export type NativeLanguageModelAvailability =
  | 'unavailable'
  | 'downloadable'
  | 'downloading'
  | 'available';

export type OnDeviceAiLifecycleState =
  | 'not-checked'
  | 'unavailable'
  | 'downloadable'
  | 'downloading'
  | 'available'
  | 'initializing'
  | 'ready'
  | 'failed'
  | 'cancelled';

export type OnDeviceAiErrorCode =
  | 'none'
  | 'firebase-unconfigured'
  | 'offline-required'
  | 'verification-failed'
  | 'initialization-failed'
  | 'cancelled';

export type AiStatusIndicatorKey =
  | 'not-checked'
  | 'not-supported'
  | 'download-required'
  | 'preparing'
  | 'ready-on-device'
  | 'cloud-available'
  | 'offline-unavailable';

export type RuntimePlatformKind =
  | 'desktop-browser'
  | 'android-browser'
  | 'ios-browser'
  | 'unknown-runtime';

export type PlatformAiCapabilityStatusKey =
  | 'desktop-on-device-available'
  | 'native-not-integrated'
  | 'on-device-unsupported'
  | 'ready-on-device'
  | 'download-required'
  | 'preparing'
  | 'offline-unavailable'
  | 'not-checked';

export type CloudAiCapabilityStatusKey =
  | 'cloud-available'
  | 'offline-unavailable'
  | 'firebase-unconfigured';

export type LocalGuidanceStatusKey = 'local-guidance-ready';

export interface PlatformNavigatorInfo {
  userAgent?: string;
  maxTouchPoints?: number;
  userAgentData?: {
    platform?: string;
    mobile?: boolean;
  };
}

export interface OnDeviceAiStateSnapshot {
  nativeAvailability: NativeLanguageModelAvailability | 'not-checked';
  lifecycleState: OnDeviceAiLifecycleState;
  /**
   * Actual download progress ratio from 0 to 1 provided by the SDK's
   * `onDownloadProgress` callback, or null when progress is unavailable
   * or indeterminate.
   */
  downloadProgress: number | null;
  errorCode: OnDeviceAiErrorCode;
  isPreparing: boolean;
  lastCheckedAt: number | null;
}

export interface OnDeviceAiPreferenceMetadata {
  version: 1;
  preparationRequested: boolean;
  onboardingDismissed: boolean;
}

export interface AiReadinessSummary {
  onDeviceIndicator: AiStatusIndicatorKey;
  systemIndicator: AiStatusIndicatorKey;
  platform: RuntimePlatformKind;
  hasBrowserPromptApi: boolean;
  platformCapabilityIndicator: PlatformAiCapabilityStatusKey;
  cloudStatusIndicator: CloudAiCapabilityStatusKey;
  localGuidanceStatusIndicator: LocalGuidanceStatusKey;
  isOnDeviceReady: boolean;
  canUseCloudOnline: boolean;
}

export interface PromptApiExpectedConfig {
  type: 'text' | 'image' | 'audio';
  languages?: string[];
}

export interface PromptApiMessageContentConfig {
  type: 'text' | 'image' | 'audio';
  value: string;
}

export interface PromptApiInitialMessageConfig {
  role: 'system' | 'user' | 'assistant';
  content: PromptApiMessageContentConfig[];
}

export interface PromptApiCreateOptionsConfig {
  expectedInputs?: PromptApiExpectedConfig[];
  expectedOutputs?: PromptApiExpectedConfig[];
  initialPrompts?: PromptApiInitialMessageConfig[];
}

export interface LanguageModelAvailabilityProvider {
  availability(options?: PromptApiCreateOptionsConfig): Promise<string>;
}

export interface InitializableGenerativeModel {
  initializeDeviceModel(onDownloadProgress?: (progressValue: number) => void): Promise<void>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type OnDeviceAiListener = (snapshot: OnDeviceAiStateSnapshot) => void;

/**
 * Stores strictly non-sensitive UI preference metadata only.
 * Never stores prompts, responses, medical text, tokens, or an authoritative readiness proof.
 */
export const ON_DEVICE_AI_META_STORAGE_KEY = 'resq-ai:on-device-ai-meta:v1';

const DEFAULT_PREFERENCE_META: OnDeviceAiPreferenceMetadata = {
  version: 1,
  preparationRequested: false,
  onboardingDismissed: false,
};

export const INITIAL_ON_DEVICE_AI_SNAPSHOT: OnDeviceAiStateSnapshot = {
  nativeAvailability: 'not-checked',
  lifecycleState: 'not-checked',
  downloadProgress: null,
  errorCode: 'none',
  isPreparing: false,
  lastCheckedAt: null,
};

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadOnDeviceAiPreferenceMetadata(
  storage: StorageLike | null = getDefaultStorage(),
): OnDeviceAiPreferenceMetadata {
  if (!storage) {
    return { ...DEFAULT_PREFERENCE_META };
  }
  try {
    const raw = storage.getItem(ON_DEVICE_AI_META_STORAGE_KEY);
    if (!raw || raw.length > 512) {
      return { ...DEFAULT_PREFERENCE_META };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_PREFERENCE_META };
    }
    const record = parsed as Record<string, unknown>;
    if (record.version !== 1) {
      return { ...DEFAULT_PREFERENCE_META };
    }
    return {
      version: 1,
      preparationRequested: record.preparationRequested === true,
      onboardingDismissed: record.onboardingDismissed === true,
    };
  } catch {
    return { ...DEFAULT_PREFERENCE_META };
  }
}

export function saveOnDeviceAiPreferenceMetadata(
  partial: Partial<Pick<OnDeviceAiPreferenceMetadata, 'preparationRequested' | 'onboardingDismissed'>>,
  storage: StorageLike | null = getDefaultStorage(),
): OnDeviceAiPreferenceMetadata {
  const current = loadOnDeviceAiPreferenceMetadata(storage);
  const next: OnDeviceAiPreferenceMetadata = {
    version: 1,
    preparationRequested:
      typeof partial.preparationRequested === 'boolean'
        ? partial.preparationRequested
        : current.preparationRequested,
    onboardingDismissed:
      typeof partial.onboardingDismissed === 'boolean'
        ? partial.onboardingDismissed
        : current.onboardingDismissed,
  };
  if (!storage) {
    return next;
  }
  try {
    storage.setItem(ON_DEVICE_AI_META_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode errors safely.
  }
  return next;
}

export function clearOnDeviceAiPreferenceMetadata(
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    storage.removeItem(ON_DEVICE_AI_META_STORAGE_KEY);
  } catch {
    // Ignore storage access errors.
  }
}

export function normalizeNativeAvailability(raw: unknown): NativeLanguageModelAvailability {
  if (
    raw === 'available' ||
    raw === 'downloadable' ||
    raw === 'downloading' ||
    raw === 'unavailable'
  ) {
    return raw;
  }
  return 'unavailable';
}

export function detectRuntimePlatformKind(
  navInfo?: PlatformNavigatorInfo | null,
): RuntimePlatformKind {
  const source: PlatformNavigatorInfo | null =
    navInfo !== undefined
      ? navInfo
      : typeof navigator !== 'undefined'
        ? (navigator as unknown as PlatformNavigatorInfo)
        : null;

  if (!source) {
    return 'unknown-runtime';
  }

  const ua = typeof source.userAgent === 'string' ? source.userAgent : '';
  const platformHint =
    typeof source.userAgentData?.platform === 'string' ? source.userAgentData.platform : '';
  const touchPoints = typeof source.maxTouchPoints === 'number' ? source.maxTouchPoints : 0;

  if (
    /iPhone|iPad|iPod/i.test(ua) ||
    platformHint === 'iOS' ||
    (/Macintosh/i.test(ua) && touchPoints > 1)
  ) {
    return 'ios-browser';
  }

  if (/Android/i.test(ua) || platformHint === 'Android') {
    return 'android-browser';
  }

  if (source.userAgentData?.mobile === true || /Mobi/i.test(ua)) {
    return 'unknown-runtime';
  }

  if (ua || platformHint) {
    return 'desktop-browser';
  }

  return 'unknown-runtime';
}

export function isOnDeviceModelReadyState(snapshot: OnDeviceAiStateSnapshot): boolean {
  return snapshot.lifecycleState === 'ready' || snapshot.lifecycleState === 'available';
}

export function computeAiReadinessSummary(
  snapshot: OnDeviceAiStateSnapshot,
  context: {
    isOnline: boolean;
    firebaseReady: boolean;
    platform?: RuntimePlatformKind;
    hasBrowserPromptApi?: boolean;
  },
): AiReadinessSummary {
  const platform = context.platform ?? 'unknown-runtime';
  const hasBrowserPromptApi = context.hasBrowserPromptApi ?? false;
  const isOnDeviceReady = isOnDeviceModelReadyState(snapshot);
  const canUseCloudOnline = context.isOnline && context.firebaseReady;

  let onDeviceIndicator: AiStatusIndicatorKey;
  if (isOnDeviceReady) {
    onDeviceIndicator = 'ready-on-device';
  } else if (
    snapshot.lifecycleState === 'downloading' ||
    snapshot.lifecycleState === 'initializing'
  ) {
    onDeviceIndicator = 'preparing';
  } else if (!context.isOnline) {
    onDeviceIndicator =
      snapshot.lifecycleState === 'unavailable' ? 'not-supported' : 'offline-unavailable';
  } else if (snapshot.lifecycleState === 'unavailable') {
    onDeviceIndicator = 'not-supported';
  } else if (snapshot.lifecycleState === 'downloadable') {
    onDeviceIndicator = 'download-required';
  } else if (snapshot.lifecycleState === 'failed' || snapshot.lifecycleState === 'cancelled') {
    onDeviceIndicator =
      snapshot.nativeAvailability === 'unavailable'
        ? 'not-supported'
        : snapshot.nativeAvailability === 'downloadable'
          ? 'download-required'
          : 'not-checked';
  } else {
    onDeviceIndicator = 'not-checked';
  }

  let systemIndicator: AiStatusIndicatorKey;
  if (isOnDeviceReady) {
    systemIndicator = 'ready-on-device';
  } else if (!context.isOnline) {
    systemIndicator = 'offline-unavailable';
  } else if (
    snapshot.lifecycleState === 'downloading' ||
    snapshot.lifecycleState === 'initializing'
  ) {
    systemIndicator = 'preparing';
  } else if (snapshot.lifecycleState === 'downloadable') {
    systemIndicator = 'download-required';
  } else if (canUseCloudOnline) {
    systemIndicator = 'cloud-available';
  } else if (snapshot.lifecycleState === 'unavailable') {
    systemIndicator = 'not-supported';
  } else {
    systemIndicator = 'not-checked';
  }

  let platformCapabilityIndicator: PlatformAiCapabilityStatusKey;
  if (isOnDeviceReady) {
    platformCapabilityIndicator =
      platform === 'desktop-browser' ? 'desktop-on-device-available' : 'ready-on-device';
  } else if (
    snapshot.lifecycleState === 'downloading' ||
    snapshot.lifecycleState === 'initializing'
  ) {
    platformCapabilityIndicator = 'preparing';
  } else if ((platform === 'android-browser' || platform === 'ios-browser') && !hasBrowserPromptApi) {
    platformCapabilityIndicator = 'native-not-integrated';
  } else if (snapshot.lifecycleState === 'unavailable') {
    platformCapabilityIndicator = 'on-device-unsupported';
  } else if (!context.isOnline) {
    platformCapabilityIndicator = 'offline-unavailable';
  } else if (snapshot.lifecycleState === 'downloadable') {
    platformCapabilityIndicator = 'download-required';
  } else {
    platformCapabilityIndicator = 'not-checked';
  }

  const cloudStatusIndicator: CloudAiCapabilityStatusKey = !context.isOnline
    ? 'offline-unavailable'
    : context.firebaseReady
      ? 'cloud-available'
      : 'firebase-unconfigured';

  return {
    onDeviceIndicator,
    systemIndicator,
    platform,
    hasBrowserPromptApi,
    platformCapabilityIndicator,
    cloudStatusIndicator,
    localGuidanceStatusIndicator: 'local-guidance-ready',
    isOnDeviceReady,
    canUseCloudOnline,
  };
}

function isAbortError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const name = 'name' in error ? (error as { name?: unknown }).name : undefined;
  return name === 'AbortError';
}

export interface OnDeviceAiControllerDeps {
  createOptions: PromptApiCreateOptionsConfig;
  getLanguageModelProvider: () => LanguageModelAvailabilityProvider | null | undefined;
  getModelForInitialization: () => {
    model: InitializableGenerativeModel | null;
    failureReason?: 'firebase-unconfigured' | 'unavailable';
  };
  isOnline: () => boolean;
  storage?: () => StorageLike | null;
  now?: () => number;
}

export class OnDeviceAiController {
  private readonly deps: OnDeviceAiControllerDeps;
  private snapshot: OnDeviceAiStateSnapshot = { ...INITIAL_ON_DEVICE_AI_SNAPSHOT };
  private readonly listeners = new Set<OnDeviceAiListener>();
  private activePreparePromise: Promise<OnDeviceAiStateSnapshot> | null = null;

  constructor(deps: OnDeviceAiControllerDeps) {
    this.deps = deps;
  }

  getSnapshot(): OnDeviceAiStateSnapshot {
    return this.snapshot;
  }

  subscribe(listener: OnDeviceAiListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setSnapshot(next: OnDeviceAiStateSnapshot): void {
    this.snapshot = next;
    for (const listener of this.listeners) {
      listener(next);
    }
  }

  private getNow(): number {
    return this.deps.now ? this.deps.now() : Date.now();
  }

  private async probeNativeAvailability(): Promise<NativeLanguageModelAvailability> {
    const provider = this.deps.getLanguageModelProvider();
    if (!provider || typeof provider.availability !== 'function') {
      return 'unavailable';
    }
    try {
      const raw = await provider.availability(this.deps.createOptions);
      return normalizeNativeAvailability(raw);
    } catch {
      return 'unavailable';
    }
  }

  /**
   * Read-only availability check using the exact shared model createOptions.
   * Never triggers a model download.
   */
  async checkAvailability(): Promise<OnDeviceAiStateSnapshot> {
    if (this.activePreparePromise) {
      return this.snapshot;
    }

    const nativeAvailability = await this.probeNativeAvailability();
    if (this.activePreparePromise) {
      return this.snapshot;
    }

    let lifecycleState: OnDeviceAiLifecycleState;
    switch (nativeAvailability) {
      case 'available':
        lifecycleState = 'available';
        break;
      case 'downloading':
        lifecycleState = 'downloading';
        break;
      case 'downloadable':
        lifecycleState = 'downloadable';
        break;
      default:
        lifecycleState = 'unavailable';
        break;
    }

    const next: OnDeviceAiStateSnapshot = {
      nativeAvailability,
      lifecycleState,
      downloadProgress: null,
      errorCode: 'none',
      isPreparing: false,
      lastCheckedAt: this.getNow(),
    };
    this.setSnapshot(next);
    return next;
  }

  /**
   * Explicit user-triggered preparation using GenerativeModel.initializeDeviceModel().
   * Deduplicates concurrent calls and verifies real availability after completion.
   */
  async prepareModel(): Promise<OnDeviceAiStateSnapshot> {
    if (this.activePreparePromise) {
      return this.activePreparePromise;
    }

    const run = this.executePrepare().finally(() => {
      this.activePreparePromise = null;
    });
    this.activePreparePromise = run;
    return run;
  }

  /**
   * Awaits any in-flight brief final initialization if needed before inference,
   * without blocking on multi-minute online downloads.
   */
  async waitForFinalInitializationIfActive(signal?: AbortSignal): Promise<void> {
    if (!this.activePreparePromise || this.snapshot.lifecycleState !== 'initializing') {
      return;
    }
    if (!signal) {
      await this.activePreparePromise.catch(() => undefined);
      return;
    }
    if (signal.aborted) {
      return;
    }
    await new Promise<void>((resolve) => {
      const onAbort = () => resolve();
      signal.addEventListener('abort', onAbort, { once: true });
      void this.activePreparePromise!
        .catch(() => undefined)
        .finally(() => {
          signal.removeEventListener('abort', onAbort);
          resolve();
        });
    });
  }

  private async executePrepare(): Promise<OnDeviceAiStateSnapshot> {
    const modelResolution = this.deps.getModelForInitialization();
    const preAvailability = await this.probeNativeAvailability();

    if (preAvailability === 'unavailable') {
      const next: OnDeviceAiStateSnapshot = {
        nativeAvailability: 'unavailable',
        lifecycleState: 'unavailable',
        downloadProgress: null,
        errorCode: 'none',
        isPreparing: false,
        lastCheckedAt: this.getNow(),
      };
      this.setSnapshot(next);
      return next;
    }

    if (!modelResolution.model) {
      const next: OnDeviceAiStateSnapshot = {
        nativeAvailability: preAvailability,
        lifecycleState: 'failed',
        downloadProgress: null,
        errorCode:
          modelResolution.failureReason === 'firebase-unconfigured'
            ? 'firebase-unconfigured'
            : 'initialization-failed',
        isPreparing: false,
        lastCheckedAt: this.getNow(),
      };
      this.setSnapshot(next);
      return next;
    }

    if (preAvailability !== 'available' && !this.deps.isOnline()) {
      const next: OnDeviceAiStateSnapshot = {
        nativeAvailability: preAvailability,
        lifecycleState: 'failed',
        downloadProgress: null,
        errorCode: 'offline-required',
        isPreparing: false,
        lastCheckedAt: this.getNow(),
      };
      this.setSnapshot(next);
      return next;
    }

    saveOnDeviceAiPreferenceMetadata(
      { preparationRequested: true },
      this.deps.storage ? this.deps.storage() : getDefaultStorage(),
    );

    const initialPhase: OnDeviceAiLifecycleState =
      preAvailability === 'available' ? 'initializing' : 'downloading';

    this.setSnapshot({
      nativeAvailability: preAvailability,
      lifecycleState: initialPhase,
      downloadProgress: null,
      errorCode: 'none',
      isPreparing: true,
      lastCheckedAt: this.getNow(),
    });

    try {
      await modelResolution.model.initializeDeviceModel((progressValue) => {
        if (typeof progressValue !== 'number' || !Number.isFinite(progressValue)) {
          return;
        }
        const bounded = Math.max(0, Math.min(1, progressValue));
        const previous = this.snapshot.downloadProgress;
        // Treat positive numeric progress as real reported progress; avoid showing a fake 0% bar.
        const nextProgress =
          bounded > 0
            ? previous !== null
              ? Math.max(previous, bounded)
              : bounded
            : previous;

        this.setSnapshot({
          ...this.snapshot,
          lifecycleState: bounded >= 1 ? 'initializing' : 'downloading',
          downloadProgress: nextProgress,
          isPreparing: true,
        });
      });

      this.setSnapshot({
        ...this.snapshot,
        lifecycleState: 'initializing',
        isPreparing: true,
      });

      const verifiedAvailability = await this.probeNativeAvailability();
      if (verifiedAvailability === 'available') {
        const readySnapshot: OnDeviceAiStateSnapshot = {
          nativeAvailability: 'available',
          lifecycleState: 'ready',
          downloadProgress: this.snapshot.downloadProgress !== null ? 1 : null,
          errorCode: 'none',
          isPreparing: false,
          lastCheckedAt: this.getNow(),
        };
        this.setSnapshot(readySnapshot);
        return readySnapshot;
      }

      if (verifiedAvailability === 'downloading') {
        const stillDownloadingSnapshot: OnDeviceAiStateSnapshot = {
          nativeAvailability: 'downloading',
          lifecycleState: 'downloading',
          downloadProgress: this.snapshot.downloadProgress,
          errorCode: 'none',
          isPreparing: false,
          lastCheckedAt: this.getNow(),
        };
        this.setSnapshot(stillDownloadingSnapshot);
        return stillDownloadingSnapshot;
      }

      if (verifiedAvailability === 'unavailable') {
        const unavailableSnapshot: OnDeviceAiStateSnapshot = {
          nativeAvailability: 'unavailable',
          lifecycleState: 'unavailable',
          downloadProgress: null,
          errorCode: 'none',
          isPreparing: false,
          lastCheckedAt: this.getNow(),
        };
        this.setSnapshot(unavailableSnapshot);
        return unavailableSnapshot;
      }

      const unverifiedSnapshot: OnDeviceAiStateSnapshot = {
        nativeAvailability: verifiedAvailability,
        lifecycleState: 'failed',
        downloadProgress: null,
        errorCode: 'verification-failed',
        isPreparing: false,
        lastCheckedAt: this.getNow(),
      };
      this.setSnapshot(unverifiedSnapshot);
      return unverifiedSnapshot;
    } catch (error) {
      const postAvailability = await this.probeNativeAvailability().catch(
        () => preAvailability,
      );

      if (isAbortError(error)) {
        const cancelledSnapshot: OnDeviceAiStateSnapshot = {
          nativeAvailability: postAvailability,
          lifecycleState: 'cancelled',
          downloadProgress: null,
          errorCode: 'cancelled',
          isPreparing: false,
          lastCheckedAt: this.getNow(),
        };
        this.setSnapshot(cancelledSnapshot);
        return cancelledSnapshot;
      }

      const failedSnapshot: OnDeviceAiStateSnapshot = {
        nativeAvailability: postAvailability,
        lifecycleState: postAvailability === 'unavailable' ? 'unavailable' : 'failed',
        downloadProgress: null,
        errorCode:
          postAvailability === 'unavailable'
            ? 'none'
            : !this.deps.isOnline()
              ? 'offline-required'
              : 'initialization-failed',
        isPreparing: false,
        lastCheckedAt: this.getNow(),
      };
      this.setSnapshot(failedSnapshot);
      return failedSnapshot;
    }
  }
}

export interface OfflineGuardedInferenceDeps<TValidated, TSource> {
  isOnline: () => boolean;
  controller: Pick<
    OnDeviceAiController,
    'checkAvailability' | 'waitForFinalInitializationIfActive'
  >;
  generate: () => Promise<{ text: string; inferenceSource: TSource | undefined }>;
  onDeviceSource: TSource;
  parseValidated: (text: string, source: TSource | undefined) => TValidated | null;
  signal?: AbortSignal;
  isTimedOut?: () => boolean;
}

export type GuardedInferenceResult<TValidated> =
  | { ok: true; data: TValidated }
  | {
      ok: false;
      reason: 'offline' | 'timeout' | 'aborted' | 'invalid-response' | 'unavailable';
    };

/**
 * Executes hybrid inference with strict offline protection:
 * - Never triggers cloud fallback while offline.
 * - While offline, runs only when native availability confirms "available",
 *   and accepts responses only when inferenceSource === ON_DEVICE.
 */
export async function executeOfflineGuardedInference<TValidated, TSource>(
  deps: OfflineGuardedInferenceDeps<TValidated, TSource>,
): Promise<GuardedInferenceResult<TValidated>> {
  if (deps.signal?.aborted) {
    return { ok: false, reason: deps.isTimedOut?.() ? 'timeout' : 'aborted' };
  }

  await deps.controller.waitForFinalInitializationIfActive(deps.signal);

  if (deps.signal?.aborted) {
    return { ok: false, reason: deps.isTimedOut?.() ? 'timeout' : 'aborted' };
  }

  const onlineAtStart = deps.isOnline();
  if (!onlineAtStart) {
    const checked = await deps.controller.checkAvailability();
    if (checked.nativeAvailability !== 'available') {
      return { ok: false, reason: 'offline' };
    }
  }

  try {
    const response = await deps.generate();
    if (!deps.isOnline() && response.inferenceSource !== deps.onDeviceSource) {
      return { ok: false, reason: 'offline' };
    }

    const validated = deps.parseValidated(response.text, response.inferenceSource);
    if (!validated) {
      return { ok: false, reason: 'invalid-response' };
    }
    return { ok: true, data: validated };
  } catch {
    if (deps.isTimedOut?.()) {
      return { ok: false, reason: 'timeout' };
    }
    if (deps.signal?.aborted) {
      return { ok: false, reason: 'aborted' };
    }
    if (!deps.isOnline()) {
      return { ok: false, reason: 'offline' };
    }
    return { ok: false, reason: 'unavailable' };
  }
}
