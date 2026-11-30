import { useI18n } from '../i18n/useI18n.ts';

export function WelcomeEmblem() {
  const { t } = useI18n();

  return (
    <div className="welcome-visual-wrap">
      <div className="welcome-steps-caption">
        <strong>{t.home.visualTitle}</strong>
        <span>{t.home.visualSubtitle}</span>
      </div>
      <svg
        width="176"
        height="64"
        viewBox="0 0 176 64"
        fill="none"
        className="rtl-flip"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="174"
          height="62"
          rx="8"
          fill="#F4F1EB"
          stroke="#D7D2C8"
        />
        <line x1="36" y1="32" x2="140" y2="32" stroke="#B9B2A5" strokeWidth="1.5" />
        {/* Step 1 node: Assess */}
        <circle cx="36" cy="32" r="11" fill="#FFFFFF" stroke="#C94F56" strokeWidth="2" />
        <circle cx="36" cy="32" r="3.5" fill="#C94F56" />
        {/* Step 2 node: Guide */}
        <circle cx="88" cy="32" r="11" fill="#FFFFFF" stroke="#16A69A" strokeWidth="2" />
        <path
          d="M84 32h8M88 28v8"
          stroke="#0D786F"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Step 3 node: Handoff */}
        <circle cx="140" cy="32" r="11" fill="#102A35" />
        <path
          d="M136 32.5l2.6 2.6 5.4-5.4"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
