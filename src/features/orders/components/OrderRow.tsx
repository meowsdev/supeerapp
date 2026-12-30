import { HugeiconsIcon } from '@hugeicons/react-native';
import { CheckmarkBadge02Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, Avatar } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { colors } from '@/theme';
import type { OrderSummary } from '../orders.types';
import { OrderCountdown } from './OrderCountdown';
import { OrderStatusPill } from './OrderStatusPill';

const AVATAR = 56;

/**
 * One order in the list, as the owner's screen has it: the other side's photo,
 * then `#CODE | @them` with the state at the end, and under it what the order
 * is about, the clock and the money.
 */
export function OrderRow({ order }: { order: OrderSummary }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/order/[id]', params: { id: order.id } })}
      className="flex-row items-center gap-3 bg-white px-3 py-3"
    >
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
  );
}
