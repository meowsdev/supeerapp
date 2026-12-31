import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { toast } from '@/lib/toast';
import type { ExpenseClaim, ExpenseItem } from '../../expense-claim.types';
import { wasReturnedByAdmin } from '../../expense-claim.types';
import { AmountRows, filledRows, rowsFrom, rowsTotal, type AmountRow } from './AmountRows';

type Props = {
  open: boolean;
  claim: ExpenseClaim;
  /** The bill the costs are measured against; a cancelled order uses the cash the client paid. */
  bill: number;
  isBusy: boolean;
  onClose: () => void;
  onAccept: (items: ExpenseItem[], note?: string) => void;
  onSendBack: (note?: string) => void;
};

/**
 * The partner checking job costs — a specialist's, or costs an admin sent
 * back (master-web's `ExpenseReviewPanel` with `reviewer="PARTNER"`). Each
 * amount can be raised or lowered first; then they go on to an admin, or back
 * to the specialist who wrote them.
 *
 * Approving is not here and never will be: that is an admin's move, and the
 * office works on the web.
 */
export function ReviewCostsSheet({
  open,
  claim,
  bill,
  isBusy,
  onClose,
  onAccept,
  onSendBack,
}: Props) {
  const t = useT();
  const [rows, setRows] = useState<AmountRow[]>(() => rowsFrom(claim.items));
  const [note, setNote] = useState('');
  const costs = rowsTotal(rows);
  const adminSentItBack = wasReturnedByAdmin(claim);
  const lastNote = (claim.history ?? [])[(claim.history ?? []).length - 1]?.note;
  // Only a specialist's claim has somebody to send it back to.
  const canSendBack = Boolean(claim.isFromSpecialist);
  const trimmedNote = note.trim() || undefined;

  const accept = () => {
    const items = filledRows(rows);
    if (items.length === 0) {
      toast.error('Give every cost a name and an amount.');
      return;
    }
    if (costs > bill) {
      toast.error('The costs cannot be more than the order’s bill.');
      return;
    }
    onAccept(items, trimmedNote);
  };

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <View className="gap-2">
          <Button
            label={t('Accept and send to an admin')}
            size="lg"
            disabled={isBusy}
            loading={isBusy}
            onPress={accept}
          />
          {canSendBack ? (
            <Button
              label={t('Send back to the specialist')}
              variant="outline"
              size="lg"
              disabled={isBusy}
              onPress={() => onSendBack(trimmedNote)}
            />
          ) : null}
        </View>
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Check the costs')}</AppText>

        {adminSentItBack ? (
          <AppText variant="caption" className="rounded-xl bg-warning-soft p-3 text-warning">
            {`${t('An admin sent it back')}${lastNote ? `: “${lastNote}”` : '.'} ${t(
              'The amounts they suggested are filled in below.'
            )}`}
          </AppText>
        ) : (
          <AppText variant="caption" className="text-muted">
            {t('Change any amount that is wrong, then send them on to an admin.')}
          </AppText>
        )}

        <AmountRows
          rows={rows}
          onChange={setRows}
          labelPlaceholder={t('What the cost was for')}
          max={20}
          addLabel="Add a cost"
        />

        <View className="gap-1 rounded-xl bg-surface p-3.5">
          <View className="flex-row justify-between gap-3">
            <AppText variant="body" className="text-muted">
              {t('The order’s bill')}
            </AppText>
            <AppText variant="body">{formatAmount(bill)}</AppText>
          </View>
          <View className="flex-row justify-between gap-3 border-t border-line pt-2">
            <AppText variant="bodyStrong">{t('Total costs')}</AppText>
            <AppText variant="bodyStrong">{formatAmount(costs)}</AppText>
          </View>
        </View>

        <Input
          tone="form"
          value={note}
          onChangeText={setNote}
          placeholder={t('A note for the specialist or the admin (optional)')}
          maxLength={300}
          multiline
        />
      </View>
    </SheetShell>
  );
}
