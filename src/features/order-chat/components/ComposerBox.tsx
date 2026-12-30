import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  Add01Icon,
  Attachment01Icon,
  Cancel01Icon,
  Mic01Icon,
} from '@hugeicons/core-free-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import type { PickedImage } from '@/lib/image-upload';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/** The longest one message can be, as the web's box allows. */
export const MAX_LENGTH = 1000;

/**
 * The white pill of the message box: the + , the photo waiting to be sent,
 * the words, attach and the microphone. The send or call button beside it
 * belongs to `ChatComposer`, which owns what the box is for.
 */
export function ComposerBox({
  text,
  onText,
  onSubmit,
  photo,
  onPickPhoto,
  onClearPhoto,
  sendingPhoto,
  canAttach,
  onMic,
  onPlus,
  disabled,
}: {
  text: string;
  onText: (value: string) => void;
  onSubmit: () => void;
  photo: PickedImage | null;
  onPickPhoto: () => void;
  onClearPhoto: () => void;
  sendingPhoto: boolean;
  canAttach: boolean;
  /** Left out where voice messages are not possible. */
  onMic?: () => void;
  onPlus?: () => void;
  disabled: boolean;
}) {
  const t = useT();

  return (
    <View className="h-12 min-w-0 flex-1 flex-row items-center gap-2 rounded-full bg-white px-3">
      <Pressable onPress={onPlus} hitSlop={8} disabled={!onPlus}>
        <HugeiconsIcon
          icon={Add01Icon}
          size={22}
          color={onPlus ? colors.ink : colors.faint}
          strokeWidth={2}
        />
      </Pressable>

      {photo ? (
        <View className="size-9">
          <Image
            source={{ uri: photo.uri }}
            style={{ width: 36, height: 36, borderRadius: 8 }}
            contentFit="cover"
          />
          <Pressable
            onPress={onClearPhoto}
            hitSlop={8}
            className="absolute -right-1.5 -top-1.5 size-[18px] items-center justify-center rounded-full bg-ink"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={11} color={colors.white} strokeWidth={3} />
          </Pressable>
        </View>
      ) : null}

      <TextInput
        value={text}
        onChangeText={onText}
        editable={!disabled}
        maxLength={MAX_LENGTH}
        placeholder={t(photo ? 'Write something with the photo' : 'Type a message')}
        placeholderTextColor={colors.muted}
        onSubmitEditing={onSubmit}
        returnKeyType="send"
        className="type-body min-w-0 flex-1 text-ink"
      />

      {sendingPhoto ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : photo ? null : (
        <Pressable onPress={onPickPhoto} hitSlop={8} disabled={!canAttach}>
          <HugeiconsIcon
            icon={Attachment01Icon}
            size={22}
            color={canAttach ? colors.ink : colors.faint}
            strokeWidth={2}
          />
        </Pressable>
      )}

      {onMic && !photo ? (
        <Pressable onPress={onMic} hitSlop={8} disabled={disabled}>
          <HugeiconsIcon
            icon={Mic01Icon}
            size={22}
            color={disabled ? colors.faint : colors.ink}
            strokeWidth={2}
          />
        </Pressable>
      ) : null}
    </View>
  );
}
