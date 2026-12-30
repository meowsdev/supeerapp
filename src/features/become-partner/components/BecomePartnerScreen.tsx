import { View } from 'react-native';
import { Header, Refreshable, Screen } from '@/components/layout';
import { AppText, Button, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useBecomePartner } from '../hooks/useBecomePartner';

/** What each state of the application says, in one line each. */
const STATE: Record<string, { lead: string; body: string }> = {
  PENDING: {
    lead: 'Your verification is being checked',
    body: 'The office looks at it and tells you here. You can switch to the partner side once it is approved.',
  },
  APPROVED: {
    lead: 'You are a verified partner',
    body: 'Use Switch Account in your profile to work on the partner side.',
  },
  REJECTED: {
    lead: 'The verification was not approved',
    body: 'Message Support and they will tell you what is missing.',
  },
};

/**
 * Becoming a partner on the same number. Starting is one press, and the rest
 * of the verification — the papers, the photo, the areas — is filled in on
 * the website; this screen is where the application stands.
 */
export function BecomePartnerScreen() {
  const t = useT();
  const { mine, isLoading, start } = useBecomePartner();
  const status = mine?.kyc?.status;

  return (
    <Screen padded={false} background="bg-field">
      <Header title="Become a Partner" showBack />

      <Refreshable onRefresh={async () => undefined} contentContainerClassName="gap-3 px-4 pb-10 pt-2">
        {isLoading ? (
          <Skeleton className="h-28 w-full rounded-2xl" />
        ) : status ? (
          <View className="gap-2 rounded-2xl bg-white p-4">
            <AppText variant="heading">{t(STATE[status].lead)}</AppText>
            <AppText variant="body" className="text-muted">
              {t(STATE[status].body)}
            </AppText>
            {mine?.kyc?.rejectionReason ? (
              <AppText variant="caption" className="text-danger">
                {mine.kyc.rejectionReason}
              </AppText>
            ) : null}
          </View>
        ) : (
          <View className="gap-3 rounded-2xl bg-white p-4">
            <AppText variant="heading">{t('Work with us as a partner')}</AppText>
            <AppText variant="body" className="text-muted">
              {t(
                'Your number keeps both sides: you order as a client and work as a partner. Start here, then the office checks your papers.'
              )}
            </AppText>
            <Button
              label={t('Start the application')}
              loading={start.isPending}
              onPress={() => start.mutate()}
            />
          </View>
        )}

        <AppText variant="caption" className="text-muted">
          {t('The papers, your photo and your work areas are filled in on the website.')}
        </AppText>
      </Refreshable>
    </Screen>
  );
}
