import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Add01Icon, Attachment01Icon, CallIcon, SentIcon } from '@hugeicons/core-free-icons';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/**
 * The message box at the bottom of an order's chat: the + that will hold
 * every order action, the paperclip that sends a photo, the text itself, and
 * call or send. The order actions arrive with their own panels.
 *
 * Call sits where send does and gives way to it: nothing is typed, so the
 * button calls; type a word and it becomes send, as on the web.
 */
export function ChatComposer({
  onSend,
  onAttach,
  attaching = false,
  notice,
  onCall,
  calling = false,
  sending = false,
  disabled = false,
  onPlus,
}: {
  onSend: (text: string) => void;
  /** Sends a picture from the library, with whatever is typed as its caption. */
  onAttach?: (caption: string) => void;
  attaching?: boolean;
  /** Why the last thing tried did not work: no permission, the picture refused, the call refused. */
  notice?: string | null;
  /** Starts (or joins) the call of this order. Left out where calls are not possible. */
  onCall?: () => void;
  calling?: boolean;
  sending?: boolean;
  disabled?: boolean;
  onPlus?: () => void;
}) {
  const t = useT();
  const [text, setText] = useState('');
  const ready = text.trim().length > 0 && !sending && !disabled;
  const canAttach = Boolean(onAttach) && !attaching && !disabled;

  const send = () => {
    if (!ready) return;
    onSend(text.trim());
    setText('');
  };

  const attach = () => {
    if (!canAttach) return;
    onAttach!(text.trim());
    setText('');
  };

  return (
    <View className="px-3 py-2">
      {notice ? (
        <AppText variant="caption" className="mb-1 px-3 text-danger">
          {t(notice)}
        </AppText>
      ) : null}

      <View className="flex-row items-center gap-2">
        <View className="h-12 min-w-0 flex-1 flex-row items-center gap-2 rounded-full bg-white px-3">
          <Pressable onPress={onPlus} hitSlop={8} disabled={!onPlus}>
            <HugeiconsIcon
              icon={Add01Icon}
              size={22}
              color={onPlus ? colors.ink : colors.faint}
              strokeWidth={2}
            />
          </Pressable>

          <TextInput
            value={text}
            onChangeText={setText}
            editable={!disabled}
            placeholder={t('Type a message')}
            placeholderTextColor={colors.muted}
            onSubmitEditing={send}
            returnKeyType="send"
            className="type-body min-w-0 flex-1 text-ink"
          />

          {attaching ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Pressable onPress={attach} hitSlop={8} disabled={!canAttach}>
              <HugeiconsIcon
                icon={Attachment01Icon}
                size={22}
                color={canAttach ? colors.ink : colors.faint}
                strokeWidth={2}
              />
            </Pressable>
          )}
        </View>

        {onCall && !ready ? (
          <Pressable
            onPress={onCall}
            disabled={calling}
            hitSlop={8}
            className="size-12 items-center justify-center rounded-full bg-ink"
          >
            <HugeiconsIcon
              icon={CallIcon}
              size={22}
              color={calling ? colors.faint : colors.white}
              strokeWidth={2}
            />
          </Pressable>
        ) : (
          <Pressable
            onPress={send}
            disabled={!ready}
            hitSlop={8}
            className={`size-12 items-center justify-center rounded-full ${ready ? 'bg-primary' : 'bg-white'}`}
          >
            <HugeiconsIcon
              icon={SentIcon}
              size={22}
              color={ready ? colors.white : colors.faint}
              strokeWidth={2}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}
