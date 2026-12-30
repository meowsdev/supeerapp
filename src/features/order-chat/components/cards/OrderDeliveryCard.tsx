import { HugeiconsIcon } from '@hugeicons/react-native';
import { Link01Icon, LockIcon } from '@hugeicons/core-free-icons';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { formatAmount, formatShortDateTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useOrderDelivery } from '../../hooks/useOrderDelivery';
import type { OrderDeliveryItem } from '../../delivery.service';
import { freeRevisionsLeft } from '../../revision';
import { ChatCard } from './ChatCard';

/** One handover: what was done, and the link — open, or shut until it is paid for. */
function DeliveryItem({ item }: { item: OrderDeliveryItem }) {
  const t = useT();

  return (
    <View className="gap-2 rounded-xl p-3 hairline border-line">
      {item.note ? <AppText variant="body">{item.note}</AppText> : null}

      {item.link ? (
        <Pressable
          onPress={() => void WebBrowser.openBrowserAsync(item.link!)}
          className="flex-row items-center gap-2"
        >
          <HugeiconsIcon icon={Link01Icon} size={18} color={colors.primary} strokeWidth={1.9} />
          <AppText variant="label" className="text-primary">
            {t('Open the link')}
          </AppText>
        </Pressable>
      ) : (
        <View className="flex-row items-center gap-2">
          <HugeiconsIcon icon={LockIcon} size={18} color={colors.muted} strokeWidth={1.9} />
          <AppText variant="caption" className="shrink text-muted">
            {t('The link was sent — it opens once the payment is complete')}
          </AppText>
        </View>
      )}

      <AppText variant="caption" className="text-muted">
        {formatShortDateTime(item.createdAt)}
      </AppText>
    </View>
  );
}

/**
 * A digital order's finished work (owner, 2026-12-12): the worker sends a
 * drive or document link, and the client sees at once that it arrived but
 * can open it only after the payment is complete. Nothing is shown on a
 * Home & Field order.
 */
export function OrderDeliveryCard({ order }: { order: ApiOrder }) {
  const t = useT();
  const { isDigital, delivery, accept } = useOrderDelivery(order);

  if (!isDigital || !delivery || delivery.items.length === 0) return null;

  const left = freeRevisionsLeft(order);

  return (
    <ChatCard title="Work delivery" live={Boolean(delivery.canAccept)}>
      {left !== null ? (
        <AppText variant="caption" className="text-muted">
          {`${t('Free revisions left')}: ${left} / ${order.revisionsAllowed ?? left}`}
        </AppText>
      ) : null}

      {delivery.items.map((item) => (
        <DeliveryItem key={item.id} item={item} />
      ))}

      {delivery.isLocked ? (
        <AppText variant="caption" className="text-warning">
          {`${t('Pay the remaining')} ${formatAmount(delivery.dueAmount)} ${t('and the link opens and the order completes.')}`}
        </AppText>
      ) : null}

      {delivery.canAccept ? (
        <View className="gap-1.5 pt-1">
          <Button
            label={t('I have the work')}
            size="xs"
            loading={accept.isPending}
            disabled={accept.isPending}
            onPress={() => accept.mutate()}
          />
          {delivery.autoAcceptAt ? (
            <AppText variant="caption" className="text-muted">
              {`${t('No answer by')} ${formatShortDateTime(delivery.autoAcceptAt)} ${t('counts as accepted.')}`}
            </AppText>
          ) : null}
        </View>
      ) : delivery.isAwaitingAcceptance ? (
        <AppText variant="caption" className="text-muted">
          {t('Waiting for the client to accept the work.')}
        </AppText>
      ) : null}
    </ChatCard>
  );
}
