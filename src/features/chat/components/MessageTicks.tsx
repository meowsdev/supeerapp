import { HugeiconsIcon } from '@hugeicons/react-native';
import { Tick02Icon, TickDouble02Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { colors } from '@/theme';
import type { ChatReadPerson } from '@/features/chat/chat.types';
import { splitBySeen } from '@/features/chat/read-state';

/**
 * WhatsApp's ticks on my own messages (owner, 2026-12-10): one tick while
 * nobody has read it, two grey once some of the chat's people have, two blue
 * when all of them have. Who counts is who this person may see at all, so a
 * client never learns whether the office read it.
 */
export function MessageTicks({
  people,
  messageAt,
  senderId,
}: {
  people: ChatReadPerson[];
  messageAt: string;
  senderId: string;
}) {
  const { seen, notSeen } = splitBySeen(people, messageAt, senderId);
  const total = seen.length + notSeen.length;
  if (total === 0) return null;

  return <ReadTicks delivered={seen.length > 0} readByAll={notSeen.length === 0} />;
}

/**
 * The tick glyph itself: one while it has only been sent, two once it has been read, blue when everyone
 * has read it. Drawn here so the chat's bubbles and the Inbox's rows cannot drift into two kinds of tick.
 */
export function ReadTicks({
  delivered,
  readByAll = false,
}: {
  delivered: boolean;
  readByAll?: boolean;
}) {
  return (
    <View className="shrink-0">
      <HugeiconsIcon
        icon={delivered ? TickDouble02Icon : Tick02Icon}
        size={15}
        strokeWidth={2.4}
        color={readByAll ? colors.brandBlue : colors.muted}
      />
    </View>
  );
}
