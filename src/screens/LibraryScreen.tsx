import { useState } from 'react';
import { IconChevronEnd, TopicIcon } from '../components/Icons.tsx';
import { ScreenHeader } from '../components/ScreenHeader.tsx';
import { TOPICS } from '../data/topics.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { ScreenId, TopicCategory, TopicId } from '../types/app.ts';

interface LibraryScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenTopic: (topicId: TopicId) => void;
}

type CategoryFilter = 'all' | TopicCategory;

const FILTER_OPTIONS: readonly CategoryFilter[] = [
  'all',
  'critical',
  'trauma',
  'breathing',
  'general',
];

export function LibraryScreen({ onBack, onNavigate, onOpenTopic }: LibraryScreenProps) {
  const { t } = useI18n();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const filteredTopics = TOPICS.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const meta = t.topics[item.id];
    return (
      meta.title.toLowerCase().includes(normalizedQuery) ||
      meta.shortDesc.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <div className="section-block">
      <ScreenHeader
        title={t.library.title}
        subtitle={t.library.subtitle}
        onBack={onBack}
        onNavigate={onNavigate}
      />

      <div className="notice-box" role="note">
        <p className="body-copy" style={{ color: 'var(--color-ink)' }}>
          {t.library.guidanceNotice}
        </p>
      </div>

      <div className="surface-card section-block">
        <div className="field-group">
          <label htmlFor="library-search" className="field-label">
            {t.library.searchLabel}
          </label>
          <input
            id="library-search"
            type="search"
            className="text-input"
            value={query}
            placeholder={t.library.searchPlaceholder}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="filter-tabs" role="group" aria-label={t.library.title}>
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className="segment-btn"
              aria-pressed={category === option}
              onClick={() => setCategory(option)}
            >
              {t.library.categories[option]}
            </button>
          ))}
        </div>
      </div>

      {filteredTopics.length === 0 ? (
        <div className="surface-card section-block">
          <p className="body-copy">{t.library.emptyResult}</p>
          <div>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
            >
              {t.common.clear}
            </button>
          </div>
        </div>
      ) : (
        <div className="library-grid">
          {filteredTopics.map((topic) => {
            const meta = t.topics[topic.id];
            return (
              <button
                key={topic.id}
                type="button"
                className="topic-card"
                onClick={() => onOpenTopic(topic.id)}
              >
                <div className="topic-card-top">
                  <TopicIcon topicId={topic.id} size={22} />
                  <IconChevronEnd size={18} className="pathway-chevron" />
                </div>
                <div>
                  <div className="topic-card-title">{meta.title}</div>
                  <p className="topic-card-desc" style={{ marginBlockStart: '0.35rem' }}>
                    {meta.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
