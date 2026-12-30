import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { ScheduleRow } from '@/features/order-placement/components/ScheduleRow';
import { CUSTOM_SCHEDULE_KEY, useScheduleStore } from '@/store/useScheduleStore';
import { useStatusChange } from '../../hooks/useStatusChange';
import { ClientPaidQuestion, type PaidAnswer } from './ClientPaidQuestion';
import type { StatusMove } from './order-status-moves';

/** The key the hold's follow-up day and window hang on while the sheet is open. */
const FOLLOW_UP_KEY = `${CUSTOM_SCHEDULE_KEY}-follow-up`;

/**
 * The form behind a status move, master-web's `StatusChangePanel` for the
 * three roles the app has: why it is changing — everyone sees the reason in
 * the order's history — and, when the worker holds or cancels a running job,
 * whether the client already paid and when to follow them up.
 *
 * Nothing here changes the order on its own: it goes to the office as a
 * request. Resume is the one exception, and it asks only for the reason.
 */
export function StatusChangeSheet({
  orderId,
  move,
  onClose,
}: {
  orderId: string;
  move: StatusMove | null;
  onClose: () => void;
}) {
  const t = useT();
  const [reason, setReason] = useState('');
  const [paid, setPaid] = useState<PaidAnswer | null>(null);
  const [amount, setAmount] = useState('');
  const openPicker = useScheduleStore((state) => state.open);
  const followUp = useScheduleStore((state) => state.schedules[FOLLOW_UP_KEY]);

  const send = useStatusChange(orderId, () => {
    setReason('');
    setPaid(null);
    setAmount('');
    onClose();
  });

  if (!move) return null;

  const asksPaid = Boolean(move.asksPaid);
  const asksFollowUp = Boolean(move.asksFollowUp);
  const amountReady = paid !== 'yes' || Number(amount) > 0;
  const isReady =
    reason.trim().length >= 3 &&
    (!asksPaid || (paid !== null && amountReady)) &&
    (!asksFollowUp || Boolean(followUp));

  const submit = () =>
    send.mutate({
      ...move.change,
      reason: reason.trim(),
      ...(asksPaid && paid !== null
        ? { clientPaid: paid === 'yes', ...(paid === 'yes' ? { clientPaidAmount: Number(amount) } : {}) }
        : {}),
      ...(asksFollowUp && followUp
        ? { followUp: { date: followUp.date, slot: followUp.timeSlot } }
        : {}),
    });

  return (
    <SheetShell
      open
      onClose={onClose}
      footer={
        <Button
          label={move.needsApproval ? t('Send the request') : t('Change the status')}
          variant="ink"
          disabled={!isReady || send.isPending}
          loading={send.isPending}
          onPress={submit}
        />
      }
    >
      <View className="gap-3 pb-2">
        <AppText variant="heading">{t(move.label)}</AppText>

        {move.warning ? (
          <AppText variant="body" className="rounded-xl bg-danger-soft px-3 py-2 text-danger">
            {t(move.warning)}
          </AppText>
        ) : null}

        {move.needsApproval ? (
          <AppText variant="body" className="rounded-xl bg-warning-soft px-3 py-2 text-warning">
            {t(
              'This goes to the office as a request. Nothing changes until they approve it; until then the order runs as before.'
            )}
          </AppText>
        ) : null}

        <View className="gap-1.5">
          <AppText variant="label">{t('Why')}</AppText>
          <Input
            tone="form"
            value={reason}
            onChangeText={setReason}
            multiline
            placeholder={t('Tell the office what happened')}
          />
        </View>

        {asksPaid ? (
          <ClientPaidQuestion
            answer={paid}
            onAnswer={setPaid}
            amount={amount}
            onAmount={setAmount}
          />
        ) : null}

        {asksFollowUp ? (
          <View className="gap-1.5">
            <AppText variant="label">{t('When will you follow the client up?')}</AppText>
            <ScheduleRow
              date={followUp?.date}
              timeSlot={followUp?.timeSlot}
              emptyLabel="Pick a day and time"
              onChange={() => openPicker(FOLLOW_UP_KEY, { goToConfirm: false })}
            />
          </View>
        ) : null}

        {send.isError ? (
          <AppText variant="body" className="text-danger">
            {t('That did not go through. Try again.')}
          </AppText>
        ) : null}
      </View>
    </SheetShell>
  );
}
