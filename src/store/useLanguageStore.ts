import { create } from 'zustand';
import { prefKeys } from '@/constants/storage-keys';
import { prefStorage } from '@/lib/storage';
import type { Language } from '@/lib/i18n';

type LanguageState = {
  language: Language;
  ready: boolean;
  load: () => Promise<void>;
  setLanguage: (language: Language) => void;
};

/** English is the default; the choice is one tap, no dropdown. */
export const useLanguageStore = create<LanguageState>((set) => ({
  language: 'en',
  ready: false,

  load: async () => {
    const saved = await prefStorage.get(prefKeys.language);
    set({ language: saved === 'bn' ? 'bn' : 'en', ready: true });
  },

  setLanguage: (language) => {
    set({ language });
    void prefStorage.set(prefKeys.language, language);
  },
}));
