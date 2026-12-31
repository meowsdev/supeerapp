import { ChartLineData01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, Avatar, SectionCard, Skeleton, StarRow, StatTile } from '@/components/ui';
import { formatAmount, formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { MyActivity } from '../profile.types';

type Props = {
  activity?: MyActivity;
  loading?: boolean;
  /** A client spends; a partner or specialist earns. Same number, other word. */
  earns?: boolean;
};

/**
 * What this person has done here, exactly as the web's profile panel shows it:
 * the three figures, then the reviews the other side left them.
 *
 * A review reads as the person who wrote it (owner's screen, 2026-12-31): their circle and name, the day
 * under it, the stars on the right, and what they wrote below. The backend sends no photo with a review,
 * so the circle is their initial — the same letter the rest of the app draws for someone without one.
 */
export function ActivityCard({ activity, loading = false, earns = false }: Props) {
  const t = useT();

  return (
    <SectionCard title="Activity" icon={ChartLineData01Icon}>
      {loading && !activity ? (
        <View className="flex-row gap-2">
          <Skeleton className="h-16 flex-1 rounded-xl" />
          <Skeleton className="h-16 flex-1 rounded-xl" />
          <Skeleton className="h-16 flex-1 rounded-xl" />
        </View>
      ) : (
        <View className="flex-row gap-2">
          <StatTile align="center" label="Completed orders" value={String(activity?.completedOrders ?? 0)} />
          <StatTile
            align="center"
            label="Rating"
            value={`${(activity?.rating ?? 0).toFixed(1)} (${activity?.count ?? 0})`}
          />
          <StatTile
            align="center"
            label={earns ? 'Total earned' : 'Total spent'}
            value={formatAmount(activity?.totalAmount ?? 0)}
          />
        </View>
      )}

      {activity?.reviews.length ? (
        <>
          <AppText variant="label">{t('Reviews')}</AppText>

          {activity.reviews.map((review) => {
            const who = review.fromName?.trim() || t('A client');
            return (
              <View key={review.reviewId ?? review.orderId} className="gap-2 rounded-xl bg-field p-3">
                <View className="flex-row items-center gap-2.5">
                  <Avatar name={who} seed={review.orderId} size={36} />
                  <View className="min-w-0 flex-1">
                    <AppText variant="bodyStrong" numberOfLines={1}>
                      {who}
                    </AppText>
                    <AppText variant="caption" className="text-muted">
                      {formatDate(review.createdAt)}
                    </AppText>
                  </View>
                  <StarRow rating={review.rating} size={16} />
                </View>
                {review.comment ? <AppText variant="body">{review.comment}</AppText> : null}
              </View>
            );
          })}
        </>
      ) : null}
    </SectionCard>
  );
}
