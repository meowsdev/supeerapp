import { View } from 'react-native';
import { AppText, Button, SheetShell } from '@/components/ui';
import { ScheduleRow } from '@/features/order-placement/components/ScheduleRow';
import type { ApiOrder } from '@/features/orders/orders.types';
import { useT } from '@/lib/i18n';
import { CUSTOM_SCHEDULE_KEY, useScheduleStore } from '@/store/useScheduleStore';
import { formatFollowUpAt } from '../../follow-up';
import { useFollowUp } from '../../hooks/useFollowUp';

/** The key the picked day and window hang on while this sheet is open. */
const PICKER_KEY = `${CUSTOM_SCHEDULE_KEY}-follow-up-move`;

/**
 * Moving the follow-up on a held job (master-web's `FollowUpPicker` for a running hold). The time was set when
 * the order was put on hold; this is the only way to move it afterwards, and missing one costs the worker
 * ranking, so it is theirs to change rather than something to ask the office for.
 *
 * It takes the same day-and-window picker the hold form uses — a second picker for the same question would be
 * two things to keep in step.
 */
export function FollowUpSheet({
  order,
  open,
  onClose,
}: {
  order: ApiOrder;
  open: boolean;
  onClose: () => void;
}) {
  const t = useT();
  const openPicker = useScheduleStore((state) => state.open);
  const clear = useScheduleStore((state) => state.clear);
  const picked = useScheduleStore((state) => state.schedules[PICKER_KEY]);

  const close = () => {
    clear(PICKER_KEY);
    onClose();
  };
  const move = useFollowUp(order.id, close);

  if (!open) return null;

  return (
    <SheetShell
      open
      onClose={close}
      footer={
        <Button
          label={t('Change the follow-up time')}
          variant="ink"
          disabled={!picked || move.isPending}
          loading={move.isPending}
          onPress={() => picked && move.mutate({ date: picked.date, slot: picked.timeSlot })}
        />
      }
    >
      <View className="gap-3 pb-2">
        <AppText variant="heading">{t('Change the follow-up time')}</AppText>

        <AppText variant="caption" className="text-muted">
          {t('When will you talk to the client next? Miss it and the order goes to a counselor.')}
        </AppText>

        {order.followUpAt ? (
          <View className="gap-1 rounded-xl bg-surface p-3.5">
            <AppText variant="caption" className="text-muted">
              {t('Set for now')}
            </AppText>
            <AppText variant="bodyStrong">{formatFollowUpAt(order.followUpAt)}</AppText>
          </View>
        ) : null}

        <View className="gap-1.5">
          <AppText variant="label">{t('The new day and time')}</AppText>
          <ScheduleRow
            date={picked?.date}
            timeSlot={picked?.timeSlot}
            emptyLabel="Pick a day and time"
            onChange={() => openPicker(PICKER_KEY, { goToConfirm: false })}
          />
        </View>
      </View>
    </SheetShell>
  );
}
