import type { Locale } from '../../types/app.ts';
import type { ProtocolDecisionOption, ProtocolNode } from '../../types/protocolGraph.ts';
import { protocolGraphAr } from './ar.ts';
import { protocolGraphEn } from './en.ts';
import { protocolGraphFr } from './fr.ts';
import {
  resolveNodeCopy,
  resolveOptionCopy,
  resolveRuleDescription,
  resolveUnknownKeyLabel,
  type LocalizedNodeCopy,
  type LocalizedOptionCopy,
  type ProtocolGraphLocaleBundle,
} from './types.ts';

export type { LocalizedNodeCopy, LocalizedOptionCopy, ProtocolGraphLocaleBundle };

export const PROTOCOL_GRAPH_TRANSLATIONS: Readonly<Record<Locale, ProtocolGraphLocaleBundle>> = {
  en: protocolGraphEn,
  fr: protocolGraphFr,
  ar: protocolGraphAr,
};

export function getProtocolGraphBundle(locale: Locale): ProtocolGraphLocaleBundle {
  return PROTOCOL_GRAPH_TRANSLATIONS[locale];
}

export function getLocalizedNodeCopy(locale: Locale, node: ProtocolNode): LocalizedNodeCopy {
  return resolveNodeCopy(PROTOCOL_GRAPH_TRANSLATIONS[locale], node);
}

export function getLocalizedOptionCopy(
  locale: Locale,
  nodeId: string,
  option: ProtocolDecisionOption,
): LocalizedOptionCopy {
  return resolveOptionCopy(PROTOCOL_GRAPH_TRANSLATIONS[locale], nodeId, option);
}

export function getLocalizedRuleDescription(
  locale: Locale,
  ruleId: string,
  fallback: string,
): string {
  return resolveRuleDescription(PROTOCOL_GRAPH_TRANSLATIONS[locale], ruleId, fallback);
}

export function getLocalizedUnknownKeyLabel(
  locale: Locale,
  unknownKey: string,
): string {
  return resolveUnknownKeyLabel(PROTOCOL_GRAPH_TRANSLATIONS[locale], unknownKey);
}
