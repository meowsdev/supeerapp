import { View } from 'react-native';
import { AppText, RemotePicture } from '@/components/ui';
import { formatTime } from '@/lib/format';
import type { ChatMessage } from '../order-chat.types';

/** WhatsApp gives each person in a group their own name colour, always the same one. */
const NAME_COLORS = ['#1f7aec', '#d6336c', '#e8590c', '#2b8a3e', '#7048e8', '#0c8599'];
const nameColor = (senderId: string) => {
  let hash = 0;
  for (const char of senderId) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return NAME_COLORS[Math.abs(hash) % NAME_COLORS.length];
};

/**
 * A typed message or a photo: mine on the right, theirs on the left with the
 * sender's name above it, as on the web.
 */
export function MessageBubble({
  message,
  isMine,
  roleLabel,
}: {
  message: ChatMessage;
  isMine: boolean;
  /** What the sender is on this order: Partner, Client, Specialist. */
  roleLabel?: string;
}) {
  const name = message.sender?.displayName || message.sender?.name;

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

      {message.type === 'IMAGE' && message.fileUrl ? (
        <View className={message.text ? 'mb-1' : ''}>
          <RemotePicture source={message.fileUrl} size={220} height={220} rounded={8} />
        </View>
      ) : null}

      {message.text ? <AppText variant="body">{message.text}</AppText> : null}

      <AppText variant="caption" className="mt-0.5 text-right text-muted">
        {formatTime(message.createdAt)}
      </AppText>
    </View>
  );
}
