import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell, Skeleton } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { upcomingDays } from '@/features/order-placement/schedule-days';
import { ScheduleDayStrip } from '@/features/order-placement/components/ScheduleDayStrip';
import { ScheduleSlotGrid } from '@/features/order-placement/components/ScheduleSlotGrid';
import { useT } from '@/lib/i18n';
import { useScheduleChange, useScheduleHours } from '../../hooks/useScheduleChange';
import { isDeadlineOrder, scheduleChangeLabel } from '../../schedule-change';

/**
 * Asking for another day or hour — master-web's `OrderScheduleChangeDialog`
 * on a phone, built from Tap to Schedule's own day strip and window grid, so
 * picking a time looks the same wherever it is done. A digital order has no
 * visit hour: only its deadline day moves.
 */
export function ScheduleChangeSheet({
  order,
  open,
  onClose,
}: {
  order: ApiOrder;
  open: boolean;
  onClose: () => void;
}) {
  const t = useT();
  const needsSlot = !isDeadlineOrder(order);
  const [days] = useState(() => upcomingDays());
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');

  const hours = useScheduleHours(open && needsSlot);
  const { request } = useScheduleChange(order.id, open);

  const isReady = Boolean(date) && (!needsSlot || Boolean(slot)) && !request.isPending;

  const send = () =>
    request.mutate(
      {
        scheduledDate: date,
        ...(needsSlot ? { timeSlot: slot } : {}),
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      },
      {
        onSuccess: () => {
          setDate('');
          setSlot('');
          setReason('');
          onClose();
        },
      }
    );

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t(scheduleChangeLabel(order))}
          variant="warm"
          loading={request.isPending}
          disabled={!isReady}
          onPress={send}
        />
      }
    >
      <AppText variant="heading" className="pb-1">
        {t(scheduleChangeLabel(order))}
      </AppText>
      <AppText variant="caption" className="pb-3 text-muted">
        {t('The other side approves it. With no answer it stands on its own.')}
      </AppText>

      <View className="gap-4">
        <ScheduleDayStrip days={days} value={date} onPick={setDate} />

        {needsSlot && date ? (
          hours.isLoading ? (
            <Skeleton className="h-28 w-full rounded-2xl" />
          ) : (
            <ScheduleSlotGrid slots={hours.data ?? []} dayIso={date} value={slot} onPick={setSlot} />
          )
        ) : null}

        <Input
          tone="form"
          value={reason}
          maxLength={200}
          onChangeText={setReason}
          placeholder={t('Why? (not required)')}
        />
      </View>
    </SheetShell>
  );
}
