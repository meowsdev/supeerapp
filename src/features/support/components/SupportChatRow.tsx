import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, RemotePicture, Skeleton, UnreadBadge, stackedCorners } from '@/components/ui';
import type { RowPlace } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { formatTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useSupportIdentity } from '../hooks/useSupportIdentity';
import { useMyThreadSummary } from '../hooks/useSupportChat';
import type { MySupportThread } from '../support.types';

const AVATAR = 64;

/** What Support said last, in one line. A photo, a voice message and a file have no words of their own. */
function lastLine(
  thread: MySupportThread | undefined,
  tagline: string,
  t: (text: string) => string
): string {
  const message = thread?.lastMessage;
  if (!message) return tagline;
  if (message.type === 'IMAGE') return t('Photo');
  if (message.type === 'AUDIO') return t('Voice message');
  if (message.type === 'FILE') return t('File');
  if (message.type === 'CALL') return t('Call');
  return message.text?.trim() || tagline;
}

/**
 * The office as a chat of its own, pinned above the services — where the web
 * pins it at the top of the same list (`ServiceList` + `SupportChatRow`,
 * owner 2026-12-31). It is outside the search and the chips, so it is on top
 * whatever is being filtered.
 *
 * A guest sees it too: what Support calls itself comes from the company
 * profile, which is open to everyone. They have no thread, so there is no
 * time and no unread count, and the login is asked for at the message they
 * try to write — never at the row.
 */
export function SupportChatRow({ place = 'first' }: { place?: RowPlace }) {
  const t = useT();
  const signedIn = useIsSignedIn();
  const { identity, isLoading } = useSupportIdentity();
  const thread = useMyThreadSummary(signedIn);

  const unread = thread?.unreadCount ?? 0;
  const last = thread?.lastMessage ?? null;

  return (
    <Pressable
      onPress={() => router.push('/support')}
      className={`h-[92px] flex-row items-center gap-[14px] bg-white px-[10px] ${stackedCorners(place)}`}
    >
      <RemotePicture source={identity.logoUrl} size={AVATAR} />

      <View className="min-w-0 flex-1 gap-1">
        {isLoading && !identity.name ? (
          <Skeleton className="h-[16px] w-[150px] rounded-[4px]" />
        ) : (
          <AppText variant="heading" numberOfLines={1}>
            {identity.name}
          </AppText>
        )}

        {isLoading && !identity.tagline && !last ? (
          <Skeleton className="h-[12px] w-[190px] rounded-[4px]" />
        ) : (
          <AppText variant="body" numberOfLines={1} className="text-muted">
            {lastLine(thread, identity.tagline, t)}
          </AppText>
        )}
      </View>

      <View className="items-end gap-1.5">
        {last ? (
          <AppText variant="caption" className="text-muted">
            {formatTime(last.createdAt)}
          </AppText>
        ) : null}
        {unread > 0 ? <UnreadBadge count={unread} floating={false} /> : null}
      </View>
    </Pressable>
  );
}
