import { useEffect, useRef, type ComponentRef } from 'react';
import {
  Dimensions,
  TextInput,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
} from 'react-native';
import { useKeyboardInset } from './useKeyboardInset';

/** Breathing room between the field being typed in and the top of the keys. */
const GAP = 40;
/** Long enough for the screen to have shrunk before anything is measured. */
const SETTLE_MS = 150;

/**
 * Keeps the field being typed in above the keyboard.
 *
 * Shrinking the screen is only half the job: a React Native ScrollView does
 * not know one of its children has focus, so a field near the bottom simply
 * ends up behind the keys. This measures the focused field against where the
 * keyboard starts and scrolls exactly the difference — nothing when it is
 * already visible.
 *
 *   const keyboardScroll = useKeyboardAwareScroll();
 *   <ScrollView {...keyboardScroll} />
 */
export function useKeyboardAwareScroll() {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const keyboard = useKeyboardInset();

  useEffect(() => {
    if (keyboard <= 0) return;

    const timer = setTimeout(() => {
      const field = TextInput.State.currentlyFocusedInput();
      const scroller = ref.current;
      if (!field || !scroller) return;

      field.measureInWindow((_x, y, _width, height) => {
        const keyboardTop = Dimensions.get('window').height - keyboard;
        const hidden = y + height + GAP - keyboardTop;
        if (hidden > 0) scroller.scrollTo({ y: offset.current + hidden, animated: true });
      });
    }, SETTLE_MS);

    return () => clearTimeout(timer);
  }, [keyboard]);

  return {
    ref,
    scrollEventThrottle: 16,
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      offset.current = event.nativeEvent.contentOffset.y;
    },
  };
}
