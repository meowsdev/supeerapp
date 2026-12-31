import { TranslateIcon } from '@hugeicons/core-free-icons';
import { SectionCard, SegmentedTabs } from '@/components/ui';
import { useLanguageStore } from '@/store/useLanguageStore';

const LANGUAGES = [
  { id: 'en' as const, label: 'English' },
  { id: 'bn' as const, label: 'বাংলা' },
] as const;

/**
 * One tap, no dropdown. English is the default.
 *
 * Its own panel with the two halves in a track (owner's screen, 2026-12-31): a language is not a filter,
 * and two chips in a row read as one of many things that could be picked. `SegmentedTabs` is the app's
 * one "which of these two" control, so this is it rather than a look of its own.
 */
export function LanguageToggle() {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  return (
    <SectionCard title="Language" icon={TranslateIcon} tone="warm">
      <SegmentedTabs items={LANGUAGES} active={language} onSelect={setLanguage} />
    </SectionCard>
  );
}
