import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * How much of the screen the keyboard is covering right now.
 *
 * `KeyboardAvoidingView` cannot help a sheet drawn inside a transparent
 * modal: that window is not resized, so the keyboard simply lands on top of
 * it. Anything pinned to the bottom lifts itself by this instead.
 *
 * Android reports the keyboard **without** the navigation bar it is drawn
 * over, so the raw number is short by that strip and a field at the bottom
 * ends up half under the keys. The bar is added back here, in the one place,
 * so every caller gets the height the keyboard really covers.
 */
export function useKeyboardInset(): number {
  const [inset, setInset] = useState(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const shown = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hidden = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const open = Keyboard.addListener(shown, (event) => setInset(event.endCoordinates.height));
    const close = Keyboard.addListener(hidden, () => setInset(0));

    return () => {
      open.remove();
      close.remove();
    };
  }, []);

  return inset > 0 ? inset + (Platform.OS === 'android' ? insets.bottom : 0) : 0;
}
