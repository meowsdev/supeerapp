import { useState } from 'react';
import { Share, View } from 'react-native';
import { AppText, Button, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { toast } from '@/lib/toast';
import { shareLinkOf } from '../marketing.types';
import { useProfileMarketing } from '../hooks/useProfileMarketing';
import { DiscoverableSwitch } from './DiscoverableSwitch';
import { MyPageEditor } from './MyPageEditor';
import { VisitNumbers } from './VisitNumbers';

/**
 * The partner's own marketing: the link to their public page, and what it brought in (owner, 2026-12-31).
 *
 * Only a partner has one -- the page is a partner's shop window, and the backend answers nobody else.
 *
 * Sharing is the phone's own sheet (`Share`), which already carries Copy, WhatsApp, Messenger and the rest.
 * No clipboard library was added for a Copy button the share sheet gives for free.
 */
export function MarketingCard({ isPartner }: { isPartner: boolean }) {
  const t = useT();
  const { data, isPending } = useProfileMarketing(isPartner);
  const [isEditing, setIsEditing] = useState(false);

  if (!isPartner) return null;

  const link = data ? shareLinkOf(data.link) : null;

  const share = async () => {
    if (!link) return;
    try {
      await Share.share({ message: link });
    } catch {
      toast.error('Could not open the share sheet');
    }
  };

  return (
    <View className="gap-3 rounded-2xl bg-white p-4">
      <View className="gap-0.5">
        <AppText variant="label">{t('Market your profile')}</AppText>
        <AppText variant="caption">
          {t('Share this link anywhere. Anyone can open it, with no account.')}
        </AppText>
      </View>

      {isPending || !link || !data ? (
        <Skeleton className="h-10 rounded-xl" />
      ) : (
        <View className="gap-3">
          {/* The switch first: whether people can find them at all comes before what the link did. */}
          <DiscoverableSwitch isDiscoverable={data.link.isDiscoverable} />
          <View className="rounded-xl bg-surface px-3 py-2.5">
            <AppText variant="bodyStrong" numberOfLines={1}>
              {link}
            </AppText>
          </View>
          <Button label={t('Share my profile')} onPress={() => void share()} />
          {/* What that link opens is theirs to write: their story, their videos, their work. */}
          <Button variant="outline" label={t('Edit my page')} onPress={() => setIsEditing(true)} />
        </View>
      )}

      <MyPageEditor open={isEditing} onClose={() => setIsEditing(false)} />

      <VisitNumbers stats={data} loading={isPending} />
    </View>
  );
}
