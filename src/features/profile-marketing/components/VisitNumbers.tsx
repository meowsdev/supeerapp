import { View } from 'react-native';
import { AppText, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { ProfileVisitStats } from '../marketing.types';

/**
 * What the link did, in the four numbers that answer four different questions (owner, 2026-12-31).
 *
 * One block cut by hairlines, not four framed cards: these are data, and data never wears the gradient.
 */
export function VisitNumbers({ stats, loading }: { stats?: ProfileVisitStats; loading: boolean }) {
  const t = useT();

  if (loading) return <Skeleton className="h-20 rounded-xl" />;
  if (!stats) return null;

  const cells: { label: string; value: number }[] = [
    { label: 'Clicked', value: stats.clicks },
    { label: 'Opened it', value: stats.arrivals },
    { label: 'Read it', value: stats.views },
    { label: 'People', value: stats.visitors },
  ];

  return (
    <View className="gap-2">
      {/* The window is MARKETING_WINDOW_DAYS; the sentence is the key, so the two are changed together. */}
      <AppText variant="caption">{t('Last 30 days')}</AppText>

      <View className="flex-row overflow-hidden rounded-xl hairline border-line">
        {cells.map((cell, index) => (
          <View
            key={cell.label}
            className={`flex-1 items-center gap-0.5 py-3 ${index > 0 ? 'hairline border-l-0 border-y-0 border-r-0 border-line' : ''}`}
          >
            <AppText variant="bodyStrong">{String(cell.value)}</AppText>
            <AppText variant="caption">{t(cell.label)}</AppText>
          </View>
        ))}
      </View>

      {stats.arrivals === 0 ? (
        <AppText variant="caption">
          {t('Nobody has opened your link yet. Share it and the numbers start here.')}
        </AppText>
      ) : null}
    </View>
  );
}
