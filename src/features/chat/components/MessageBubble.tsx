import { Pressable, View } from 'react-native';
import { AppText, RemotePicture, VoiceMessagePlayer } from '@/components/ui';
import { formatTime } from '@/lib/format';
import { isUploadPath } from '@/lib/media-url';
import { openImageViewer } from '@/store/useImageViewerStore';
import type { ChatMessage, ChatReadPerson } from '@/features/chat/chat.types';
import { MessageTicks } from './MessageTicks';

/** WhatsApp gives each person in a group their own name colour, always the same one. */
const NAME_COLORS = ['#1f7aec', '#d6336c', '#e8590c', '#2b8a3e', '#7048e8', '#0c8599'];
const nameColor = (senderId: string) => {
  let hash = 0;
  for (const char of senderId) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return NAME_COLORS[Math.abs(hash) % NAME_COLORS.length];
};

/**
 * One message of an order's chat: words, a photo or a voice message — the
 * same three the web draws. Mine on the right, theirs on the left with the
 * sender's name above it. A photo opens full screen when it is tapped.
 */
export function MessageBubble({
  message,
  isMine,
  roleLabel,
  readState = [],
}: {
  message: ChatMessage;
  isMine: boolean;
  /** What the sender is on this order: Partner, Client, Specialist. */
  roleLabel?: string;
  /** Who is in this chat and how far they have read it: my own ticks. */
  readState?: ChatReadPerson[];
}) {
  const name = message.sender?.displayName || message.sender?.name;
  // Only our own uploads are shown: the backend accepts no other path for these.
  const photo = message.type === 'IMAGE' && isUploadPath(message.fileUrl, 'chat-images');
  const voice = message.type === 'AUDIO' && isUploadPath(message.fileUrl, 'voice-messages');

  return (
    <View
      className={`max-w-[78%] rounded-xl px-3 py-2 ${isMine ? 'self-end bg-secondary' : 'self-start bg-white'}`}
    >
      {!isMine && name ? (
        <View className="mb-0.5 flex-row items-baseline gap-1.5">
          <AppText variant="label" style={{ color: nameColor(message.senderId) }}>
            {name}
          </AppText>
          {roleLabel ? (
            <AppText variant="caption" className="text-muted">
              {roleLabel}
            </AppText>
          ) : null}
        </View>
      ) : null}

      {voice ? <VoiceMessagePlayer fileUrl={message.fileUrl!} isMine={isMine} /> : null}

      {photo ? (
        <Pressable
          onPress={() => openImageViewer(message.fileUrl!)}
          className={message.text ? 'mb-1' : ''}
        >
          <RemotePicture source={message.fileUrl} size={220} height={220} rounded={8} />
        </Pressable>
      ) : null}

      {message.text && !voice ? <AppText variant="body">{message.text}</AppText> : null}

      <View className="mt-0.5 flex-row items-center justify-end gap-1">
        <AppText variant="caption" className="text-muted">
          {formatTime(message.createdAt)}
        </AppText>
        {isMine ? (
          <MessageTicks
            people={readState}
            messageAt={message.createdAt}
            senderId={message.senderId}
          />
        ) : null}
      </View>
    </View>
  );
}
