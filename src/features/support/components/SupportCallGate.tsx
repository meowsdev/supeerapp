import { View } from 'react-native';
import { AppText, Button, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';

/**
 * Before a Client, Partner or Specialist calls Support while they have a
 * running order: is it about the order? (owner, 2026-12-07; docs/calls.md).
 * Yes — their orders open, to talk or call inside the order itself. No —
 * Support is called. With no running order this never shows.
 */
export function SupportCallGate({
  open,
  onYes,
  onNo,
  onClose,
}: {
  open: boolean;
  onYes: () => void;
  onNo: () => void;
  onClose: () => void;
}) {
  const t = useT();

  return (
    <SheetShell open={open} onClose={onClose}>
      <View className="gap-4 pb-2">
        <AppText variant="heading">{t('Do you want to talk about an order?')}</AppText>
        <AppText variant="label">
          {t('Talk inside the order, where the partner and support are together.')}
        </AppText>

        <View className="flex-row gap-3">
          <Button label={t('No')} variant="outline" onPress={onNo} className="flex-1" />
          <Button label={t('Yes')} onPress={onYes} className="flex-1" />
        </View>
      </View>
    </SheetShell>
  );
}
