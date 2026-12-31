import { HugeiconsIcon } from '@hugeicons/react-native';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardAwareScroll } from '@/hooks/useKeyboardAwareScroll';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';
import { colors } from '@/theme';

type Props = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Pinned under the scrolling part: the sheet's own buttons. */
  footer?: React.ReactNode;
};

/**
 * Every bottom sheet in the app: it rises from the bottom over a dim screen,
 * with the grabber and the ✕ the design has. What is inside scrolls; the
 * footer stays put.
 *
 * A sheet is drawn in a transparent Modal, and Android does not resize that
 * window for the keyboard, so without these two the keys land on top of the
 * whole sheet: the field being typed in, the total and the footer button all
 * disappear. The sheet lifts by the keyboard's height and scrolls the focused
 * field above it, as every scrolling screen does.
 */
export function SheetShell({ open, onClose, children, footer }: Props) {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardInset();
  const keyboardScroll = useKeyboardAwareScroll();

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ paddingBottom: keyboard }} className="flex-1 justify-end bg-ink/40">
        <Pressable className="flex-1" onPress={onClose} />

        <View
          className="max-h-[88%] rounded-t-3xl bg-white px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <View className="h-1 w-10 self-center rounded-full bg-line" />

          <Pressable
            onPress={onClose}
            hitSlop={8}
            className="size-9 items-center justify-center self-end rounded-full bg-surface"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={18} color={colors.ink} strokeWidth={2} />
          </Pressable>

          <ScrollView
            {...keyboardScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>

          {footer ? <View className="pt-4">{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}
