import { HugeiconsIcon } from '@hugeicons/react-native';
import { CheckmarkBadge02Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, Avatar } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { colors } from '@/theme';
import type { OrderSummary } from '../orders.types';
import { OfferActions } from './OfferActions';
import { OrderCountdown } from './OrderCountdown';
import { OrderStatusPill } from './OrderStatusPill';

const AVATAR = 56;

/**
 * One order in the list, as the owner's screen has it: the other side's photo,
 * then `#CODE | @them` with the state at the end, and under it what the order
 * is about, the clock and the money.
 *
 * An order that is only offered carries Accept and Decline under it, and does
 * not open: until it is theirs the backend does not let them read it.
 */
export function OrderRow({ order }: { order: OrderSummary }) {
  const open = order.offer
    ? undefined
    : () => router.push({ pathname: '/order/[id]', params: { id: order.id } });

  return (
    <View className="bg-white">
      <Pressable onPress={open} className="flex-row items-center gap-3 px-3 py-3">
        <Avatar
          name={order.counterpartName || '?'}
          photoUrl={order.counterpartPhotoUrl}
          seed={order.id}
          size={AVATAR}
        />

        <View className="min-w-0 flex-1 gap-1.5">
          <View className="flex-row items-center gap-2">
            <AppText variant="bodyStrong" numberOfLines={1}>
              {`#${order.code}`}
            </AppText>
            {order.counterpartUsername ? (
              <AppText variant="body" numberOfLines={1} className="min-w-0 flex-1 text-muted">
                {`| @${order.counterpartUsername}`}
              </AppText>
            ) : (
              <View className="flex-1" />
            )}
            <OrderStatusPill mark={order.mark} />
          </View>

          <View className="flex-row items-center gap-2">
            <HugeiconsIcon
              icon={CheckmarkBadge02Icon}
              size={16}
              color={colors.brandBlue}
              strokeWidth={2}
            />
            <AppText variant="caption" numberOfLines={1} className="min-w-0 flex-1">
              {order.title}
            </AppText>

            {order.deadlineAt ? <OrderCountdown deadlineAt={order.deadlineAt} /> : null}

            <AppText variant="bodyStrong">{formatAmount(order.amount)}</AppText>
          </View>
        </View>
      </Pressable>

      {order.offer ? <OfferActions orderId={order.id} offer={order.offer} /> : null}
    </View>
  );
}
