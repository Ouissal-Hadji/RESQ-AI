import type {
  ProtocolDecisionOption,
  ProtocolNode,
} from '../../types/protocolGraph.ts';

export interface LocalizedOptionCopy {
  label: string;
  uncertaintyNote?: string;
}

export interface LocalizedNodeCopy {
  title: string;
  instructionText: string;
  rationaleText: string;
  questionPrompt?: string;
  suggestedTimerLabel?: string;
  blockedSafeGuidance?: string;
  options: Readonly<Record<string, LocalizedOptionCopy>>;
}

export interface ProtocolGraphLocaleBundle {
  nodes: Readonly<Record<string, LocalizedNodeCopy>>;
  rules: Readonly<Record<string, string>>;
  unknownKeys: Readonly<Record<string, string>>;
  limitationNotices: {
    pendingReview: string;
    unresolvedPendingReview: string;
  };
}

export function resolveOptionCopy(
  bundle: ProtocolGraphLocaleBundle,
  nodeId: string,
  option: ProtocolDecisionOption,
): LocalizedOptionCopy {
  const localized = bundle.nodes[nodeId]?.options[option.id];
  if (localized) {
    return localized;
  }
  return {
    label: option.label,
    uncertaintyNote: option.uncertaintyNote,
  };
}

export function resolveNodeCopy(
  bundle: ProtocolGraphLocaleBundle,
  node: ProtocolNode,
): LocalizedNodeCopy {
  const localized = bundle.nodes[node.id];
  if (localized) {
    return localized;
  }
  const fallbackOptions: Record<string, LocalizedOptionCopy> = {};
  for (const opt of node.options ?? []) {
    fallbackOptions[opt.id] = {
      label: opt.label,
      uncertaintyNote: opt.uncertaintyNote,
    };
  }
  return {
    title: node.title,
    instructionText: node.instructionText,
    rationaleText: node.rationaleText,
    questionPrompt: node.questionPrompt,
    suggestedTimerLabel: node.suggestedTimerLabel,
    blockedSafeGuidance: node.blockedSafeGuidance,
    options: fallbackOptions,
  };
}

export function resolveRuleDescription(
  bundle: ProtocolGraphLocaleBundle,
  ruleId: string,
  fallback: string,
): string {
  return bundle.rules[ruleId] ?? fallback;
}

export function resolveUnknownKeyLabel(
  bundle: ProtocolGraphLocaleBundle,
  unknownKey: string,
): string {
  return bundle.unknownKeys[unknownKey] ?? unknownKey;
}
