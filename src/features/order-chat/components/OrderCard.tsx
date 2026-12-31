import {
  Alert02Icon,
  Calendar03Icon,
  Home01Icon,
  Note01Icon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatAmount, formatTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { canPayNow, hasMoneyDue, type ApiOrder } from '@/features/orders/orders.types';
import { CardLine } from './CardLine';
import { useWaitingTime } from '../hooks/useWaitingTime';

const ICON = '#FFFFFF';

/** `31 December 2026 | 10:00 AM - 12:00 PM`, the web's schedule line. */
function scheduleLine(date?: string | null, slot?: string | null): string {
  if (!date) return '';
  const day = new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return slot ? `${day} | ${slot}` : day;
}

/**
 * The order's own card at the top of its chat: what was ordered, where and
 * when, what is owed, and how long the client waited for a partner. The web's
 * `OrderDetailCard`, in the app's dark card (owner's screen).
 */
export function OrderCard({
  order,
  onPayNow,
  onOpenDetails,
}: {
  order: ApiOrder;
  onPayNow?: () => void;
  /** The order number opens the details sheet, as it opens the web's panel. */
  onOpenDetails?: () => void;
}) {
  const t = useT();
  const detail = order.bookingDetail;
  const isWaiting = order.orderStatus === 'PENDING';
  const isCancelled = order.orderStatus === 'CANCELLED';
  // What is owed, and whether it can be paid now, are the list's own rules.
  const owes = hasMoneyDue(order);
  const payable = canPayNow(order);
  const waited = useWaitingTime(order.createdAt, isWaiting ? null : (order.acceptedAt ?? null));
  const [problem, ...surcharges] = detail?.priceBreakdown ?? [];

  return (
    <View className="rounded-2xl bg-ink p-4">
      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={onOpenDetails}
          disabled={!onOpenDetails}
          hitSlop={8}
          className="min-w-0 flex-1"
        >
          <AppText variant="caption" numberOfLines={1} className="text-white">
            {`#${order.referenceCode}`}
          </AppText>
        </Pressable>
        <View className="rounded-lg bg-white px-2 py-1">
          <AppText variant="label">{formatAmount(Number(order.totalPrice ?? 0))}</AppText>
        </View>
        {/* Owed and payable, and this is the person who pays: the one warm
            button. Otherwise a quiet word, never a dimmed gradient. A worker
            is not the payer, so they read the state and get no button. */}
        {owes && payable && onPayNow ? (
          <Button
            label={t('Pay Now')}
            variant="warm"
            size="xs"
            pill={false}
            fullWidth={false}
            onPress={onPayNow}
          />
        ) : (
          <View className="h-10 justify-center rounded-lg bg-white/15 px-3">
            <AppText variant="label" className="text-white">
              {t(owes ? (onPayNow ? 'Pay later' : 'Unpaid') : 'Paid')}
            </AppText>
          </View>
        )}
      </View>

      <View className="mt-3.5 gap-2.5">
        {order.service?.category?.name ? (
          <CardLine icon={Wrench01Icon} color={ICON}>
            <AppText variant="body" className="text-white">
              {order.service.category.name}
            </AppText>
          </CardLine>
        ) : null}

        {problem ? (
          <CardLine icon={Alert02Icon} color={ICON}>
            <AppText variant="body" className="text-white">
              {`${problem.label}${problem.count > 1 ? ` × ${problem.count}` : ''} (${formatAmount(Number(problem.amount))})`}
            </AppText>
          </CardLine>
        ) : null}

        {detail?.description ? (
          <CardLine icon={Note01Icon} color={ICON}>
            <AppText variant="body" className="text-white">
              {detail.description}
            </AppText>
          </CardLine>
        ) : null}

        {surcharges.map((line) => (
          <CardLine key={line.label} icon={Alert02Icon} color={ICON}>
            <AppText variant="body" className="text-white">
              {`${line.label} (${formatAmount(Number(line.amount))})`}
            </AppText>
          </CardLine>
        ))}

        {detail?.addressDetail ? (
          <CardLine icon={Home01Icon} color={ICON}>
            <AppText variant="body" className="text-white">
              {detail.addressDetail}
            </AppText>
          </CardLine>
        ) : null}

        {detail?.scheduledDate ? (
          <CardLine icon={Calendar03Icon} color={ICON}>
            <AppText variant="body" className="text-white">
              {scheduleLine(detail.scheduledDate, detail.timeSlot)}
            </AppText>
          </CardLine>
        ) : null}
      </View>

      <View className="mt-3.5 flex-row items-center justify-between gap-3">
        <AppText variant="caption" className="text-faint">
          {formatTime(order.createdAt)}
        </AppText>
        {isCancelled ? null : (
          <AppText variant="caption" className="text-white">
            {`${t(isWaiting ? 'Waiting time' : 'Accepted in')}: ${waited}`}
          </AppText>
        )}
      </View>
    </View>
  );
}
