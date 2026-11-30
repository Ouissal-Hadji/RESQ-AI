import type { TranslationDictionary } from '../i18n/types.ts';
import type { CompanionHandoffProjection } from '../lib/protocolCompanionSession.ts';
import type { IncidentDraft, LocationState, SessionAiAssist, UserProfile } from '../types/app.ts';
import { formatObservedSignsList, resolveIncidentTimeLabel } from './draftTokens.ts';

export function formatStepLabel(template: string, current: number, total: number): string {
  return template.replace('{current}', String(current)).replace('{total}', String(total));
}

export function formatCoordinates(latitude: number, longitude: number): string {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

export function resolveEffectiveStatuses(
  draft: Pick<IncidentDraft, 'responsiveness' | 'normalBreathing'>,
  companionProjection?: CompanionHandoffProjection | null,
): Pick<IncidentDraft, 'responsiveness' | 'normalBreathing'> {
  const responsiveness =
    draft.responsiveness !== 'unknown'
      ? draft.responsiveness
      : companionProjection?.derivedResponsiveness ?? 'unknown';

  const normalBreathing =
    draft.normalBreathing !== 'unknown'
      ? draft.normalBreathing
      : companionProjection?.derivedNormalBreathing ?? 'unknown';

  return { responsiveness, normalBreathing };
}

/**
 * Generates an accurate, structured emergency responder summary from live draft
 * state, authorized location details, and session-memory companion facts.
 * Clearly distinguishes user-confirmed facts from AI-assisted wording and never
 * labels uncertain, blocked, or failed checks as completed actions.
 */
export function buildHandoffSummary(
  draft: IncidentDraft,
  location: LocationState,
  profile: UserProfile,
  t: TranslationDictionary,
  sessionAiAssist?: SessionAiAssist | null,
  companionProjection?: CompanionHandoffProjection | null,
): string {
  const tpl = t.handoff.summaryTemplate;
  const activeTopicTitle = companionProjection?.activeTopicTitle
    ? companionProjection.activeTopicTitle
    : draft.topicId
      ? t.topics[draft.topicId].title
      : t.common.notSelected;

  const userSituation = draft.whatHappened.trim() || t.common.notSelected;
  const userSigns = formatObservedSignsList(draft.observedSigns, t);
  const userSignsText = userSigns.length > 0 ? userSigns.join(', ') : t.common.notSelected;

  const { responsiveness, normalBreathing } = resolveEffectiveStatuses(draft, companionProjection);

  const responsiveLabel =
    responsiveness === 'responsive'
      ? t.handoff.statusOptions.responsive.yes
      : responsiveness === 'unresponsive'
        ? t.handoff.statusOptions.responsive.no
        : t.handoff.statusOptions.responsive.unknown;

  const breathingLabel =
    normalBreathing === 'normal'
      ? t.handoff.statusOptions.breathing.normal
      : normalBreathing === 'abnormal'
        ? t.handoff.statusOptions.breathing.abnormal
        : t.handoff.statusOptions.breathing.unknown;

  const resolvedTime = resolveIncidentTimeLabel(draft.incidentTime, t).trim();
  const timeLabel = resolvedTime || t.common.notSelected;

  let locationText = tpl.locationHidden;
  if (location.shareInHandoff) {
    const parts: string[] = [];
    if (location.manualLocation.trim()) {
      parts.push(location.manualLocation.trim());
    }
    if (location.latitude !== null && location.longitude !== null) {
      parts.push(`GPS: ${formatCoordinates(location.latitude, location.longitude)}`);
    }
    locationText = parts.length > 0 ? parts.join(' | ') : t.common.notSelected;
  }

  const lines: string[] = [
    tpl.header,
    `${tpl.selectedTopic}: ${activeTopicTitle}`,
    `${tpl.whatHappened}: ${userSituation}`,
  ];

  if (sessionAiAssist?.summary.trim()) {
    lines.push(`${tpl.aiDraftedWording}: ${sessionAiAssist.summary.trim()}`);
  }

  lines.push(`${tpl.observed}: ${userSignsText}`);

  if (sessionAiAssist?.facts.length) {
    lines.push(`${tpl.aiExtractedFacts}: ${sessionAiAssist.facts.join(', ')}`);
  }

  lines.push(`${tpl.responsive}: ${responsiveLabel}`);
  lines.push(`${tpl.breathing}: ${breathingLabel}`);
  lines.push(`${tpl.time}: ${timeLabel}`);
  lines.push(`${tpl.location}: ${locationText}`);

  if (companionProjection) {
    if (
      companionProjection.urgentEscalationFlag ||
      companionProjection.entries.length > 0 ||
      companionProjection.redirectNotes.length > 0 ||
      companionProjection.blockedStopNotes.length > 0
    ) {
      lines.push(
        `${t.companion.handoffCompanionHeading} (${companionProjection.activeTopicTitle}):`,
      );
    }
    if (companionProjection.urgentEscalationFlag) {
      lines.push(`- ${t.companion.handoffCompanionUrgentFlag}`);
    }

    if (companionProjection.confirmedChecks.length > 0) {
      lines.push(`${tpl.confirmedChecks}:`);
      for (const check of companionProjection.confirmedChecks) {
        lines.push(`- ${check}`);
      }
    }

    if (companionProjection.confirmedActions.length > 0) {
      lines.push(`${tpl.confirmedActions}:`);
      for (const action of companionProjection.confirmedActions) {
        lines.push(`- ${action}`);
      }
    }

    if (companionProjection.reportedChanges.length > 0) {
      lines.push(`${tpl.reportedChanges}:`);
      for (const change of companionProjection.reportedChanges) {
        lines.push(`- ${change}`);
      }
    }

    for (const redirectLine of companionProjection.redirectNotes) {
      lines.push(`- ${redirectLine}`);
    }
    for (const blockedLine of companionProjection.blockedStopNotes) {
      lines.push(`- ${blockedLine}`);
    }
  }

  const unknownItems: string[] = [...(companionProjection?.unknownDetails ?? [])];
  if (responsiveness === 'unknown') {
    unknownItems.push(`${tpl.responsive}: ${t.handoff.statusOptions.responsive.unknown}`);
  }
  if (normalBreathing === 'unknown') {
    unknownItems.push(`${tpl.breathing}: ${t.handoff.statusOptions.breathing.unknown}`);
  }
  if (!resolvedTime) {
    unknownItems.push(`${tpl.time}: ${t.common.notSelected}`);
  }

  const deduplicatedUnknowns = Array.from(new Set(unknownItems));
  if (deduplicatedUnknowns.length > 0) {
    lines.push(`${tpl.unknownOrUnanswered}:`);
    for (const unknown of deduplicatedUnknowns) {
      lines.push(`- ${unknown}`);
    }
  }

  if (
    companionProjection &&
    (companionProjection.formattedStartTime || companionProjection.entries.length > 0)
  ) {
    lines.push(`${tpl.sessionTimeline}:`);
    if (companionProjection.formattedStartTime) {
      lines.push(`- ${tpl.sessionStartedAt.replace('{time}', companionProjection.formattedStartTime)}`);
    }
    for (const entry of companionProjection.entries) {
      const timeTag = entry.formattedTime ? `[${entry.formattedTime}] ` : '';
      lines.push(`- ${timeTag}${entry.nodeTitle}: ${entry.optionLabel}`);
    }
  }

  if (profile.includeMedicalNotesInHandoff && profile.medicalNotes.trim()) {
    lines.push(`${tpl.medicalNotes}: ${profile.medicalNotes.trim()}`);
  }

  if (draft.notes.trim()) {
    lines.push(`${tpl.notes}: ${draft.notes.trim()}`);
  }

  lines.push(tpl.footerNotice);
  return lines.join('\n');
}
