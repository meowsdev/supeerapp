import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';

type Props = {
  open: boolean;
  sending: boolean;
  onClose: () => void;
  onSend: (body: { link: string; note?: string }) => void;
};

/**
 * Digital work is handed over as a link (docs/digital-service.md). The client
 * can only open it once the bill is paid — the backend keeps it shut, not this
 * sheet.
 */
export function SendDeliverySheet({ open, sending, onClose, onSend }: Props) {
  const t = useT();
  const [link, setLink] = useState('');
  const [note, setNote] = useState('');
  const ready = /^https?:\/\/\S+$/i.test(link.trim()) && !sending;

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Send the work')}
          size="lg"
          disabled={!ready}
          loading={sending}
          onPress={() =>
            onSend({ link: link.trim(), ...(note.trim() ? { note: note.trim() } : {}) })
          }
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Send the work link')}</AppText>

        <Input
          label="Link"
          tone="filled"
          autoCapitalize="none"
          keyboardType="url"
          value={link}
          onChangeText={setLink}
          maxLength={500}
          placeholder="https://drive.google.com/..."
        />

        <Input
          label="Note (optional)"
          tone="filled"
          multiline
          value={note}
          onChangeText={setNote}
          maxLength={500}
          placeholder={t('What is in it?')}
        />

        <AppText variant="caption" className="text-muted">
          {t('The client sees the link once the bill is paid.')}
        </AppText>
      </View>
    </SheetShell>
  );
}
