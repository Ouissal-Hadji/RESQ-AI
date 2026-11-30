import assert from 'node:assert/strict';
import test from 'node:test';
import { ar } from '../src/i18n/ar.ts';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import {
  applyLocationOutcome,
  clearDeviceCoordinates,
  mapGeolocationErrorCode,
  observeGeolocationPermissionState,
  queryGeolocationPermissionState,
  requestDeviceGeolocation,
} from '../src/lib/geolocation.ts';
import type { IncidentDraft, LocationState, UserProfile } from '../src/types/app.ts';
import { buildHandoffSummary } from '../src/utils/handoffSummary.ts';

const BASE_LOCATION: LocationState = {
  status: 'not-requested',
  latitude: null,
  longitude: null,
  accuracyMeters: null,
  manualLocation: '',
  shareInHandoff: true,
};

const BASE_DRAFT: IncidentDraft = {
  subject: 'someone',
  topicId: 'fainting',
  whatHappened: 'Sudden fainting in hallway',
  observedSigns: ['Pale skin', 'Responds to voice'],
  responsiveness: 'responsive',
  normalBreathing: 'normal',
  incidentTime: '14:15',
  notes: '',
  customSummary: null,
};

const BASE_PROFILE: UserProfile = {
  displayName: '',
  localEmergencyNumber: '',
  medicalNotes: '',
  includeMedicalNotesInHandoff: false,
};

test('passive permission inspection never triggers getCurrentPosition and reads state accurately', async () => {
  let gpsCalls = 0;
  let changeHandler: (() => void) | null = null;
  let currentPermission: PermissionState = 'prompt';

  const env = {
    isSecureContext: true,
    geolocation: {
      getCurrentPosition() {
        gpsCalls += 1;
      },
    },
    permissions: {
      async query() {
        return {
          get state(): PermissionState {
            return currentPermission;
          },
          addEventListener(_type: 'change', listener: () => void) {
            changeHandler = listener;
          },
          removeEventListener(_type: 'change', listener: () => void) {
            if (changeHandler === listener) {
              changeHandler = null;
            }
          },
        };
      },
    },
  };

  assert.equal(await queryGeolocationPermissionState(env), 'prompt');
  const seen: string[] = [];
  const stop = observeGeolocationPermissionState((snap) => seen.push(snap), env);
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(seen, ['prompt']);

  currentPermission = 'denied';
  (changeHandler as (() => void) | null)?.();
  assert.deepEqual(seen, ['prompt', 'denied']);
  stop();
  assert.equal(gpsCalls, 0);
});

test('requestDeviceGeolocation distinguishes granted, denied, timeout, unavailable, unsupported, and invalid coordinates', async () => {
  const grantedOutcome = await requestDeviceGeolocation({
    isSecureContext: true,
    geolocation: {
      getCurrentPosition(success) {
        success({ coords: { latitude: 48.8566, longitude: 2.3522, accuracy: 18.4 } });
      },
    },
  });
  assert.deepEqual(grantedOutcome, {
    status: 'granted',
    latitude: 48.8566,
    longitude: 2.3522,
    accuracyMeters: 18.4,
    shareInHandoff: true,
  });

  const deniedOutcome = await requestDeviceGeolocation({
    isSecureContext: true,
    geolocation: {
      getCurrentPosition(_success, error) {
        error?.({ code: 1 });
      },
    },
  });
  assert.equal(deniedOutcome.status, 'denied');
  assert.equal(deniedOutcome.latitude, null);
  assert.equal(deniedOutcome.longitude, null);

  const timeoutOutcome = await requestDeviceGeolocation({
    isSecureContext: true,
    geolocation: {
      getCurrentPosition(_success, error) {
        error?.({ code: 3 });
      },
    },
  });
  assert.equal(timeoutOutcome.status, 'timeout');
  assert.equal(mapGeolocationErrorCode(3), 'timeout');

  const unavailableOutcome = await requestDeviceGeolocation({
    isSecureContext: true,
    geolocation: {
      getCurrentPosition(_success, error) {
        error?.({ code: 2 });
      },
    },
  });
  assert.equal(unavailableOutcome.status, 'unavailable');

  const invalidCoordsOutcome = await requestDeviceGeolocation({
    isSecureContext: true,
    geolocation: {
      getCurrentPosition(success) {
        success({ coords: { latitude: Number.NaN, longitude: 2.35, accuracy: 5 } });
      },
    },
  });
  assert.equal(invalidCoordsOutcome.status, 'unavailable');
  assert.equal(invalidCoordsOutcome.latitude, null);

  const insecureOutcome = await requestDeviceGeolocation({
    isSecureContext: false,
    geolocation: {
      getCurrentPosition(success) {
        success({ coords: { latitude: 10, longitude: 20, accuracy: 5 } });
      },
    },
  });
  assert.equal(insecureOutcome.status, 'unsupported');

  const missingApiOutcome = await requestDeviceGeolocation({
    isSecureContext: true,
    geolocation: null,
  });
  assert.equal(missingApiOutcome.status, 'unsupported');
});

test('clearDeviceCoordinates resets GPS without erasing manual address and handoff respects share toggle', () => {
  const withManual: LocationState = {
    ...BASE_LOCATION,
    manualLocation: '14 Rue de Rivoli, 2nd floor',
  };

  const withGps = applyLocationOutcome(withManual, {
    status: 'granted',
    latitude: 48.8566,
    longitude: 2.3522,
    accuracyMeters: 22,
    shareInHandoff: true,
  });
  const sharedSummary = buildHandoffSummary(BASE_DRAFT, withGps, BASE_PROFILE, en);
  assert.ok(sharedSummary.includes('14 Rue de Rivoli, 2nd floor'));
  assert.ok(sharedSummary.includes('48.85660, 2.35220'));

  const disabledSummary = buildHandoffSummary(
    BASE_DRAFT,
    { ...withGps, shareInHandoff: false },
    BASE_PROFILE,
    en,
  );
  assert.ok(disabledSummary.includes(en.handoff.summaryTemplate.locationHidden));
  assert.ok(!disabledSummary.includes('48.85660, 2.35220'));

  const cleared = clearDeviceCoordinates(withGps);
  assert.equal(cleared.status, 'not-requested');
  assert.equal(cleared.latitude, null);
  assert.equal(cleared.longitude, null);
  assert.equal(cleared.manualLocation, '14 Rue de Rivoli, 2nd floor');

  const deniedFallbackSummary = buildHandoffSummary(
    BASE_DRAFT,
    { ...cleared, status: 'denied' },
    BASE_PROFILE,
    en,
  );
  assert.ok(deniedFallbackSummary.includes('14 Rue de Rivoli, 2nd floor'));
});

test('EN, FR, and AR GPS copy covers all states cleanly without em dashes', () => {
  for (const dict of [en, fr, ar]) {
    const headerKeys = [
      dict.header.locationOff,
      dict.header.locationChecking,
      dict.header.locationReady,
      dict.header.locationManual,
      dict.header.locationDenied,
      dict.header.locationTimeout,
      dict.header.locationUnavailable,
      dict.header.locationUnsupported,
    ];
    const handoffKeys = [
      dict.handoff.gpsCheckingNote,
      dict.handoff.gpsGrantedNote,
      dict.handoff.gpsDeniedNote,
      dict.handoff.gpsTimeoutNote,
      dict.handoff.gpsUnavailableNote,
      dict.handoff.gpsUnsupportedNote,
      dict.handoff.gpsPromptNote,
      dict.handoff.gpsPermissionBlockedNote,
      dict.handoff.gpsSharingDisabledNote,
    ];
    for (const value of [...headerKeys, ...handoffKeys]) {
      assert.ok(value.length > 0);
      assert.ok(!value.includes('—'), `Unexpected em dash in ${value}`);
    }
  }
});
