import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, View } from 'react-native';
import { AppText, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { OrderAction } from './order-actions';

/**
 * What the message box's + opens: every action of this order, one under the
 * other (owner's rule — the actions live in the +, and the bars above only
 * tell). One that cannot be done yet is quiet, with the reason under it.
 */
export function OrderActionsSheet({
  open,
  actions,
  onPick,
  onClose,
}: {
  open: boolean;
  actions: OrderAction[];
  onPick: (action: OrderAction) => void;
  onClose: () => void;
}) {
  const t = useT();

  return (
    <SheetShell open={open} onClose={onClose}>
      <AppText variant="heading" className="pb-3">
        {t('Order actions')}
      </AppText>

      <View className="gap-1 pb-2">
        {actions.map((action) => (
          <Pressable
            key={action.key}
            disabled={!action.isEnabled}
            onPress={() => onPick(action)}
            className={`flex-row items-center gap-3 rounded-xl bg-surface px-3 py-3.5 ${
              action.isEnabled ? '' : 'opacity-40'
            }`}
          >
            <HugeiconsIcon icon={action.icon} size={18} color={colors.ink} strokeWidth={1.9} />
            <View className="flex-1">
              <AppText variant="label">{t(action.label)}</AppText>
              {action.hint ? (
                <AppText variant="caption" className="text-muted">
                  {t(action.hint)}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        ))}
      </View>
    </SheetShell>
  );
}
