import {
  Clock01Icon,
  Location01Icon,
  StarIcon,
  Wallet01Icon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, StarRow } from '@/components/ui';
import { DetailSection } from './DetailSection';
import { formatAmount, formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useAreaLabel } from '@/features/order-placement/hooks/usePlacement';
import type { ApiOrder } from '@/features/orders/orders.types';
import { DetailNote, DetailRow } from './DetailRow';
import { formatDateTime, isSettled, PAYMENT_STATUS_TEXT, serviceName } from './order-details';
import { RevisionHistory } from './RevisionHistory';

/** One side's review of the other: the stars they gave and what they wrote. */
function ReviewBlock({
  who,
  rating,
  comment,
}: {
  who: string;
  rating: number;
  comment?: string | null;
}) {
  const t = useT();
  return (
    <View className="gap-1 rounded-xl bg-surface p-2.5">
      <AppText variant="caption" className="text-muted">
        {t(who)}
      </AppText>
      <StarRow rating={rating} />
      {comment ? <AppText variant="body">{comment}</AppText> : null}
    </View>
  );
}

/**
 * What was ordered, where and when, the money, the timeline and the reviews —
 * the rest of master-web's Order details panel. Everything here is the
 * client's and the worker's own to see; nothing is office-only.
 */
export function OrderFactSections({ order }: { order: ApiOrder }) {
  const t = useT();
  const detail = order.bookingDetail;
  const area = useAreaLabel(detail?.districtId, detail?.upazilaId);
  const settled = isSettled(order);
  const review = order.partnerReview;
  const clientRating = order.clientRating;
  const tip = Number(order.tipAmount ?? 0);
  const advance = Number(order.advancePaid ?? 0);

  return (
    <>
      <DetailSection title="Service" icon={Wrench01Icon}>
        <DetailRow label="Service" value={serviceName(order)} />
        {(detail?.priceBreakdown ?? []).map((line) => (
          <DetailRow
            key={line.label}
            label={line.count > 1 ? `${line.label} × ${line.count}` : line.label}
            value={formatAmount(Number(line.amount))}
          />
        ))}
        <DetailNote text={detail?.description} />
      </DetailSection>

      {detail ? (
        <DetailSection title="Where and when" icon={Location01Icon}>
          <DetailRow
            label="Address"
            value={
              detail.addressDetail
                ? area
                  ? `${area} · ${detail.addressDetail}`
                  : detail.addressDetail
                : area
            }
          />
          {detail.scheduledDate ? (
            <DetailRow label="Date" value={formatDate(detail.scheduledDate)} />
          ) : null}
          {/* A digital order has no visit window: its date is the deadline. */}
          <DetailRow label="Time" value={detail.timeSlot || t('Delivery deadline')} />
        </DetailSection>
      ) : null}

      <DetailSection title="Payment" icon={Wallet01Icon}>
        <DetailRow label="Total" value={formatAmount(Number(order.totalPrice ?? 0))} />
        {advance > 0 ? <DetailRow label="Paid in advance" value={formatAmount(advance)} /> : null}
        <DetailRow label="Due" value={formatAmount(Number(order.dueAmount ?? 0))} />
        <DetailRow
          label="Status"
          value={t(PAYMENT_STATUS_TEXT[order.paymentStatus ?? ''] ?? order.paymentStatus ?? '')}
        />
        {settled ? <DetailRow label="Paid by" value={order.paymentMode} /> : null}
        {settled && tip > 0 ? <DetailRow label="Tip" value={formatAmount(tip)} /> : null}
      </DetailSection>

      <DetailSection title="Timeline" icon={Clock01Icon}>
        <DetailRow label="Placed" value={formatDateTime(order.createdAt)} />
        <DetailRow label="Accepted" value={formatDateTime(order.acceptedAt)} />
        <DetailRow label="Completed" value={formatDateTime(order.completedAt)} />
        <RevisionHistory revisions={order.revisions} />
        {order.orderStatus === 'CANCELLED' ? (
          <DetailRow label="Cancelled" value={formatDateTime(order.updatedAt)} />
        ) : null}
      </DetailSection>

      {review || clientRating ? (
        <DetailSection title="Reviews" icon={StarIcon}>
          {review ? (
            <ReviewBlock
              who="Client → partner"
              rating={review.clientRating}
              comment={review.reviewComment}
            />
          ) : null}
          {clientRating ? (
            <ReviewBlock
              who="Partner → client"
              rating={clientRating.rating}
              comment={clientRating.comment}
            />
          ) : null}
        </DetailSection>
      ) : null}
    </>
  );
}
