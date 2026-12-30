import { Pressable, View } from 'react-native';
import { AppText, Avatar } from '@/components/ui';
import { formatShortDateTime } from '@/lib/format';
import type { AppNotification } from '../notifications.types';

type Props = {
  item: AppNotification;
  onPress: (item: AppNotification) => void;
  /** The row being checked, so a second tap does not open the same thing twice. */
  busy?: boolean;
};

/** One line of news: what happened, the detail under it, and when. */
export function NotificationRow({ item, onPress, busy = false }: Props) {
  const code = item.order?.referenceCode;
  const unread = !item.readAt;

  return (
    <Pressable
      onPress={() => onPress(item)}
      disabled={busy}
      className={`flex-row items-start gap-3 px-3 py-3 ${unread ? 'bg-secondary/25' : 'bg-white'}`}
    >
      <Avatar name={code ?? 'Supeer'} seed={item.id} size={44} />

      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-start gap-2">
          <AppText
            variant={unread ? 'bodyStrong' : 'body'}
            numberOfLines={2}
            className="min-w-0 flex-1"
          >
            {item.title}
          </AppText>
          {unread ? <View className="mt-1.5 size-2 rounded-full bg-primary" /> : null}
        </View>

        {item.body ? (
          <AppText variant="caption" numberOfLines={2}>
            {item.body}
          </AppText>
        ) : null}

        <AppText variant="caption" className="text-faint">
          {code ? `#${code} · ` : ''}
          {formatShortDateTime(item.createdAt)}
        </AppText>
      </View>
    </Pressable>
  );
}
