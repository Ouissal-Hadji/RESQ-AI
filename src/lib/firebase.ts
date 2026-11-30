import { getApp, getApps, initializeApp } from 'firebase/app';
import type { FirebaseApp, FirebaseOptions } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import type { AppCheck } from 'firebase/app-check';

export type FirebaseInitStatus =
  | 'ready'
  | 'missing-config'
  | 'missing-app-check-key'
  | 'unavailable'
  | 'error';

export interface FirebaseServicesState {
  status: FirebaseInitStatus;
  isConfigured: boolean;
  isAppCheckReady: boolean;
  isDebugMode: boolean;
  app: FirebaseApp | null;
  appCheck: AppCheck | null;
  missingEnvVars: readonly string[];
  errorMessage: string | null;
}

const REQUIRED_APP_ENV_VARS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

const APP_CHECK_SITE_KEY_VAR = 'VITE_RECAPTCHA_ENTERPRISE_SITE_KEY';

let cachedState: FirebaseServicesState | null = null;

function readEnvValue(key: keyof ImportMetaEnv): string {
  const env = (import.meta as { env?: Partial<ImportMetaEnv> }).env;
  const raw = env?.[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

function collectMissingEnvVars(): string[] {
  const missing: string[] = [];

  for (const key of REQUIRED_APP_ENV_VARS) {
    if (!readEnvValue(key)) {
      missing.push(key);
    }
  }

  if (!readEnvValue(APP_CHECK_SITE_KEY_VAR)) {
    missing.push(APP_CHECK_SITE_KEY_VAR);
  }

  return missing;
}

function shouldEnableAppCheckDebug(): boolean {
  const env = (import.meta as { env?: { DEV?: boolean } }).env;
  if (!env?.DEV || typeof window === 'undefined') {
    return false;
  }

  const hostname = window.location.hostname;
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

/**
 * Initializes the modular Firebase app and Firebase App Check (reCAPTCHA Enterprise).
 * Safe to invoke multiple times and safe to call when environment variables are absent.
 * Must run before any future Firebase AI Logic calls.
 */
export function initializeFirebaseServices(): FirebaseServicesState {
  if (cachedState !== null) {
    return cachedState;
  }

  const missingEnvVars = collectMissingEnvVars();
  const missingAppVars = missingEnvVars.filter((key) => key !== APP_CHECK_SITE_KEY_VAR);

  if (missingAppVars.length > 0) {
    cachedState = {
      status: 'missing-config',
      isConfigured: false,
      isAppCheckReady: false,
      isDebugMode: false,
      app: null,
      appCheck: null,
      missingEnvVars,
      errorMessage: null,
    };
    return cachedState;
  }

  const firebaseOptions: FirebaseOptions = {
    apiKey: readEnvValue('VITE_FIREBASE_API_KEY'),
    authDomain: readEnvValue('VITE_FIREBASE_AUTH_DOMAIN'),
    projectId: readEnvValue('VITE_FIREBASE_PROJECT_ID'),
    storageBucket: readEnvValue('VITE_FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: readEnvValue('VITE_FIREBASE_MESSAGING_SENDER_ID'),
    appId: readEnvValue('VITE_FIREBASE_APP_ID'),
  };

  let app: FirebaseApp;
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseOptions);
  } catch (error) {
    cachedState = {
      status: 'error',
      isConfigured: false,
      isAppCheckReady: false,
      isDebugMode: false,
      app: null,
      appCheck: null,
      missingEnvVars,
      errorMessage:
        error instanceof Error ? error.message : 'Unable to initialize Firebase App.',
    };
    return cachedState;
  }

  const siteKey = readEnvValue(APP_CHECK_SITE_KEY_VAR);
  if (!siteKey) {
    cachedState = {
      status: 'missing-app-check-key',
      isConfigured: false,
      isAppCheckReady: false,
      isDebugMode: false,
      app,
      appCheck: null,
      missingEnvVars,
      errorMessage: null,
    };
    return cachedState;
  }

  if (typeof window === 'undefined' || typeof self === 'undefined') {
    cachedState = {
      status: 'unavailable',
      isConfigured: false,
      isAppCheckReady: false,
      isDebugMode: false,
      app,
      appCheck: null,
      missingEnvVars: [],
      errorMessage: null,
    };
    return cachedState;
  }

  const isDebugMode = shouldEnableAppCheckDebug();

  try {
    if (isDebugMode) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }

    const appCheck = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });

    cachedState = {
      status: 'ready',
      isConfigured: true,
      isAppCheckReady: true,
      isDebugMode,
      app,
      appCheck,
      missingEnvVars: [],
      errorMessage: null,
    };
    return cachedState;
  } catch (error) {
    cachedState = {
      status: 'error',
      isConfigured: false,
      isAppCheckReady: false,
      isDebugMode,
      app,
      appCheck: null,
      missingEnvVars: [],
      errorMessage:
        error instanceof Error ? error.message : 'Unable to initialize Firebase App Check.',
    };
    return cachedState;
  }
}

export function getFirebaseStatus(): FirebaseServicesState {
  return initializeFirebaseServices();
}
