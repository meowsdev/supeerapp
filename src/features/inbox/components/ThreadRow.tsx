import { Pressable, View } from 'react-native';
import { AppText, Avatar, UnreadBadge, stackedCorners } from '@/components/ui';
import type { RowPlace } from '@/components/ui';
import { ReadTicks } from '@/features/chat/components/MessageTicks';
import { useT } from '@/lib/i18n';
import { formatTime } from '@/lib/format';
import type { InboxThread } from '../inbox.types';

/** What the last message was, in one line: a photo and a voice message have no words of their own. */
function preview(thread: InboxThread, t: (text: string) => string): string {
  const message = thread.lastMessage;
  if (!message) return t('No messages yet');
  if (message.type === 'IMAGE') return t('Photo');
  if (message.type === 'AUDIO') return t('Voice message');
  if (message.type === 'FILE') return t('File');
  return message.text?.trim() || t('Message');
}

/** One of my own threads: who it is with, what was said last, and how many I have not read. */
export function ThreadRow({
  thread,
  who,
  viewerId,
  place = 'only',
  onPress,
}: {
  thread: InboxThread;
  who: { id: string; name: string; photoUrl: string | null };
  viewerId?: string;
  /** Which corners this row rounds. The list says, not the row. */
  place?: RowPlace;
  onPress: () => void;
}) {
  const t = useT();
  const isMine = thread.lastMessage?.senderId === viewerId;

  return (
    <Pressable
      onPress={onPress}
      className={`h-[92px] flex-row items-center gap-[14px] bg-white px-[10px] ${stackedCorners(place)}`}
    >
      <Avatar name={who.name} photoUrl={who.photoUrl} seed={who.id} size={64} />

      <View className="min-w-0 flex-1 gap-1">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {who.name}
        </AppText>
        <View className="flex-row items-center gap-1.5">
          {/* My own last message carries its ticks, as the mockup's rows do. */}
          {isMine ? <ReadTicks delivered={thread.lastMessage?.isRead ?? false} /> : null}
          <AppText variant="caption" numberOfLines={1} className="min-w-0 flex-1 text-muted">
            {isMine ? `${t('You')}: ${preview(thread, t)}` : preview(thread, t)}
          </AppText>
        </View>
      </View>

      <View className="items-end gap-1">
        <AppText variant="caption" className="text-muted">
          {thread.lastMessage ? formatTime(thread.lastMessage.createdAt) : ''}
        </AppText>
        {thread.unreadCount > 0 ? <UnreadBadge count={thread.unreadCount} floating={false} /> : null}
      </View>
    </Pressable>
  );
}
