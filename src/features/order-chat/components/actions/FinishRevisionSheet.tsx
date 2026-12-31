import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Chip, Input, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { FinishRevisionBody } from '../../completion.service';
import { AmountRows, emptyRow, filledRows, type AmountRow } from './AmountRows';
import { PaymentModeChoice, type CompletionPaymentMode } from './PaymentModeChoice';

type Props = {
  open: boolean;
  /** Extra work was approved during the revision, so there is money to settle. */
  hasMoneyToSettle: boolean;
  sending: boolean;
  onClose: () => void;
  onSend: (body: FinishRevisionBody) => void;
};

/**
 * "Revision Done": why the job came back and whether the first visit's
 * quality was the cause — the answer stays on the worker's quality record.
 * A revision that billed extra work settles that money here too.
 */
export function FinishRevisionSheet({
  open,
  hasMoneyToSettle,
  sending,
  onClose,
  onSend,
}: Props) {
  const t = useT();
  const [reason, setReason] = useState('');
  const [wasQualityIssue, setWasQualityIssue] = useState(false);
  const [mode, setMode] = useState<CompletionPaymentMode>('CASH');
  const [costs, setCosts] = useState<AmountRow[]>([{ ...emptyRow }]);
  const ready = reason.trim().length >= 5 && !sending;

  function send() {
    const expenses = filledRows(costs);
    onSend({
      reason: reason.trim(),
      wasQualityIssue,
      ...(hasMoneyToSettle ? { paymentMode: mode } : {}),
      ...(expenses.length > 0 ? { expenses } : {}),
    });
  }

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Finish the revision')}
          size="lg"
          disabled={!ready}
          loading={sending}
          onPress={send}
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Revision Done')}</AppText>

        <Input
          label="Why did it come back?"
          tone="filled"
          multiline
          value={reason}
          onChangeText={setReason}
          maxLength={1000}
          placeholder={t('What was wrong, and what you did about it')}
        />

        <AppText variant="label">{t('Was the first visit at fault?')}</AppText>
        <View className="flex-row gap-2">
          <Chip
            label={t('No')}
            selected={!wasQualityIssue}
            onPress={() => setWasQualityIssue(false)}
          />
          <Chip
            label={t('Yes')}
            selected={wasQualityIssue}
            onPress={() => setWasQualityIssue(true)}
          />
        </View>

        {hasMoneyToSettle ? <PaymentModeChoice value={mode} onChange={setMode} /> : null}

        <View className="gap-2 border-t border-line pt-3">
          <AppText variant="label">{t('What you spent (optional)')}</AppText>
          <AmountRows
            rows={costs}
            onChange={setCosts}
            labelPlaceholder={t('What did you buy?')}
            max={20}
          />
        </View>
      </View>
    </SheetShell>
  );
}
