import type { TopicCategory, TopicId, TopicSourceReference } from '../types/app.ts';

export interface TopicDefinition {
  id: TopicId;
  category: TopicCategory;
  urgentByDefault: boolean;
  sources: readonly TopicSourceReference[];
}

const SOURCE_ACCESS_DATE = '2026-11-27';

export const TOPICS: readonly TopicDefinition[] = [
  {
    id: 'unresponsive',
    category: 'critical',
    urgentByDefault: true,
    sources: [
      {
        organization: 'American Heart Association (AHA)',
        documentTitle: 'What is CPR? | CPR and ECC Guidelines',
        url: 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/what-is-cpr',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'IFRC Global First Aid Reference Centre',
        documentTitle: 'Unresponsive and breathing normally',
        url: 'https://www.globalfirstaidcentre.org/guideline/unresponsive-and-breathing-normally/',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
  {
    id: 'severe-bleeding',
    category: 'trauma',
    urgentByDefault: true,
    sources: [
      {
        organization: 'IFRC Global First Aid Reference Centre',
        documentTitle: 'Severe bleeding',
        url: 'https://www.globalfirstaidcentre.org/guideline/severe-bleeding/',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'American Heart Association (AHA)',
        documentTitle: '2024 AHA and American Red Cross Guidelines for First Aid Highlights',
        url: 'https://cpr.heart.org/en/resuscitation-science/guideline-highlights-and-focused-updates/2024-first-aid-guidelines',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
  {
    id: 'choking',
    category: 'critical',
    urgentByDefault: true,
    sources: [
      {
        organization: 'NHS',
        documentTitle: 'Choking',
        url: 'https://www.nhs.uk/conditions/choking/',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'NHS',
        documentTitle: 'How to help a choking baby',
        url: 'https://www.nhs.uk/baby/first-aid-and-safety/first-aid/how-to-help-a-choking-baby',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
  {
    id: 'burns',
    category: 'trauma',
    urgentByDefault: false,
    sources: [
      {
        organization: 'NHS',
        documentTitle: 'Burns and scalds - Treatment',
        url: 'https://www.nhs.uk/conditions/burns-and-scalds/treatment/',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'IFRC Global First Aid Reference Centre',
        documentTitle: 'Burns',
        url: 'https://www.globalfirstaidcentre.org/guideline/burns/',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
  {
    id: 'breathing-difficulty',
    category: 'breathing',
    urgentByDefault: true,
    sources: [
      {
        organization: 'NHS',
        documentTitle: 'Shortness of breath',
        url: 'https://www.nhs.uk/conditions/shortness-of-breath/',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'IFRC Global First Aid Reference Centre',
        documentTitle: 'Asthma attack',
        url: 'https://www.globalfirstaidcentre.org/guideline/asthma-attack/',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
  {
    id: 'chest-pain',
    category: 'breathing',
    urgentByDefault: true,
    sources: [
      {
        organization: 'NHS',
        documentTitle: 'Heart attack',
        url: 'https://www.nhs.uk/conditions/heart-attack/',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'IFRC Global First Aid Reference Centre',
        documentTitle: 'Chest pain',
        url: 'https://www.globalfirstaidcentre.org/guideline/chest-pain/',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
  {
    id: 'allergic-reaction',
    category: 'critical',
    urgentByDefault: true,
    sources: [
      {
        organization: 'NHS',
        documentTitle: 'Anaphylaxis',
        url: 'https://www.nhs.uk/conditions/anaphylaxis/',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'IFRC Global First Aid Reference Centre',
        documentTitle: 'Allergic reaction and anaphylaxis',
        url: 'https://www.globalfirstaidcentre.org/guideline/allergic-reaction-and-anaphylaxis/',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
  {
    id: 'fainting',
    category: 'general',
    urgentByDefault: false,
    sources: [
      {
        organization: 'NHS',
        documentTitle: 'Fainting',
        url: 'https://www.nhs.uk/conditions/fainting/',
        accessDate: SOURCE_ACCESS_DATE,
      },
      {
        organization: 'IFRC Global First Aid Reference Centre',
        documentTitle: 'Feeling faint',
        url: 'https://www.globalfirstaidcentre.org/guideline/feeling-faint/',
        accessDate: SOURCE_ACCESS_DATE,
      },
    ],
  },
];

export function getTopicDefinition(topicId: TopicId): TopicDefinition {
  return TOPICS.find((item) => item.id === topicId) ?? TOPICS[0];
}
