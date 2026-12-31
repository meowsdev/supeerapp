import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Add01Icon, CallIcon, SentIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useVoiceRecorder, type RecordedVoice } from '@/hooks/useVoiceRecorder';
import type { PickedImage } from '@/lib/image-upload';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { ComposerBox } from './ComposerBox';
import { VoiceRecordBar } from './VoiceRecordBar';

type Props = {
  onSend: (text: string) => void;
  /** Opens the picker and gives back the photo, or null if they backed out. */
  onPickPhoto?: () => Promise<PickedImage | null>;
  onSendPhoto?: (photo: PickedImage, caption: string) => void;
  sendingPhoto?: boolean;
  /** Given: the microphone records a voice message and hands it here. */
  onSendVoice?: (voice: RecordedVoice) => void;
  sendingVoice?: boolean;
  /** Why the last thing tried did not work: no permission, the picture refused, the call refused. */
  notice?: string | null;
  /** Starts (or joins) the call of this chat. Left out where calls are not possible. */
  onCall?: () => void;
  calling?: boolean;
  sending?: boolean;
  disabled?: boolean;
  onPlus?: () => void;
};

/**
 * The message box at the bottom of every chat, for every role — master-web's
 * `OrderChatComposer`, the same five things, laid out as the owner's Figma has
 * them (2026-12-31): one white pill holding attach, the words, the microphone
 * and the round call (nothing typed) or send, with the `+` that holds the
 * chat's own actions as the one button outside it, on the right.
 *
 * A picked photo waits in the box as a small thumbnail until it is sent, with
 * whatever is typed as its caption. The microphone turns the whole box into
 * the recording bar: bin, the running count, send.
 */
export function ChatComposer({
  onSend,
  onPickPhoto,
  onSendPhoto,
  sendingPhoto = false,
  onSendVoice,
  sendingVoice = false,
  notice,
  onCall,
  calling = false,
  sending = false,
  disabled = false,
  onPlus,
}: Props) {
  const t = useT();
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<PickedImage | null>(null);
  const voice = useVoiceRecorder((recorded) => onSendVoice?.(recorded));

  const busyWithVoice = voice.isRecording || sendingVoice;
  const canAttach = Boolean(onPickPhoto) && !sendingPhoto && !disabled;
  const ready = photo ? !sendingPhoto && !disabled : text.trim().length > 0 && !sending && !disabled;

  const pick = () => {
    if (!canAttach) return;
    void onPickPhoto!().then((picked) => picked && setPhoto(picked));
  };

  const submit = () => {
    if (!ready) return;
    if (photo) {
      onSendPhoto?.(photo, text.trim());
      setPhoto(null);
    } else {
      onSend(text.trim());
    }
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
        {busyWithVoice ? (
          <VoiceRecordBar
            recording={voice.isRecording}
            seconds={voice.seconds}
            onCancel={voice.cancel}
            onSend={voice.finish}
          />
        ) : (
          <ComposerBox
            text={text}
            onText={setText}
            onSubmit={submit}
            photo={photo}
            onPickPhoto={pick}
            onClearPhoto={() => setPhoto(null)}
            sendingPhoto={sendingPhoto}
            canAttach={canAttach}
            onMic={onSendVoice ? () => void voice.start() : undefined}
            action={
              onCall && !ready ? (
                <Pressable
                  onPress={onCall}
                  disabled={calling}
                  hitSlop={8}
                  className="size-8 items-center justify-center rounded-full bg-ink"
                >
                  <HugeiconsIcon
                    icon={CallIcon}
                    size={20}
                    color={calling ? colors.faint : colors.white}
                    strokeWidth={2}
                  />
                </Pressable>
              ) : (
                <Pressable
                  onPress={submit}
                  disabled={!ready}
                  hitSlop={8}
                  className={`size-8 items-center justify-center rounded-full ${ready ? 'bg-primary' : 'bg-field'}`}
                >
                  <HugeiconsIcon
                    icon={SentIcon}
                    size={20}
                    color={ready ? colors.white : colors.faint}
                    strokeWidth={2}
                  />
                </Pressable>
              )
            }
            disabled={disabled}
          />
        )}

        {/* The chat's own actions, the one button outside the pill. While a voice
            message is in hand the record bar is the whole row and carries its own. */}
        {onPlus && !busyWithVoice ? (
          <Pressable
            onPress={onPlus}
            hitSlop={8}
            className="size-10 items-center justify-center rounded-full bg-white"
          >
            <HugeiconsIcon icon={Add01Icon} size={22} color={colors.ink} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
