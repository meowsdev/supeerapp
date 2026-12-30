import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowLeft02Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, Avatar } from '@/components/ui';
import type { OrderSummary } from '@/features/orders/orders.types';
import { colors } from '@/theme';

/**
 * The top of an order's chat: back, the other side's photo, `#CODE | @them`
 * and the order's state — the same pill the list row wears.
 */
export function OrderChatHeader({
  order,
  onOpenDetails,
  onOpenPerson,
  status,
}: {
  order: OrderSummary;
  /** The order number opens the details sheet, as it opens the web's panel. */
  onOpenDetails?: () => void;
  /** Their photo opens who they are (owner's rule: a photo opens the profile). */
  onOpenPerson?: () => void;
  /** The status box: the state, and the menu when this person may move it. */
  status?: React.ReactNode;
}) {
  return (
    <View className="h-16 flex-row items-center gap-2.5 bg-white px-3">
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/orders'))}
        hitSlop={12}
        className="size-10 items-center justify-center"
      >
        <HugeiconsIcon icon={ArrowLeft02Icon} size={24} color={colors.ink} strokeWidth={2} />
      </Pressable>

      <Pressable onPress={onOpenPerson} disabled={!onOpenPerson} hitSlop={6}>
        <Avatar
          name={order.counterpartName || '?'}
          photoUrl={order.counterpartPhotoUrl}
          seed={order.id}
          size={40}
        />
      </Pressable>

      <Pressable
        onPress={onOpenDetails}
        disabled={!onOpenDetails}
        hitSlop={8}
        className="min-w-0 flex-1 flex-row items-center gap-1.5"
      >
        <AppText variant="bodyStrong">{`#${order.code}`}</AppText>
        {order.counterpartUsername ? (
          <AppText variant="body" numberOfLines={1} className="min-w-0 flex-1 text-muted">
            {`| @${order.counterpartUsername}`}
          </AppText>
        ) : null}
      </Pressable>

      {status}
    </View>
  );
}
