import { HugeiconsIcon } from '@hugeicons/react-native';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { Image } from 'expo-image';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useImageViewerStore } from '@/store/useImageViewerStore';
import { mediaUrl } from '@/lib/media-url';
import { colors } from '@/theme';

const MAX_ZOOM = 4;

/**
 * A chat photo at full size, pinched to zoom and dragged around — what the
 * web's ImageViewer does. Mounted once by the root layout; any picture opens
 * it through `openImageViewer`.
 */
export function ImageViewerHost() {
  const source = useImageViewerStore((state) => state.source);
  const close = useImageViewerStore((state) => state.close);
  const { width, height } = useWindowDimensions();

  const scale = useSharedValue(1);
  const startScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const reset = () => {
    scale.value = withTiming(1);
    x.value = withTiming(0);
    y.value = withTiming(0);
  };

  const pinch = Gesture.Pinch()
    .onStart(() => {
      startScale.value = scale.value;
    })
    .onUpdate((event) => {
      scale.value = Math.min(MAX_ZOOM, Math.max(1, startScale.value * event.scale));
    });

  const pan = Gesture.Pan()
    .onStart(() => {
      startX.value = x.value;
      startY.value = y.value;
    })
    .onUpdate((event) => {
      // Dragging only means something once it is zoomed in.
      if (scale.value <= 1) return;
      x.value = startX.value + event.translationX;
      y.value = startY.value + event.translationY;
    });

  const look = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  const uri = mediaUrl(source);

  return (
    <Modal
      visible={Boolean(uri)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={close}
    >
      <View className="flex-1 bg-black">
        <GestureDetector gesture={Gesture.Simultaneous(pinch, pan)}>
          <Animated.View className="flex-1 items-center justify-center" style={look}>
            {uri ? (
              <Image
                source={{ uri }}
                style={{ width, height: height * 0.8 }}
                contentFit="contain"
              />
            ) : null}
          </Animated.View>
        </GestureDetector>

        <Pressable
          onPress={() => {
            reset();
            close();
          }}
          hitSlop={12}
          className="absolute right-5 top-14 size-11 items-center justify-center rounded-full bg-white/20"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={22} color={colors.white} strokeWidth={2} />
        </Pressable>
      </View>
    </Modal>
  );
}
