import { HugeiconsIcon } from '@hugeicons/react-native';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';

/** How wide the panel gets: most of a phone, never the whole of a tablet. */
const WIDTH_SHARE = 0.86;
const WIDTH_CAP = 360;
const OPEN_MS = 240;
const CLOSE_MS = 200;

type Props = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

/**
 * A drawer that comes in from the left edge over a dim screen, the way
 * master-web's sidebar does (owner, 2026-12-31). It is the sideways twin of
 * `SheetShell`: same dim, same ✕, same scrolling body — a bottom sheet is for
 * a decision about the screen behind it, this is for a place of its own.
 *
 * The slide is the one movement here, and the owner asked for it. The modal
 * stays mounted while the panel slides back out, or closing would be a blink.
 */
export function SideDrawer({ open, onClose, children }: Props) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(screenWidth * WIDTH_SHARE, WIDTH_CAP);

  const [mounted, setMounted] = useState(open);
  const shift = useSharedValue(open ? 0 : -width);

  /* Opening mounts the modal in the same render, so the panel can start its
     slide at once; closing unmounts it only once the slide has finished. */
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      shift.value = withTiming(0, { duration: OPEN_MS });
      return;
    }
    shift.value = withTiming(-width, { duration: CLOSE_MS }, (finished) => {
      if (finished) runOnJS(setMounted)(false);
    });
  }, [open, width, shift]);

  const panelStyle = useAnimatedStyle(() => ({
    width,
    transform: [{ translateX: shift.value }],
  }));

  const dimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shift.value, [-width, 0], [0, 1]),
  }));

  if (!mounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 flex-row">
        <Animated.View style={dimStyle} className="absolute inset-0 bg-ink/40">
          <Pressable className="flex-1" onPress={onClose} />
        </Animated.View>

        <Animated.View style={panelStyle} className="h-full rounded-r-3xl bg-white">
          <View
            className="flex-1 px-4"
            style={{ paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) }}
          >
            <Pressable
              onPress={onClose}
              hitSlop={8}
              className="size-9 items-center justify-center self-end rounded-full bg-surface"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={18} color={colors.ink} strokeWidth={2} />
            </Pressable>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-6 pt-2">
              {children}
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
