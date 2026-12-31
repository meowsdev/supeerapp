import { StarIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, Avatar, SectionCard, StarRow } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { formatDate } from '@/lib/format';
import type { CatalogReviewPage } from '../../catalog.types';

type Props = {
  serviceName: string;
  reviews: CatalogReviewPage;
};

/** What people said: the average, how the stars fall, and the latest few. */
export function ReviewsSection({ serviceName, reviews }: Props) {
  const t = useT();
  const { summary, items } = reviews;
  if (summary.count === 0) return null;

  // Each bar is its share of all the reviews, as on the web — not of the tallest.
  const share = (count: number) => (summary.count ? (count / summary.count) * 100 : 0);

  return (
    <SectionCard title={`${t('Review of')} ${serviceName}`} icon={StarIcon}>
      <View className="flex-row items-center gap-4 rounded-xl bg-surface p-3">
        <View className="items-center gap-1">
          <AppText variant="title">{(summary.average ?? 0).toFixed(1)}</AppText>
          <StarRow rating={summary.average ?? 0} size={12} />
          <AppText variant="caption">{`${summary.count} ${t(summary.count === 1 ? 'review' : 'reviews')}`}</AppText>
        </View>

        <View className="flex-1 gap-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            // breakdown[0] is one star, so the row for N reads index N - 1.
            const people = summary.breakdown[star - 1] ?? 0;
            return (
              <View key={star} className="flex-row items-center gap-2">
                <AppText variant="caption">{String(star)}</AppText>
                <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  {/* A rating's own colour, the one the stars wear; a bar is never the brand green. */}
                  <View className="h-full rounded-full bg-star" style={{ width: `${share(people)}%` }} />
                </View>
                {/* How many people gave this many stars, at the end of its own bar (owner's screen). */}
                <AppText variant="caption" className="w-6 text-right">
                  {String(people)}
                </AppText>
              </View>
            );
          })}
        </View>
      </View>

      {items.map((review) => (
        <View key={review.id} className="gap-1.5 rounded-xl bg-surface p-3">
          <View className="flex-row items-center gap-2.5">
            <Avatar
              name={review.reviewerName}
              photoUrl={review.reviewerPicture}
              seed={review.id}
              size={36}
            />

            <View className="min-w-0 flex-1 gap-0.5">
              <AppText variant="bodyStrong" numberOfLines={1}>
                {review.reviewerName}
              </AppText>
              {/* The day the work was done, not the day the review was typed. */}
              <AppText variant="caption">{formatDate(review.takenOn ?? review.createdAt)}</AppText>
            </View>

            <StarRow rating={review.rating} size={13} />
          </View>

          {review.comment ? <AppText variant="body">{review.comment}</AppText> : null}
        </View>
      ))}
    </SectionCard>
  );
}
