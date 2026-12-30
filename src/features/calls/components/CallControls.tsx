import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  CallEnd01Icon,
  Mic01Icon,
  MicOff01Icon,
  Video01Icon,
  VideoOffIcon,
} from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { useCallStore } from '@/store/useCallStore';
import { colors } from '@/theme';
import { useCall } from '../hooks/useCall';

/** Mute, camera (video calls only) and hang up — the same three on the card and on the shrunk bar. */
export function CallControls({ small = false }: { small?: boolean }) {
  const { hangUp, toggleMute, toggleCamera } = useCall();
  const muted = useCallStore((state) => state.muted);
  const cameraOff = useCallStore((state) => state.cameraOff);
  const canUseCamera = useCallStore((state) => state.call?.kind === 'VIDEO' && !state.noCamera);

  const round = small ? 'size-8' : 'size-11';
  const icon = small ? 16 : 20;

  return (
    <View className={`flex-row items-center ${small ? 'gap-2' : 'gap-4'}`}>
      <Pressable
        onPress={toggleMute}
        hitSlop={6}
        className={`${round} items-center justify-center rounded-full ${muted ? 'bg-secondary' : 'border border-chip bg-white'}`}
      >
        <HugeiconsIcon icon={muted ? MicOff01Icon : Mic01Icon} size={icon} color={colors.ink} strokeWidth={2} />
      </Pressable>

      {canUseCamera ? (
        <Pressable
          onPress={toggleCamera}
          hitSlop={6}
          className={`${round} items-center justify-center rounded-full ${cameraOff ? 'bg-secondary' : 'border border-chip bg-white'}`}
        >
          <HugeiconsIcon
            icon={cameraOff ? VideoOffIcon : Video01Icon}
            size={icon}
            color={colors.ink}
            strokeWidth={2}
          />
        </Pressable>
      ) : null}

      <Pressable
        onPress={hangUp}
        hitSlop={6}
        className={`${round} items-center justify-center rounded-full bg-danger`}
      >
        <HugeiconsIcon icon={CallEnd01Icon} size={icon} color={colors.white} strokeWidth={2} />
      </Pressable>
    </View>
  );
}
