import { ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';
import { useKeyboardAwareScroll } from '@/hooks/useKeyboardAwareScroll';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';

type Props = {
  children: React.ReactNode;
  /** Wraps the children in a ScrollView. Lists pass `false` and scroll themselves. */
  scroll?: boolean;
  padded?: boolean;
  edges?: readonly Edge[];
  /** The screen's own background, when it is not the app's canvas (`bg-canvas`). */
  background?: string;
  className?: string;
};

/**
 * Every screen's outer shell: safe area, background and the keyboard, in one
 * place.
 *
 * The keyboard is handled by shrinking the screen to what is left above it,
 * not by `KeyboardAvoidingView`: on Android that component does nothing
 * unless the window itself resizes, which is how a field at the bottom of a
 * form ends up hidden under the keys.
 */
export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ['top', 'bottom'],
  background = 'bg-canvas',
  className = '',
}: Props) {
  const keyboard = useKeyboardInset();
  const keyboardScroll = useKeyboardAwareScroll();
  const insets = useSafeAreaInsets();
  // The safe area already holds the bottom strip; only the rest is the keyboard's.
  const lift = keyboard > 0 ? Math.max(0, keyboard - (edges.includes('bottom') ? insets.bottom : 0)) : 0;

  const inner = `grow ${padded ? 'gap-4 p-4' : ''} ${className}`;

  return (
    <SafeAreaView edges={edges} className={`flex-1 ${background}`}>
      <View style={{ paddingBottom: lift }} className="flex-1">
        {scroll ? (
          <ScrollView
            {...keyboardScroll}
            contentContainerClassName={inner}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View className={`flex-1 ${inner}`}>{children}</View>
        )}
      </View>
    </SafeAreaView>
  );
}
