import { View } from 'react-native';
import { AppText, Button, ChipRow, Input, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { Clearance } from '../clearance';
import { PAYOUT_METHOD_LABEL, type NewWithdrawal, type PayoutMethod } from '../earnings.types';
import { useWithdrawForm } from '../hooks/useWithdrawForm';

const METHODS: PayoutMethod[] = ['BKASH', 'NAGAD', 'BANK'];
const METHOD_CHIPS = METHODS.map((id) => ({ id, label: PAYOUT_METHOD_LABEL[id] }));

type Props = {
  open: boolean;
  total: number;
  available: number;
  minimum: number;
  clearances: Clearance[];
  sending: boolean;
  onClose: () => void;
  onSubmit: (input: NewWithdrawal) => void;
};

/**
 * Asking for the wallet money to be sent out. The amount is held the moment
 * the request goes, and an admin sends it outside the app and marks it paid —
 * so the sheet only has to be honest about what can go now and what cannot.
 */
export function WithdrawSheet({
  open,
  total,
  available,
  minimum,
  clearances,
  sending,
  onClose,
  onSubmit,
}: Props) {
  const t = useT();
  const form = useWithdrawForm({ total, available, minimum, clearances });

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Send the request')}
          size="lg"
          disabled={!form.ready}
          loading={sending}
          onPress={() => onSubmit(form.request)}
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Withdraw')}</AppText>

        <Input
          label="Amount"
          tone="form"
          keyboardType="number-pad"
          value={form.amount}
          onChangeText={form.setAmount}
          placeholder={String(Math.floor(available >= minimum ? available : total))}
          error={form.amountError ?? undefined}
        />
        {form.held ? (
          <AppText variant="caption" className="text-warning">
            {form.held}
          </AppText>
        ) : null}

        <AppText variant="label">{t('Where to send it')}</AppText>
        <ChipRow
          items={METHOD_CHIPS}
          activeId={form.method}
          allLabel={null}
          onSelect={(id) => form.setMethod((id as PayoutMethod) ?? 'BKASH')}
        />

        <Input
          label={form.isBank ? 'Account number' : `${PAYOUT_METHOD_LABEL[form.method]} number`}
          tone="form"
          keyboardType={form.isBank ? 'default' : 'number-pad'}
          maxLength={form.isBank ? 40 : 11}
          value={form.accountNumber}
          onChangeText={form.setAccountNumber}
          placeholder={form.isBank ? '' : '01XXXXXXXXX'}
          error={form.numberError ?? undefined}
        />

        <Input
          label="Account name"
          tone="form"
          maxLength={100}
          value={form.accountName}
          onChangeText={form.setAccountName}
        />

        {form.isBank ? (
          <>
            <Input
              label="Bank name"
              tone="form"
              maxLength={100}
              value={form.bankName}
              onChangeText={form.setBankName}
            />
            <Input
              label="Branch (optional)"
              tone="form"
              maxLength={100}
              value={form.branchName}
              onChangeText={form.setBranchName}
            />
          </>
        ) : null}

        <AppText variant="caption" className="text-muted">
          {t('The money is set aside as soon as you ask. The transaction ID shows here once the office sends it.')}
        </AppText>
      </View>
    </SheetShell>
  );
}
