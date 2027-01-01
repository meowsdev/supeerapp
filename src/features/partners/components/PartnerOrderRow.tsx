import { View } from 'react-native';
import { AppText, Avatar, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { usePartnerPage } from '../hooks/usePartners';
import { pageName } from '../partner-page.types';

/**
 * Who this order is going to, said once at the top of the form (owner, 2027-01-01). It is shown on both
 * ways in — a package of theirs, or a custom request — so nobody confirms an order without seeing whose
 * name is on it. Nothing else about either form changes.
 */
export function PartnerOrderRow({ partnerUserId }: { partnerUserId: string }) {
  const t = useT();
  const { data: partner } = usePartnerPage(partnerUserId);

  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-white p-3">
      {partner ? (
        <>
          <Avatar
            name={pageName(partner)}
            photoUrl={partner.profilePhoto}
            seed={partner.userId}
            size={44}
          />
          <View className="min-w-0 flex-1">
            <AppText variant="caption" className="text-muted">
              {t('Your partner for this order')}
            </AppText>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {pageName(partner)}
            </AppText>
          </View>
        </>
      ) : (
        <Skeleton className="h-11 w-full rounded-xl" />
      )}
    </View>
  );
}
