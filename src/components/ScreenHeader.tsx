import { useI18n } from '../i18n/useI18n.ts';
import type { ScreenId } from '../types/app.ts';
import { IconArrowStart, IconFileText } from './Icons.tsx';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  showHandoffAction?: boolean;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  onNavigate,
  showHandoffAction = true,
}: ScreenHeaderProps) {
  const { t } = useI18n();

  return (
    <div className="section-block">
      <div className="screen-topbar">
        <button type="button" className="btn btn--secondary" onClick={onBack}>
          <IconArrowStart size={18} />
          <span>{t.common.back}</span>
        </button>

        <div className="screen-topbar-actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => onNavigate('home')}
          >
            {t.common.home}
          </button>
          {showHandoffAction && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onNavigate('handoff')}
            >
              <IconFileText size={18} />
              <span>{t.common.openHandoff}</span>
            </button>
          )}
        </div>
      </div>

      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && (
          <p className="body-copy" style={{ marginBlockStart: '0.5rem' }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
