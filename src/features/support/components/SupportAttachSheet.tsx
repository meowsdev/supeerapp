import { Pressable, View } from 'react-native';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { Image02Icon, Pdf01Icon } from '@hugeicons/core-free-icons';
import { AppText, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/** What the message box's + sends in the Support chat: the two kinds the backend takes. */
const KINDS: { key: 'photo' | 'pdf'; label: string; hint: string; icon: IconSvgElement }[] = [
  { key: 'photo', label: 'Send a photo', hint: 'JPG, PNG or WEBP', icon: Image02Icon },
  { key: 'pdf', label: 'Send a PDF', hint: 'Up to 10 MB', icon: Pdf01Icon },
];

/**
 * The + of the Support chat: a photo from the library, or a PDF. The paperclip
 * beside it is the shortcut for a photo, with whatever is typed as its caption.
 */
export function SupportAttachSheet({
  open,
  onPick,
  onClose,
}: {
  open: boolean;
  onPick: (kind: 'photo' | 'pdf') => void;
  onClose: () => void;
}) {
  const t = useT();

  return (
    <SheetShell open={open} onClose={onClose}>
      <AppText variant="heading" className="pb-3">
        {t('Send a file')}
      </AppText>

      <View className="gap-1 pb-2">
        {KINDS.map((kind) => (
          <Pressable
            key={kind.key}
            onPress={() => onPick(kind.key)}
            className="flex-row items-center gap-3 rounded-xl bg-surface px-3 py-3.5"
          >
            <HugeiconsIcon icon={kind.icon} size={20} color={colors.ink} strokeWidth={2} />
            <View className="min-w-0 flex-1">
              <AppText variant="bodyStrong">{t(kind.label)}</AppText>
              <AppText variant="caption" className="text-muted">
                {t(kind.hint)}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </SheetShell>
  );
}
