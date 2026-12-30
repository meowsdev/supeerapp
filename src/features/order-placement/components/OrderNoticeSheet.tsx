import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, Button, SheetShell, SoftTint } from '@/components/ui';
import type { ServiceKind } from '@/features/catalog/catalog.types';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { OrderConfirmNotice } from '../placement.types';

type Props = {
  open: boolean;
  notice?: OrderConfirmNotice;
  /** Which points to read out: a digital order has its own set. */
  kind?: ServiceKind;
  onAgree: () => void;
  onClose: () => void;
};

/**
 * What every client reads once the order is placed: the price, the time and
 * the amount of work may change after the partner has seen it. The words and
 * the points are an admin's, from the web's Settings. Agreeing is the way on;
 * either way the order stands.
 *
 * A digital order is delivered online, so it reads the admin's digital points
 * instead; an admin who has not written any leaves it on the usual ones.
 */
export function OrderNoticeSheet({ open, notice, kind = 'HOME', onAgree, onClose }: Props) {
  const t = useT();
  const digital = notice?.digitalPoints ?? [];
  const points = (kind === 'DIGITAL' && digital.length > 0 ? digital : notice?.points) ?? [];

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={notice?.agreeLabel || t('I understand and agree')}
          variant="outline"
          onPress={onAgree}
        />
      }
    >
      <View className="gap-3 pb-2">
        <View className="flex-row items-center gap-2.5">
          <View className="size-9 items-center justify-center overflow-hidden rounded-xl bg-white">
            <SoftTint className="rounded-xl" />
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              size={18}
              color={colors.ink}
              strokeWidth={2}
            />
          </View>
          <AppText variant="heading" className="flex-1">
            {notice?.noticeLead || t('Your order is confirmed. About the price:')}
          </AppText>
        </View>

        {points.map((point, index) => (
          <View key={point} className="flex-row items-start gap-3 rounded-xl bg-surface p-3">
            <View className="size-6 items-center justify-center rounded-full bg-white">
              <AppText variant="caption" className="text-ink">
                {String(index + 1)}
              </AppText>
            </View>
            <AppText variant="body" className="flex-1 text-muted">
              {point}
            </AppText>
          </View>
        ))}
      </View>
    </SheetShell>
  );
}
