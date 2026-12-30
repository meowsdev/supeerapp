import { HugeiconsIcon } from '@hugeicons/react-native';
import { ChartLineData01Icon, StarIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard, Skeleton } from '@/components/ui';
import { formatAmount, formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { MyActivity } from '../profile.types';

/** One figure of the three. Same box, so the row reads as one line of numbers. */
function Stat({ label, value }: { label: string; value: string }) {
  const t = useT();

  return (
    <View className="flex-1 items-center gap-0.5 rounded-xl bg-surface p-3">
      <AppText variant="bodyStrong" numberOfLines={1}>
        {value}
      </AppText>
      <AppText variant="caption" numberOfLines={2} className="text-center">
        {t(label)}
      </AppText>
    </View>
  );
}

type Props = {
  activity?: MyActivity;
  loading?: boolean;
  /** A client spends; a partner or specialist earns. Same number, other word. */
  earns?: boolean;
};

/**
 * What this person has done here, exactly as the web's profile panel shows it:
 * the three figures, then the reviews the other side left them.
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
          <Stat label="Completed orders" value={String(activity?.completedOrders ?? 0)} />
          <Stat
            label="Rating"
            value={`${(activity?.rating ?? 0).toFixed(1)} (${activity?.count ?? 0})`}
          />
          <Stat
            label={earns ? 'Total earned' : 'Total spent'}
            value={formatAmount(activity?.totalAmount ?? 0)}
          />
        </View>
      )}

      {activity?.reviews.length ? (
        <>
          <AppText variant="label">{t('Reviews')}</AppText>

          {activity.reviews.map((review) => (
            <View key={review.reviewId ?? review.orderId} className="gap-1 rounded-xl bg-surface p-3">
              <AppText variant="bodyStrong">{review.fromName ?? t('A client')}</AppText>
              <View className="flex-row items-center gap-1.5">
                <HugeiconsIcon icon={StarIcon} size={13} color={colors.star} fill={colors.star} />
                <AppText variant="caption">
                  {`${review.rating.toFixed(1)} · ${review.referenceCode} · ${formatDate(review.createdAt)}`}
                </AppText>
              </View>
              {review.comment ? <AppText variant="body">{review.comment}</AppText> : null}
            </View>
          ))}
        </>
      ) : null}
    </SectionCard>
  );
}
