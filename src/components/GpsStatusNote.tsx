import { Bdi } from './Bdi.tsx';
import { useI18n } from '../i18n/useI18n.ts';
import type { GeolocationPermissionSnapshot } from '../lib/geolocation.ts';
import type { LocationState } from '../types/app.ts';
import { formatCoordinates } from '../utils/handoffSummary.ts';

interface GpsStatusNoteProps {
  location: LocationState;
  permissionSnapshot: GeolocationPermissionSnapshot;
  showSharingDisabledHint?: boolean;
}

export function GpsStatusNote({
  location,
  permissionSnapshot,
  showSharingDisabledHint = false,
}: GpsStatusNoteProps) {
  const { t } = useI18n();
  const hasCoordinates = location.latitude !== null && location.longitude !== null;
  const hasManualLocation = location.manualLocation.trim().length > 0;

  const statusText = (() => {
    if (location.status === 'requesting') return t.handoff.gpsCheckingNote;
    if (hasCoordinates) {
      return !location.shareInHandoff
        ? t.handoff.gpsSharingDisabledNote
        : t.handoff.gpsGrantedNote;
    }
    if (location.status === 'denied') return t.handoff.gpsDeniedNote;
    if (location.status === 'timeout') return t.handoff.gpsTimeoutNote;
    if (location.status === 'unavailable') return t.handoff.gpsUnavailableNote;
    if (location.status === 'unsupported') return t.handoff.gpsUnsupportedNote;
    if (showSharingDisabledHint && hasManualLocation && !location.shareInHandoff) {
      return t.handoff.gpsSharingDisabledNote;
    }
    if (permissionSnapshot === 'denied') return t.handoff.gpsPermissionBlockedNote;
    if (permissionSnapshot === 'prompt') return t.handoff.gpsPromptNote;
    return null;
  })();

  return (
    <>
      {hasCoordinates && (
        <p className="body-copy" style={{ color: 'var(--color-navy)', fontWeight: 600 }}>
          {t.handoff.gpsCoordinatesLabel}:{' '}
          <Bdi>
            {formatCoordinates(location.latitude!, location.longitude!)}
            {location.accuracyMeters !== null
              ? ` (±${Math.round(location.accuracyMeters)} ${t.handoff.accuracySuffix})`
              : ''}
          </Bdi>
        </p>
      )}

      {statusText && (
        <p className="field-hint" role="status" aria-live="polite">
          {statusText}
        </p>
      )}
    </>
  );
}
