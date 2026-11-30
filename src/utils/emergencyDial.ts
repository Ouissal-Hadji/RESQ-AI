export function buildSafeTelHref(rawNumber: string): string | null {
  const cleaned = rawNumber.replace(/[^0-9+#*,;]/g, '').trim();
  if (!/[0-9]/.test(cleaned)) {
    return null;
  }
  return `tel:${cleaned}`;
}
