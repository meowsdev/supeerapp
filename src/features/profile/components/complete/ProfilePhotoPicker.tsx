import { HugeiconsIcon } from '@hugeicons/react-native';
import { Camera01Icon } from '@hugeicons/core-free-icons';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Avatar, RemotePicture } from '@/components/ui';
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
  /**
   * Who it is, for the letter shown when there is no picture. Given, an empty circle is their initial
   * (the profile at rest); left out it is the camera, which is only an invitation to someone editing.
   */
  name?: string;
};

/**
 * The photo at the top of the form. While the form is open it is a button:
 * tapping it picks a new picture, which uploads and saves itself at once.
 */
export function ProfilePhotoPicker({ photoUrl, onPick, busy = false, action, name }: Props) {
  const circle = (
    <View
      style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2 }}
      className="items-center justify-center overflow-hidden bg-white"
    >
      {photoUrl ? (
        <RemotePicture source={photoUrl} size={SIZE} rounded={SIZE / 2} />
      ) : name ? (
        <Avatar name={name} size={SIZE} seed={name} />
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
