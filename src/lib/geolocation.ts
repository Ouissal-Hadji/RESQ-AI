import type { LocationPermissionStatus, LocationState } from '../types/app.ts';

export type GeolocationPermissionSnapshot = 'prompt' | 'granted' | 'denied' | 'unsupported';

export interface GeolocationPositionLike {
  coords: {
    latitude: number;
    longitude: number;
    accuracy?: number | null;
  };
}

export interface GeolocationErrorLike {
  code: number;
}

export interface GeolocationApiLike {
  getCurrentPosition: (
    success: (position: GeolocationPositionLike) => void,
    error?: (error: GeolocationErrorLike) => void,
    options?: PositionOptions,
  ) => void;
}

export interface PermissionsApiLike {
  query: (descriptor: PermissionDescriptor) => Promise<{
    state: PermissionState;
    addEventListener?: (type: 'change', listener: () => void) => void;
    removeEventListener?: (type: 'change', listener: () => void) => void;
  }>;
}

export interface GeolocationEnvironment {
  isSecureContext?: boolean;
  geolocation?: GeolocationApiLike | null;
  permissions?: PermissionsApiLike | null;
}

export interface LocationRequestOutcome {
  status: LocationPermissionStatus;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  shareInHandoff?: boolean;
}

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10000,
  maximumAge: 60000,
};

const PERMISSION_DENIED_CODE = 1;
const TIMEOUT_CODE = 3;

function getDefaultEnvironment(): GeolocationEnvironment {
  if (typeof navigator === 'undefined') {
    return { isSecureContext: false, geolocation: null, permissions: null };
  }
  const secure =
    typeof window !== 'undefined' && typeof window.isSecureContext === 'boolean'
      ? window.isSecureContext
      : true;
  return {
    isSecureContext: secure,
    geolocation: 'geolocation' in navigator ? navigator.geolocation : null,
    permissions: 'permissions' in navigator ? navigator.permissions : null,
  };
}

/**
 * Maps standard GeolocationPositionError codes to explicit app states without collapsing timeouts.
 */
export function mapGeolocationErrorCode(code: number): LocationPermissionStatus {
  if (code === PERMISSION_DENIED_CODE) {
    return 'denied';
  }
  if (code === TIMEOUT_CODE) {
    return 'timeout';
  }
  return 'unavailable';
}

function isValidCoordinatePair(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Read-only Permissions API check. Never requests coordinates automatically.
 */
export async function queryGeolocationPermissionState(
  env: GeolocationEnvironment = getDefaultEnvironment(),
): Promise<GeolocationPermissionSnapshot> {
  if (env.isSecureContext === false || !env.permissions || typeof env.permissions.query !== 'function') {
    return 'unsupported';
  }
  try {
    const status = await env.permissions.query({ name: 'geolocation' });
    if (status.state === 'granted' || status.state === 'denied' || status.state === 'prompt') {
      return status.state;
    }
    return 'unsupported';
  } catch {
    return 'unsupported';
  }
}

/**
 * Passively subscribes to browser geolocation permission changes without prompting the user.
 */
export function observeGeolocationPermissionState(
  onChange: (snapshot: GeolocationPermissionSnapshot) => void,
  env: GeolocationEnvironment = getDefaultEnvironment(),
): () => void {
  if (env.isSecureContext === false || !env.permissions || typeof env.permissions.query !== 'function') {
    onChange('unsupported');
    return () => {};
  }

  let cancelled = false;
  let permissionStatus: {
    state: PermissionState;
    addEventListener?: (type: 'change', listener: () => void) => void;
    removeEventListener?: (type: 'change', listener: () => void) => void;
  } | null = null;

  const handlePermissionChange = () => {
    if (cancelled || !permissionStatus) return;
    const state = permissionStatus.state;
    onChange(
      state === 'granted' || state === 'denied' || state === 'prompt' ? state : 'unsupported',
    );
  };

  void env.permissions
    .query({ name: 'geolocation' })
    .then((result) => {
      if (cancelled) return;
      permissionStatus = result;
      handlePermissionChange();
      result.addEventListener?.('change', handlePermissionChange);
    })
    .catch(() => {
      if (!cancelled) {
        onChange('unsupported');
      }
    });

  return () => {
    cancelled = true;
    permissionStatus?.removeEventListener?.('change', handlePermissionChange);
  };
}

/**
 * Explicitly requests coordinates from the browser Geolocation API after a user click.
 * Never fabricates fallback coordinates on errors or invalid readings.
 */
export function requestDeviceGeolocation(
  env: GeolocationEnvironment = getDefaultEnvironment(),
  options: PositionOptions = GEOLOCATION_OPTIONS,
): Promise<LocationRequestOutcome> {
  if (
    env.isSecureContext === false ||
    !env.geolocation ||
    typeof env.geolocation.getCurrentPosition !== 'function'
  ) {
    return Promise.resolve({
      status: 'unsupported',
      latitude: null,
      longitude: null,
      accuracyMeters: null,
    });
  }

  return new Promise((resolve) => {
    try {
      env.geolocation!.getCurrentPosition(
        (position) => {
          const latitude = position?.coords?.latitude;
          const longitude = position?.coords?.longitude;
          if (!isValidCoordinatePair(latitude, longitude)) {
            resolve({
              status: 'unavailable',
              latitude: null,
              longitude: null,
              accuracyMeters: null,
            });
            return;
          }
          const rawAccuracy = position.coords.accuracy;
          const accuracyMeters =
            typeof rawAccuracy === 'number' && Number.isFinite(rawAccuracy) && rawAccuracy >= 0
              ? rawAccuracy
              : null;
          resolve({
            status: 'granted',
            latitude,
            longitude,
            accuracyMeters,
            shareInHandoff: true,
          });
        },
        (error) => {
          resolve({
            status: mapGeolocationErrorCode(error?.code ?? 2),
            latitude: null,
            longitude: null,
            accuracyMeters: null,
          });
        },
        options,
      );
    } catch {
      resolve({
        status: 'unavailable',
        latitude: null,
        longitude: null,
        accuracyMeters: null,
      });
    }
  });
}

/**
 * Pure state transition helpers so UI components and tests verify GPS transitions consistently.
 */
export function applyLocationOutcome(
  prev: LocationState,
  outcome: LocationRequestOutcome,
): LocationState {
  return {
    ...prev,
    status: outcome.status,
    latitude: outcome.latitude,
    longitude: outcome.longitude,
    accuracyMeters: outcome.accuracyMeters,
    shareInHandoff:
      typeof outcome.shareInHandoff === 'boolean' ? outcome.shareInHandoff : prev.shareInHandoff,
  };
}

export function clearDeviceCoordinates(prev: LocationState): LocationState {
  return {
    ...prev,
    status: 'not-requested',
    latitude: null,
    longitude: null,
    accuracyMeters: null,
  };
}
