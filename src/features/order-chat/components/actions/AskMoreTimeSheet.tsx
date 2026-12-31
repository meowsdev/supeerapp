import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { TimeExtensionKind } from '../../timing.types';

/** The backend's own bounds (timing-rules.ts): a quarter of an hour, up to eight. */
const MIN_MINUTES = 15;
const MAX_MINUTES = 8 * 60;

type Props = {
  open: boolean;
  kind: TimeExtensionKind;
  sending: boolean;
  onClose: () => void;
  onSend: (body: { kind: TimeExtensionKind; minutes: number; reason: string }) => void;
};

/**
 * The worker asks the client for more time, to arrive or to finish. The
 * client answers; saying nothing for half an hour is a yes, on the server.
 */
export function AskMoreTimeSheet({ open, kind, sending, onClose, onSend }: Props) {
  const t = useT();
  const [hours, setHours] = useState('');
  const [reason, setReason] = useState('');

  const minutes = Math.round(Number(hours) * 60);
  const hoursError =
    hours === ''
      ? null
      : !Number.isFinite(minutes) || minutes < MIN_MINUTES
        ? t('At least a quarter of an hour')
        : minutes > MAX_MINUTES
          ? t('At most 8 hours')
          : null;
  const ready = hours !== '' && !hoursError && reason.trim().length >= 3 && !sending;

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Send the request')}
          size="lg"
          disabled={!ready}
          loading={sending}
          onPress={() => onSend({ kind, minutes, reason: reason.trim() })}
        />
      }
    >
      <View className="gap-3 pb-4">
        <AppText variant="heading">
          {t(kind === 'ARRIVAL' ? 'Ask for more time to arrive' : 'Ask for more time to finish')}
        </AppText>

        <Input
          label="How many hours?"
          tone="filled"
          keyboardType="decimal-pad"
          value={hours}
          onChangeText={(text) => setHours(text.replace(/[^0-9.]/g, ''))}
          placeholder={t('1 or 1.5, at most 8')}
          error={hoursError ?? undefined}
        />

        <Input
          label="Why?"
          tone="filled"
          multiline
          value={reason}
          onChangeText={setReason}
          maxLength={300}
          placeholder={t(
            kind === 'ARRIVAL' ? 'Traffic jam, stuck on an earlier job…' : 'The job is big, parts are needed…'
          )}
        />

        <AppText variant="caption" className="text-muted">
          {t('If the client agrees the deadline moves; no answer in 30 minutes is a yes. You can ask twice.')}
        </AppText>
      </View>
    </SheetShell>
  );
}
