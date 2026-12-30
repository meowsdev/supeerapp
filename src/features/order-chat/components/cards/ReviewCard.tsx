import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { View } from 'react-native';
import { AppText, Button, Input, StarRow } from '@/components/ui';
import { queryKeys } from '@/constants/query-keys';
import type { ApiOrder } from '@/features/orders/orders.types';
import { toApiFailure } from '@/lib/api-error';
import { formatShortDateTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { toast } from '@/lib/toast';
import { reviewService } from '../../review.service';
import { ChatCard } from './ChatCard';

/** A review can still be given: the window is open and nothing is published yet. */
const isReviewOpen = (order: ApiOrder) =>
  !order.reviewsPublishedAt &&
  Boolean(order.reviewWindowEndsAt) &&
  Date.now() < new Date(order.reviewWindowEndsAt!).getTime();

/** The one line about the blind window, under the stars. */
function WindowNote({ order, given }: { order: ApiOrder; given: boolean }) {
  const t = useT();
  const ends = order.reviewWindowEndsAt ? formatShortDateTime(order.reviewWindowEndsAt) : null;

  const text = order.reviewsPublishedAt
    ? t('Both reviews are published.')
    : given
      ? ends
        ? `${t('Both are published once the other side reviews, or at')} ${ends}. ${t('Until then neither side sees the other’s.')}`
        : t('Both are published once the other side reviews.')
      : ends
        ? `${t('It can be given until')} ${ends}. ${t('Both reviews are published together.')}`
        : t('Both reviews are published together.');

  return (
    <AppText variant="caption" className="text-muted">
      {text}
    </AppText>
  );
}

/**
 * The client's one review of a finished order — master-web's `ReviewCard`.
 * Blind: the other side sees it only once they have given theirs, or when
 * the window runs out. Given, it reads back as their own, read-only.
 */
export function ReviewCard({ order, canReview }: { order: ApiOrder; canReview: boolean }) {
  const t = useT();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const given = order.partnerReview;

  const send = useMutation({
    mutationFn: () =>
      reviewService.create({
        orderId: order.id,
        clientRating: rating,
        reviewComment: comment.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Thank you for your review!');
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
    onError: (error) => toast.error(toApiFailure(error).message),
  });

  if (given) {
    return (
      <ChatCard title="Your review">
        <StarRow rating={given.clientRating} size={20} />
        {given.reviewComment ? (
          <AppText variant="body">{`“${given.reviewComment}”`}</AppText>
        ) : null}
        <WindowNote order={order} given />
      </ChatCard>
    );
  }

  if (!canReview || !order.completedAt) return null;

  if (!isReviewOpen(order)) {
    return (
      <ChatCard title="Review">
        <AppText variant="caption" className="text-muted">
          {t('The time to review this order has passed.')}
        </AppText>
      </ChatCard>
    );
  }

  return (
    <ChatCard title="Tell us what you think" live>
      <AppText variant="caption" className="text-muted">
        {t(
          order.counterpartReviewed
            ? 'They rated you. Both reviews appear once you give yours.'
            : 'How was the work?'
        )}
      </AppText>

      <StarRow rating={rating} size={26} onChange={setRating} />

      <Input
        tone="form"
        multiline
        maxLength={500}
        value={comment}
        onChangeText={setComment}
        placeholder={t('Write a line about it (not required)')}
      />

      <WindowNote order={order} given={false} />

      <View className="pt-1">
        <Button
          label={t('Send the review')}
          size="xs"
          loading={send.isPending}
          disabled={rating === 0 || send.isPending}
          onPress={() => send.mutate()}
        />
      </View>
    </ChatCard>
  );
}
