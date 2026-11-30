import { useI18n } from '../i18n/useI18n.ts';
import type {
  AiStatusIndicatorKey,
  CloudAiCapabilityStatusKey,
  PlatformAiCapabilityStatusKey,
} from '../services/hybridAi.ts';

interface AiStatusIndicatorProps {
  status: AiStatusIndicatorKey;
  suffix?: string;
}

function getSystemDotClass(status: AiStatusIndicatorKey): string {
  if (status === 'ready-on-device' || status === 'cloud-available') {
    return 'status-dot status-dot--active';
  }
  if (status === 'offline-unavailable' || status === 'not-supported') {
    return 'status-dot status-dot--warn';
  }
  return 'status-dot';
}

function getPlatformDotClass(status: PlatformAiCapabilityStatusKey): string {
  if (status === 'desktop-on-device-available' || status === 'ready-on-device') {
    return 'status-dot status-dot--active';
  }
  if (
    status === 'native-not-integrated' ||
    status === 'on-device-unsupported' ||
    status === 'offline-unavailable'
  ) {
    return 'status-dot status-dot--warn';
  }
  return 'status-dot';
}

function getCloudDotClass(status: CloudAiCapabilityStatusKey): string {
  if (status === 'cloud-available') {
    return 'status-dot status-dot--active';
  }
  if (status === 'offline-unavailable' || status === 'firebase-unconfigured') {
    return 'status-dot status-dot--warn';
  }
  return 'status-dot';
}

export function AiStatusIndicator({ status, suffix }: AiStatusIndicatorProps) {
  const { t } = useI18n();
  const label = t.aiPrep.indicators[status];

  return (
    <span className="readiness-state">
      <span className={getSystemDotClass(status)} aria-hidden="true" />
      <span>{suffix ? `${label} (${suffix})` : label}</span>
    </span>
  );
}

export function PlatformCapabilityIndicator({
  platformStatus,
}: {
  platformStatus: PlatformAiCapabilityStatusKey;
}) {
  const { t } = useI18n();
  return (
    <span className="readiness-state">
      <span className={getPlatformDotClass(platformStatus)} aria-hidden="true" />
      <span>{t.aiPrep.platformCapabilities[platformStatus]}</span>
    </span>
  );
}

export function CloudCapabilityIndicator({
  cloudStatus,
}: {
  cloudStatus: CloudAiCapabilityStatusKey;
}) {
  const { t } = useI18n();
  return (
    <span className="readiness-state">
      <span className={getCloudDotClass(cloudStatus)} aria-hidden="true" />
      <span>{t.aiPrep.cloudCapabilities[cloudStatus]}</span>
    </span>
  );
}

export function LocalGuidanceIndicator() {
  const { t } = useI18n();
  return (
    <span className="readiness-state">
      <span className="status-dot status-dot--active" aria-hidden="true" />
      <span>{t.aiPrep.localGuidanceReady}</span>
    </span>
  );
}
