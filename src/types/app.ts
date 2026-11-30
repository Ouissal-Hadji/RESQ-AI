export type Locale = 'en' | 'fr' | 'ar';

export type ScreenId =
  | 'home'
  | 'emergency-type'
  | 'my-symptoms'
  | 'help-someone'
  | 'guided-instructions'
  | 'library'
  | 'handoff'
  | 'settings';

export type TopicCategory = 'critical' | 'trauma' | 'breathing' | 'general';

export type TopicId =
  | 'unresponsive'
  | 'severe-bleeding'
  | 'choking'
  | 'burns'
  | 'breathing-difficulty'
  | 'chest-pain'
  | 'allergic-reaction'
  | 'fainting';

export type ResponsivenessStatus = 'unknown' | 'responsive' | 'unresponsive';
export type BreathingStatus = 'unknown' | 'normal' | 'abnormal';
export type IncidentSubject = 'unknown' | 'self' | 'someone';

export type LocationPermissionStatus =
  | 'not-requested'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'timeout'
  | 'unavailable'
  | 'unsupported';

export interface LocationState {
  status: LocationPermissionStatus;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  manualLocation: string;
  shareInHandoff: boolean;
}

export interface IncidentDraft {
  subject: IncidentSubject;
  topicId: TopicId | null;
  whatHappened: string;
  observedSigns: string[];
  responsiveness: ResponsivenessStatus;
  normalBreathing: BreathingStatus;
  incidentTime: string;
  notes: string;
  customSummary: string | null;
}

export interface UserProfile {
  displayName: string;
  localEmergencyNumber: string;
  medicalNotes: string;
  includeMedicalNotesInHandoff: boolean;
}

export interface SessionAiAssist {
  summary: string;
  facts: readonly string[];
}

export interface TopicSourceReference {
  organization: string;
  documentTitle: string;
  url: string;
  accessDate: string;
}

export interface LocalizedTopicMeta {
  title: string;
  shortDesc: string;
  immediateSafety: string;
  actionSteps: readonly string[];
  dangerSigns: readonly string[];
  doNotDo: readonly string[];
  stopAndHandover: string;
  observationPrompts: readonly string[];
}
