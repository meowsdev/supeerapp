import { CustomerSupportIcon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { SettingRow, UnreadBadge } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useSupportUnread } from '../hooks/useSupportChat';

/**
 * The way into the Support chat, where the web keeps it on the rail: one row,
 * with the count of what Support has written and nobody has read yet.
 */
export function SupportEntryButton() {
  const unread = useSupportUnread(useIsSignedIn());

  return (
    <SettingRow
      icon={CustomerSupportIcon}
      title="Support"
      hint="Message or call the office"
      right={unread > 0 ? <UnreadBadge count={unread} floating={false} /> : null}
      onPress={() => router.push('/support')}
    />
  );
}
