import { View } from 'react-native';
import { AppText, SectionCard, StarRow } from '@/components/ui';
import { StarIcon } from '@hugeicons/core-free-icons';
import { formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { PartnerPageReview } from '../partner-page.types';

/** What people said about this partner. The reviewer is never named: a public page says what, not who. */
export function PartnerReviewList({
  reviews,
  total,
}: {
  reviews: PartnerPageReview[];
  total: number;
}) {
  const t = useT();
  if (reviews.length === 0) return null;

  return (
    <SectionCard title="Reviews" icon={StarIcon}>
      <AppText variant="caption" className="text-muted">
        {`${total} ${t('in all')}`}
      </AppText>
      {reviews.map((review) => (
        <View key={review.id} className="gap-1 rounded-xl bg-surface p-3">
          <View className="flex-row items-center justify-between gap-2">
            <StarRow rating={review.rating} />
            {review.at ? (
              <AppText variant="caption" className="text-muted">
                {formatDate(review.at)}
              </AppText>
            ) : null}
          </View>
          {review.comment ? <AppText variant="body">{review.comment}</AppText> : null}
        </View>
      ))}
    </SectionCard>
  );
}
