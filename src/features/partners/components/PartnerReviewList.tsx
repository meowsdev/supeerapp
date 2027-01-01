import { View } from 'react-native';
import { AppText, Avatar, SectionCard, StarRow } from '@/components/ui';
import { StarIcon } from '@hugeicons/core-free-icons';
import { formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { PartnerPageReview } from '../partner-page.types';

/**
 * What clients said about this partner — each one with a face, a name, the stars, the work it was given
 * on and the day (owner, 2027-01-01). A review with none of that reads like something we wrote ourselves.
 *
 * The name is the client's first name alone, as the backend sends it: enough to see a real person wrote
 * this, never their full name.
 */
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
        <View key={review.id} className="gap-2 rounded-xl bg-surface p-3">
          <View className="flex-row items-center gap-2.5">
            <Avatar name={review.reviewerName} photoUrl={review.reviewerPicture} seed={review.id} size={40} />
            <View className="min-w-0 flex-1">
              <AppText variant="bodyStrong" numberOfLines={1}>
                {review.reviewerName}
              </AppText>
              <AppText variant="caption" numberOfLines={1} className="text-muted">
                {[review.serviceName, review.at ? formatDate(review.at) : null].filter(Boolean).join('  \u00b7  ')}
              </AppText>
            </View>
            <StarRow rating={review.rating} />
          </View>
          {review.comment ? <AppText variant="body">{review.comment}</AppText> : null}
        </View>
      ))}
    </SectionCard>
  );
}
