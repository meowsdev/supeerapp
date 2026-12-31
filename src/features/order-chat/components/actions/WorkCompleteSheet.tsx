import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { CompleteOrderBody } from '../../completion.service';
import { AmountRows, emptyRow, filledRows, type AmountRow } from './AmountRows';
import { PaymentModeChoice, type CompletionPaymentMode } from './PaymentModeChoice';

/** The backend's own cap on a tip, so a typo cannot be charged. */
const MAX_TIP = 5000;

type Props = {
  open: boolean;
  order: ApiOrder;
  sending: boolean;
  onClose: () => void;
  onSend: (body: CompleteOrderBody) => void;
};

/**
 * "Work Complete": how the client paid, what the job was really billed for,
 * the tip they handed over, what was spent on parts, and — for digital work —
 * the link to what was made. A cash completion goes to the office to check
 * before the money counts (owner's Work Complete review rules).
 */
export function WorkCompleteSheet({ open, order, sending, onClose, onSend }: Props) {
  const t = useT();
  const bill = Number(order.totalPrice ?? 0);
  const isDigital = order.serviceKind === 'DIGITAL';

  const [mode, setMode] = useState<CompletionPaymentMode>(isDigital ? 'ONLINE' : 'CASH');
  const [billAmount, setBillAmount] = useState(String(Math.round(bill)));
  const [tip, setTip] = useState('');
  const [note, setNote] = useState('');
  const [costs, setCosts] = useState<AmountRow[]>([{ ...emptyRow }]);
  const [link, setLink] = useState('');

  const isCash = mode === 'CASH';
  const tipValue = Number(tip);
  const tipError = tip !== '' && (!Number.isFinite(tipValue) || tipValue > MAX_TIP)
    ? `${t('At most')} ${formatAmount(MAX_TIP)}`
    : null;
  const linkOk = !isDigital || /^https?:\/\/\S+$/i.test(link.trim());
  const ready = linkOk && !tipError && !sending;

  function send() {
    const expenses = filledRows(costs);
    onSend({
      paymentMode: mode,
      ...(isCash && billAmount !== '' ? { billAmount: Number(billAmount) } : {}),
      ...(isCash && tip !== '' && tipValue > 0 ? { tipAmount: tipValue } : {}),
      ...(note.trim().length >= 3 ? { note: note.trim() } : {}),
      ...(expenses.length > 0 ? { expenses } : {}),
      ...(isDigital ? { deliveryLink: link.trim() } : {}),
    });
  }

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Finish the work')}
          size="lg"
          disabled={!ready}
          loading={sending}
          onPress={send}
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Work Complete')}</AppText>

        <PaymentModeChoice value={mode} onChange={setMode} />

        {isCash ? (
          <>
            <Input
              label="The bill"
              tone="filled"
              keyboardType="number-pad"
              value={billAmount}
              onChangeText={(text) => setBillAmount(text.replace(/[^0-9]/g, ''))}
            />
            <Input
              label="Tip the client gave (optional)"
              tone="filled"
              keyboardType="number-pad"
              value={tip}
              onChangeText={(text) => setTip(text.replace(/[^0-9]/g, ''))}
              placeholder="0"
              error={tipError ?? undefined}
            />
          </>
        ) : (
          <AppText variant="caption" className="text-muted">
            {t('The order closes once the client has paid online.')}
          </AppText>
        )}

        {isDigital ? (
          <Input
            label="The work link"
            tone="filled"
            autoCapitalize="none"
            keyboardType="url"
            value={link}
            onChangeText={setLink}
            maxLength={500}
            placeholder="https://drive.google.com/..."
          />
        ) : null}

        <Input
          label="What did you do? (optional)"
          tone="filled"
          multiline
          value={note}
          onChangeText={setNote}
          maxLength={500}
          placeholder={t('In your own words')}
        />

        <View className="gap-2 border-t border-line pt-3">
          <AppText variant="label">{t('What you spent (optional)')}</AppText>
          <AppText variant="caption" className="text-muted">
            {t('Parts you bought for this job, at your buying price. The office checks them before they are paid back.')}
          </AppText>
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
