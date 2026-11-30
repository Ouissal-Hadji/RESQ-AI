import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Locale } from '../types/app.ts';
import { ar } from './ar.ts';
import { en } from './en.ts';
import { fr } from './fr.ts';
import type { TranslationDictionary } from './types.ts';
import { I18nContext } from './useI18n.ts';

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  en,
  fr,
  ar,
};

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  const dictionary = DICTIONARIES[locale];
  const dir = dictionary.meta.dir;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  return (
    <I18nContext.Provider value={{ locale, dir, setLocale, t: dictionary }}>
      {children}
    </I18nContext.Provider>
  );
}
