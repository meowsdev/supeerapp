import { useCallback } from 'react';
import { useLanguageStore } from '@/store/useLanguageStore';
import bn from './messages/bn.json';

export const LANGUAGES = ['en', 'bn'] as const;
export type Language = (typeof LANGUAGES)[number];

const dictionaries: Record<Language, Record<string, string>> = {
  en: {},
  bn: bn as Record<string, string>,
};

/**
 * The English sentence is the key, exactly as on the web: `t('Log out')`.
 * A missing line falls back to English, so a half-translated screen still reads.
 */
export function useT(): (text: string) => string {
  const language = useLanguageStore((state) => state.language);

  return useCallback(
    (text: string) => dictionaries[language][text] ?? text,
    [language]
  );
}
