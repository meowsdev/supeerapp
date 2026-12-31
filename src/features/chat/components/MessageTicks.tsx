import { HugeiconsIcon } from '@hugeicons/react-native';
import { Tick02Icon, TickDouble02Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { colors } from '@/theme';
import type { ChatReadPerson } from '../order-chat.types';
import { splitBySeen } from '../read-state';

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

  const readBySome = seen.length > 0;
  const readByAll = notSeen.length === 0;

  return (
    <View className="shrink-0">
      <HugeiconsIcon
        icon={readBySome ? TickDouble02Icon : Tick02Icon}
        size={15}
        strokeWidth={2.4}
        color={readByAll ? colors.brandBlue : colors.muted}
      />
    </View>
  );
}
