import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { useT } from '@/lib/i18n';
import type { NewOrderQuote } from '../../quote.types';
import { isQuotationOrder } from '../../worker-rules';
import { AmountRows, emptyRow, filledRows, type AmountRow } from './AmountRows';

type Props = {
  open: boolean;
  order: ApiOrder;
  sending: boolean;
  onClose: () => void;
  onSend: (body: NewOrderQuote) => void;
};

/**
 * The price the worker sends for a custom order, line by line — master-web's
 * own quotation editor on a phone. A digital order sends two more things with
 * it, because the client accepts the price, the delivery day and the number
 * of free rounds in one tap.
 */
export function SendQuoteSheet({ open, order, sending, onClose, onSend }: Props) {
  const t = useT();
  const [rows, setRows] = useState<AmountRow[]>([{ ...emptyRow }]);
  const [note, setNote] = useState('');
  const [freeRevisions, setFreeRevisions] = useState('');
  const isDigital = order.serviceKind === 'DIGITAL';
  const items = filledRows(rows);
  const ready = items.length > 0 && !sending;

  function send() {
    const rounds = Number(freeRevisions);
    onSend({
      items,
      ...(note.trim() ? { note: note.trim() } : {}),
      ...(isDigital && freeRevisions !== '' && Number.isInteger(rounds) && rounds >= 0
        ? { freeRevisions: rounds }
        : {}),
    });
  }

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Send the price')}
          size="lg"
          disabled={!ready}
          loading={sending}
          onPress={send}
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">
          {t(isQuotationOrder(order) ? 'Quotation' : 'Set the price')}
        </AppText>
        <AppText variant="caption" className="text-muted">
          {t('Write each part of the work and what it costs. The client accepts or refuses the whole price.')}
        </AppText>

        <AmountRows
          rows={rows}
          onChange={setRows}
          labelPlaceholder={t('What is it for?')}
          max={40}
        />

        <Input
          label="Note (optional)"
          tone="filled"
          multiline
          value={note}
          onChangeText={setNote}
          maxLength={500}
          placeholder={t('Anything the client should know')}
        />

        {isDigital ? (
          <Input
            label="Free revisions"
            tone="filled"
            keyboardType="number-pad"
            value={freeRevisions}
            onChangeText={(text) => setFreeRevisions(text.replace(/[^0-9]/g, ''))}
            placeholder={t('How many rounds are included?')}
            maxLength={2}
          />
        ) : null}
      </View>
    </SheetShell>
  );
}
