import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { AmountRows, emptyRow, filledRows, type AmountRow } from './AmountRows';

type Props = {
  open: boolean;
  sending: boolean;
  onClose: () => void;
  onSend: (items: { label: string; amount: number }[]) => void;
};

/**
 * Work found once the job had started: the client approves it before it is
 * added to the bill. Nothing is charged here — the request only asks.
 */
export function ExtraChargeSheet({ open, sending, onClose, onSend }: Props) {
  const t = useT();
  const [rows, setRows] = useState<AmountRow[]>([{ ...emptyRow }]);
  const items = filledRows(rows);

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Ask the client')}
          size="lg"
          disabled={items.length === 0 || sending}
          loading={sending}
          onPress={() => onSend(items)}
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Extra charge')}</AppText>
        <AppText variant="caption" className="text-muted">
          {t('Extra work you found on the job. It is added to the bill only once the client agrees.')}
        </AppText>

        <AmountRows
          rows={rows}
          onChange={setRows}
          labelPlaceholder={t('What extra work?')}
          max={10}
        />
      </View>
    </SheetShell>
  );
}
