import { HugeiconsIcon } from '@hugeicons/react-native';
import { CustomerSupportIcon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, UnreadBadge } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useSupportUnread } from '../hooks/useSupportChat';

/**
 * The way into the Support chat, where the web keeps it on the rail: one row,
 * with the count of what Support has written and nobody has read yet.
 */
export function SupportEntryButton() {
  const t = useT();
  const unread = useSupportUnread(useIsSignedIn());

  return (
    <Pressable
      onPress={() => router.push('/support')}
      className="flex-row items-center gap-3 rounded-xl bg-surface px-3 py-3.5"
    >
      <HugeiconsIcon icon={CustomerSupportIcon} size={20} color={colors.ink} strokeWidth={2} />
      <View className="min-w-0 flex-1">
        <AppText variant="bodyStrong">{t('Support')}</AppText>
        <AppText variant="caption" className="text-muted">
          {t('Message or call the office')}
        </AppText>
      </View>
      {unread > 0 ? <UnreadBadge count={unread} floating={false} /> : null}
    </Pressable>
  );
}
