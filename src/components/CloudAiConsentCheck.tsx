import { useI18n } from '../i18n/useI18n.ts';

interface CloudAiConsentCheckProps {
  visible: boolean;
  checked: boolean;
  onChange: (allowed: boolean) => void;
}

export function CloudAiConsentCheck({
  visible,
  checked,
  onChange,
}: CloudAiConsentCheckProps) {
  const { t } = useI18n();

  if (!visible) {
    return null;
  }

  return (
    <label className="check-row">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="body-copy" style={{ color: 'var(--color-ink)' }}>
        {t.companion.aiCloudConsentLabel}
      </span>
    </label>
  );
}
