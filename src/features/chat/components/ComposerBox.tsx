import type { ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Attachment01Icon, Cancel01Icon, Mic01Icon } from '@hugeicons/core-free-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import type { PickedImage } from '@/lib/image-upload';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/** The longest one message can be, as the web's box allows. */
export const MAX_LENGTH = 1000;

/**
 * The white pill of the message box (owner's Figma, 2026-12-31): attach on the left, the photo waiting
 * to be sent, the words, the microphone, and at its right end the round action — call or send — which
 * `ChatComposer` hands in as `action`, because what the chat is for decides which it is. The `+` is the
 * one button outside the pill, and it belongs to `ChatComposer` too.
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
  action,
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
  /** The round button at the right end of the pill: call, or send. */
  action?: ReactNode;
  disabled: boolean;
}) {
  const t = useT();

  return (
    <View className="h-12 min-w-0 flex-1 flex-row items-center gap-2.5 rounded-full bg-white px-3">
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

      {action}
    </View>
  );
}
