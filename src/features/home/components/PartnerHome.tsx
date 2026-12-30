import { View } from 'react-native';
import { Header, Screen } from '@/components/layout';
import { AppText, Card } from '@/components/ui';
import { useT } from '@/lib/i18n';

/** What a Partner or Specialist sees first: today's work and what it earned. */
export function PartnerHome() {
  const t = useT();

  return (
    <Screen padded={false} edges={['top']}>
      <Header title="Today" />

      <View className="gap-4 p-4">
        <Card>
          <View className="gap-1">
            <AppText variant="label">{t("Today's work")}</AppText>
            <AppText variant="title">0</AppText>
          </View>
        </Card>
      </View>
    </Screen>
  );
}
