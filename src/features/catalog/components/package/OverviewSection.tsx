import { HugeiconsIcon } from '@hugeicons/react-native';
import { Cancel01Icon, CheckmarkCircle02Icon, ToggleOnIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  serviceName: string;
  included: string[];
  excluded: string[];
};

/** What the work covers, and what it does not. */
export function OverviewSection({ serviceName, included, excluded }: Props) {
  const t = useT();
  if (included.length === 0 && excluded.length === 0) return null;

  return (
    <SectionCard title={`${t('Overview of')} ${serviceName}`} icon={ToggleOnIcon}>
      <PointList title="What's included?" points={included} included />
      <PointList title="What's excluded?" points={excluded} included={false} />
    </SectionCard>
  );
}

function PointList({
  title,
  points,
  included,
}: {
  title: string;
  points: string[];
  included: boolean;
}) {
  const t = useT();
  if (points.length === 0) return null;

  return (
    <View className="gap-2.5">
      <AppText variant="bodyStrong">{t(title)}</AppText>
      {points.map((point) => (
        <View key={point} className="flex-row items-start gap-2.5">
          <HugeiconsIcon
            icon={included ? CheckmarkCircle02Icon : Cancel01Icon}
            size={16}
            color={colors.muted}
            strokeWidth={2}
          />
          <AppText variant="body" className="flex-1 text-muted">
            {point}
          </AppText>
        </View>
      ))}
    </View>
  );
}
