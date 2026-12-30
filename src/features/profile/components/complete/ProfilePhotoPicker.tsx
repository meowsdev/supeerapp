import { HugeiconsIcon } from '@hugeicons/react-native';
import { Camera01Icon } from '@hugeicons/core-free-icons';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { RemotePicture } from '@/components/ui';
import { colors } from '@/theme';

const SIZE = 112;

type Props = {
  photoUrl?: string | null;
  /** Opens the picker. Left out while the profile is only being looked at. */
  onPick?: () => void;
  /** The picked photo is on its way up. */
  busy?: boolean;
  /** Pinned to the circle's lower-right corner: the pencil, or the ✕ that leaves the edit. */
  action?: React.ReactNode;
};

/**
 * The photo at the top of the form. While the form is open it is a button:
 * tapping it picks a new picture, which uploads and saves itself at once.
 */
export function ProfilePhotoPicker({ photoUrl, onPick, busy = false, action }: Props) {
  const circle = (
    <View
      style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2 }}
      className="items-center justify-center overflow-hidden bg-white"
    >
      {photoUrl ? (
        <RemotePicture source={photoUrl} size={SIZE} rounded={SIZE / 2} />
      ) : (
        <HugeiconsIcon icon={Camera01Icon} size={40} color={colors.muted} strokeWidth={1.7} />
      )}

      {busy ? (
        <View className="absolute inset-0 items-center justify-center bg-white/70">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : null}
    </View>
  );

  return (
    <View className="items-center">
      <View>
        {onPick ? (
          <Pressable
            onPress={onPick}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Change photo"
          >
            {circle}
          </Pressable>
        ) : (
          circle
        )}

        {action ? (
          <View className="absolute inset-0 items-end justify-end" pointerEvents="box-none">
            {action}
          </View>
        ) : null}
      </View>
    </View>
  );
}
