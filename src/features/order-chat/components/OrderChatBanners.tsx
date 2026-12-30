import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { CheckmarkCircle02Icon, PauseCircleIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/** One line under the header: a mark, a lead and the rest of the sentence. */
function Banner({
  icon,
  tone,
  lead,
  rest,
}: {
  icon: IconSvgElement;
  tone: 'warning' | 'done';
  lead: string;
  rest?: string;
}) {
  const t = useT();

  return (
    <View
      className={`flex-row items-center gap-2 px-4 py-2.5 ${
        tone === 'warning' ? 'bg-warning-soft' : 'bg-secondary/60'
      }`}
    >
      <HugeiconsIcon
        icon={icon}
        size={18}
        color={tone === 'warning' ? colors.warning : colors.primary}
        strokeWidth={1.8}
      />
      <AppText variant="caption" className={`shrink ${tone === 'warning' ? 'text-warning' : ''}`}>
        <AppText variant="label" className={tone === 'warning' ? 'text-warning' : ''}>
          {t(lead)}
        </AppText>
        {rest ? ` · ${t(rest)}` : ''}
      </AppText>
    </View>
  );
}

/**
 * What the order is in the middle of, said once under the header: it is
 * paused, or the work is done and the office is checking the amounts.
 * Telling only — holding and resuming are in the status box, as always.
 */
export function OrderChatBanners({ order }: { order: ApiOrder }) {
  const onHold = Boolean(order.isOnHold) || order.orderStatus === 'DISPUTED';
  const beingChecked = order.statusRequests?.some((request) => request.toStatus === 'COMPLETED');

  return (
    <>
      {onHold ? <Banner icon={PauseCircleIcon} tone="warning" lead="On hold" /> : null}
      {beingChecked ? (
        <Banner
          icon={CheckmarkCircle02Icon}
          tone="done"
          lead="Work done, being checked"
          rest="the order completes once the amounts are checked."
        />
      ) : null}
    </>
  );
}
