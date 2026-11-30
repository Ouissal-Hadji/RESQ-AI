import type { ReactNode } from 'react';
import { useI18n } from '../i18n/useI18n.ts';
import { buildSafeTelHref } from '../utils/emergencyDial.ts';
import { IconAlert, IconPhone } from './Icons.tsx';

interface EmergencyCallStripProps {
  localEmergencyNumber: string;
  urgent?: boolean;
  statusHeadline?: string;
  bannerText?: string;
  secondaryAction?: ReactNode;
  onNavigateSettings: () => void;
}

export function EmergencyCallStrip({
  localEmergencyNumber,
  urgent = false,
  statusHeadline,
  bannerText,
  secondaryAction,
  onNavigateSettings,
}: EmergencyCallStripProps) {
  const { t } = useI18n();
  const trimmedNumber = localEmergencyNumber.trim();
  const safeTelHref = trimmedNumber ? buildSafeTelHref(trimmedNumber) : null;

  const headline =
    statusHeadline ??
    (urgent
      ? t.companion.emsStatusLabels['urgent-call-now']
      : t.companion.emsCallStripHeading);
  const message =
    bannerText ?? (urgent ? t.companion.emsUrgentBanner : t.companion.emsStandardBanner);

  return (
    <section
      className={`companion-ems-strip ${urgent ? 'companion-ems-strip--urgent' : ''}`}
      aria-label={t.companion.emsCallStripHeading}
      role={urgent ? 'alert' : 'region'}
    >
      <div className="companion-ems-copy">
        <div className={urgent ? 'emergency-badge-row' : 'field-label'}>
          <IconAlert size={18} />
          <span>{headline}</span>
        </div>
        <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
          {message}
        </p>
        {!safeTelHref && <p className="field-hint">{t.companion.emsLocalNumberReminder}</p>}
      </div>

      <div className="companion-ems-actions">
        {safeTelHref ? (
          <a className="btn btn--emergency" href={safeTelHref}>
            <IconPhone size={18} />
            <span>{t.companion.emsDialNumberBtn.replace('{number}', trimmedNumber)}</span>
          </a>
        ) : (
          <button type="button" className="btn btn--secondary" onClick={onNavigateSettings}>
            {t.companion.emsSetNumberBtn}
          </button>
        )}
        {secondaryAction}
      </div>
    </section>
  );
}
