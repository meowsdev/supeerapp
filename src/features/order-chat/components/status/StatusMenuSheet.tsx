import { Pressable, View } from 'react-native';
import { AppText, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { StatusMove } from './order-status-moves';

/**
 * The list the status box opens: where this person may move the order. On a
 * phone the web's little dropdown is a sheet, so a line can say in full that
 * it needs an admin's approval.
 */
export function StatusMenuSheet({
  open,
  moves,
  onPick,
  onClose,
}: {
  open: boolean;
  moves: StatusMove[];
  onPick: (move: StatusMove) => void;
  onClose: () => void;
}) {
  const t = useT();

  return (
    <SheetShell open={open} onClose={onClose}>
      <AppText variant="heading" className="pb-3">
        {t('Change the status')}
      </AppText>

      <View className="gap-1 pb-2">
        {moves.map((move) => (
          <Pressable
            key={move.key}
            disabled={!move.isEnabled}
            onPress={() => onPick(move)}
            className={`flex-row items-center gap-2.5 rounded-xl px-3 py-3.5 ${
              move.isEnabled ? 'bg-surface' : 'bg-surface opacity-40'
            }`}
          >
            <View className={`size-2 rounded-full ${move.dot}`} />
            <AppText variant="label" className="flex-1">
              {t(move.label)}
            </AppText>
          </Pressable>
        ))}

        {moves.some((move) => !move.isEnabled) ? (
          <AppText variant="caption" className="px-3 pt-1 text-muted">
            {t('A request is already waiting for the office.')}
          </AppText>
        ) : null}
      </View>
    </SheetShell>
  );
}
