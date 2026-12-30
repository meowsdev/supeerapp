import { HugeiconsIcon } from '@hugeicons/react-native';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { Pressable, ScrollView, View } from 'react-native';
import { useKeyboardAwareScroll } from '@/hooks/useKeyboardAwareScroll';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';
import { colors } from '@/theme';

type Props = {
  children: React.ReactNode;
  /** The row of actions, pinned under the scrolling part so it never slides away. */
  footer: React.ReactNode;
  onClose: () => void;
};

/**
 * The white sheet the sign-in flow lives in: the catalog stays visible and
 * dimmed behind it, because logging in is never the start of the app, only an
 * interruption of what they were already doing.
 */
export function SheetFrame({ children, footer, onClose }: Props) {
  const keyboard = useKeyboardInset();
  const keyboardScroll = useKeyboardAwareScroll();

  return (
    <View style={{ paddingBottom: keyboard }} className="flex-1 justify-end bg-ink/40">
      <Pressable className="flex-1" onPress={onClose} />

      <View className="max-h-[92%] rounded-t-[32px] bg-white px-4 pb-6 pt-3">
        <View className="h-1 w-12 self-center rounded-full bg-line" />

        <Pressable
          onPress={onClose}
          hitSlop={10}
          className="size-11 items-center justify-center self-end rounded-full bg-field"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={20} color={colors.ink} strokeWidth={2} />
        </Pressable>

        <ScrollView
          {...keyboardScroll}
          className="shrink"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="gap-6 pb-6"
        >
          {children}
        </ScrollView>

        {footer}
      </View>
    </View>
  );
}
