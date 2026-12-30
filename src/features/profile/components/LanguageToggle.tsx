import { View } from 'react-native';
import { AppText, Chip } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useLanguageStore } from '@/store/useLanguageStore';

/** One tap, no dropdown. English is the default. */
export function LanguageToggle() {
  const t = useT();
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  return (
    <View className="gap-2">
      <AppText variant="label">{t('Language')}</AppText>
      <View className="flex-row gap-2">
        <Chip label="English" selected={language === 'en'} onPress={() => setLanguage('en')} />
        <Chip label="বাংলা" selected={language === 'bn'} onPress={() => setLanguage('bn')} />
      </View>
    </View>
  );
}
