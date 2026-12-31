import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, SheetShell } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { toast } from '@/lib/toast';
import type { ExpenseClaim, ExpenseItem } from '../../expense-claim.types';
import { AmountRows, filledRows, rowsFrom, rowsTotal, type AmountRow } from './AmountRows';

type Props = {
  open: boolean;
  claim: ExpenseClaim;
  bill: number;
  isBusy: boolean;
  onClose: () => void;
  onSend: (items: ExpenseItem[]) => void;
};

/**
 * The specialist fixing costs the partner sent back (master-web's
 * `ExpenseClaimPanel` with `viewer="SPECIALIST"`): the amounts they wrote are
 * filled in again, with whatever the partner said about them, and go back to
 * the partner once corrected.
 */
export function FixCostsSheet({ open, claim, bill, isBusy, onClose, onSend }: Props) {
  const t = useT();
  const [rows, setRows] = useState<AmountRow[]>(() => rowsFrom(claim.items));
  const costs = rowsTotal(rows);

  const send = () => {
    const items = filledRows(rows);
    if (items.length === 0) {
      toast.error('Give every cost a name and an amount.');
      return;
    }
    if (costs > bill) {
      toast.error('The costs cannot be more than the order’s bill.');
      return;
    }
    onSend(items);
  };

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Send to the partner')}
          size="lg"
          disabled={isBusy}
          loading={isBusy}
          onPress={send}
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Fix the costs')}</AppText>

        <AppText variant="caption" className="rounded-xl bg-warning-soft p-3 text-warning">
          {`${t('The partner sent these costs back.')}${
            claim.partnerNote ? ` “${claim.partnerNote}”` : ''
          }`}
        </AppText>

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
      </View>
    </SheetShell>
  );
}
