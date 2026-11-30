import { useI18n } from '../i18n/useI18n.ts';
import type { Locale, LocationState, ScreenId } from '../types/app.ts';
import { BrandMark, IconMapPin, IconUser } from './Icons.tsx';

interface HeaderProps {
  activeScreen: ScreenId;
  location: LocationState;
  onNavigate: (screen: ScreenId) => void;
}

const LOCALES: readonly Locale[] = ['en', 'fr', 'ar'];

export function Header({ activeScreen, location, onNavigate }: HeaderProps) {
  const { locale, setLocale, t } = useI18n();

  const locationLabel = (() => {
    if (location.status === 'requesting') return t.header.locationChecking;
    if (!location.shareInHandoff) return t.header.locationOff;
    if (location.latitude !== null && location.longitude !== null) return t.header.locationReady;
    if (location.manualLocation.trim()) return t.header.locationManual;
    if (location.status === 'denied') return t.header.locationDenied;
    if (location.status === 'timeout') return t.header.locationTimeout;
    if (location.status === 'unsupported') return t.header.locationUnsupported;
    if (location.status === 'unavailable') return t.header.locationUnavailable;
    return t.header.locationOff;
  })();

  const dotClass =
    location.shareInHandoff && (location.latitude !== null || location.manualLocation.trim())
      ? 'status-dot status-dot--active'
      : location.status === 'denied' ||
          location.status === 'timeout' ||
          location.status === 'unavailable' ||
          location.status === 'unsupported'
        ? 'status-dot status-dot--warn'
        : 'status-dot';

  return (
    <header className="app-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => onNavigate('home')}
          aria-current={activeScreen === 'home' ? 'page' : undefined}
        >
          <BrandMark />
          <span className="brand-text">
            <span className="brand-name">{t.common.appName}</span>
            <span className="brand-sub">{t.common.tagline}</span>
          </span>
        </button>

        <nav className="header-controls" aria-label={t.header.languageLabel}>
          <div className="lang-group" role="group" aria-label={t.header.languageLabel}>
            {LOCALES.map((code) => {
              const label = code.toUpperCase();
              const fullName =
                code === 'en' ? 'English' : code === 'fr' ? 'Français' : 'العربية';
              return (
                <button
                  key={code}
                  type="button"
                  className="lang-btn"
                  aria-pressed={locale === code}
                  aria-label={fullName}
                  onClick={() => setLocale(code)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="header-utility-btn"
            aria-label={`${t.header.locationButtonAria}: ${locationLabel}`}
            onClick={() => onNavigate('handoff')}
          >
            <IconMapPin size={16} />
            <span className={dotClass} aria-hidden="true" />
            <span>{locationLabel}</span>
          </button>

          <button
            type="button"
            className="header-utility-btn"
            aria-current={activeScreen === 'settings' ? 'page' : undefined}
            onClick={() => onNavigate('settings')}
          >
            <IconUser size={16} />
            <span>{t.header.profileButton}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
