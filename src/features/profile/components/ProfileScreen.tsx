import { Cancel01Icon, PencilEdit02Icon, UserIcon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Header, Refreshable, Screen } from '@/components/layout';
import { Button, EmptyState } from '@/components/ui';
import { queryKeys } from '@/constants/query-keys';
import { authService } from '@/features/auth/auth.service';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { DueCard } from '@/features/payment/components/DueCard';
import { SupportEntryButton } from '@/features/support/components/SupportEntryButton';
import { SwitchAccountRow } from '@/features/switch-account/components/SwitchAccountRow';
import { SitePagesSection } from '@/features/site-pages/components/SitePagesSection';
import { CompanyInfoRow } from '@/features/company/components/CompanyInfoRow';
import { MarketingCard } from '@/features/profile-marketing/components/MarketingCard';
import { useMyActivity } from '../hooks/useMyActivity';
import { useProfileForm } from '../hooks/useProfileForm';
import { ActivityCard } from './ActivityCard';
import { OfferingsCard } from './worker/OfferingsCard';
import { WalletCard } from './worker/WalletCard';
import { LanguageToggle } from './LanguageToggle';
import { PanelIconButton } from './PanelIconButton';
import { ProfileForm } from './ProfileForm';

/**
 * The person's own profile, the way the web's panel has it: their details
 * read-only, what they have done here, and the two settings the app has. The
 * pencil on the photo turns the same fields into the form that saves them.
 */
export function ProfileScreen() {
  const t = useT();
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.activeRole);
  const signIn = useAuthStore((state) => state.signIn);
  const signOut = useAuthStore((state) => state.signOut);
  const queryClient = useQueryClient();

  const works = role === 'PARTNER' || role === 'SPECIALIST';

  const [editing, setEditing] = useState(false);
  const activity = useMyActivity();
  const form = useProfileForm(() => setEditing(false), !editing);

  /** Leaving the edit drops whatever was typed, so the next one starts clean. */
  function stopEditing() {
    form.reset();
    setEditing(false);
  }

  /*
   * Logging out puts them back where the app starts: the catalog. Staying on
   * a profile that is no longer anybody's would leave them looking at their
   * own empty screen (owner, 2026-12-30).
   */
  async function logOut() {
    await signOut();
    router.replace('/(tabs)');
  }

  if (!user) {
    return (
      <Screen padded={false}>
        <Header title="Profile" showBack />
        <EmptyState
          icon={UserIcon}
          title="You are not signed in"
          hint="Sign in to see your profile, your orders and what you owe."
          actionLabel="Sign in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <Header title={editing ? 'Edit profile' : 'Profile'} showBack />

      <Refreshable
        onRefresh={async () => {
          signIn(await authService.me());
          await queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
        }}
        contentContainerClassName="gap-6 px-4 pb-8 pt-2"
      >
        <ProfileForm
          form={form}
          readOnly={!editing}
          photoAction={
            <PanelIconButton
              icon={editing ? Cancel01Icon : PencilEdit02Icon}
              label={t(editing ? 'Cancel' : 'Edit profile')}
              onPress={() => (editing ? stopEditing() : setEditing(true))}
            />
          }
        />

        {editing ? null : (
          <>
            {/* Where the web keeps it: ৳X Due and Pay Now beside the profile. */}
            {works ? <WalletCard /> : <DueCard />}

            {/* A worker's own two lists: what reaches them, and from where. */}
            {works ? <OfferingsCard /> : null}

            {/* Their public page and what it brought in. A partner's shop window; nobody else has one. */}
            <MarketingCard isPartner={role === 'PARTNER'} />

            <ActivityCard
              activity={activity.data}
              loading={activity.isPending}
              earns={works}
            />

            <View className="gap-3 rounded-2xl bg-white p-4">
              {/* The way into the Support chat, where the web keeps it on the rail. */}
              <SupportEntryButton />
              <SwitchAccountRow onBecomePartner={() => router.push('/become-partner')} />
              <CompanyInfoRow />
            </View>

            <SitePagesSection />

            <View className="gap-4 rounded-2xl bg-white p-4">
              <LanguageToggle />
              <Button label={t('Log out')} variant="outline" onPress={() => void logOut()} />
            </View>
          </>
        )}
      </Refreshable>

      {editing ? (
        <View className="flex-row gap-3 border-t border-line bg-white px-4 pb-6 pt-4">
          <Button
            label={t('Cancel')}
            variant="outline"
            size="lg"
            onPress={stopEditing}
            className="flex-1"
          />
          <Button
            label={t('Save')}
            variant="warm"
            size="lg"
            disabled={!form.ready}
            loading={form.save.isPending}
            onPress={() => form.save.mutate()}
            className="flex-1"
          />
        </View>
      ) : null}
    </Screen>
  );
}
