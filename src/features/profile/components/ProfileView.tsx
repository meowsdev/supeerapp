import { Logout03Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, SectionCard } from '@/components/ui';
import { CompanyInfoRow } from '@/features/company/components/CompanyInfoRow';
import { DueCard } from '@/features/payment/components/DueCard';
import { MarketingCard } from '@/features/profile-marketing/components/MarketingCard';
import { SitePagesSection } from '@/features/site-pages/components/SitePagesSection';
import { SupportEntryButton } from '@/features/support/components/SupportEntryButton';
import { SwitchAccountRow } from '@/features/switch-account/components/SwitchAccountRow';
import { useT } from '@/lib/i18n';
import type { Role } from '@/types/role.types';
import type { AppUser } from '@/types/user.types';
import { useMyActivity } from '../hooks/useMyActivity';
import type { useProfileForm } from '../hooks/useProfileForm';
import { ActivityCard } from './ActivityCard';
import { LanguageToggle } from './LanguageToggle';
import { ProfileFacts } from './ProfileFacts';
import { ProfilePhotoPicker } from './complete/ProfilePhotoPicker';
import { OfferingsCard } from './worker/OfferingsCard';
import { WalletCard } from './worker/WalletCard';

/**
 * The profile at rest (owner's screen, 2026-12-31): the photo, the details as facts, what they have done
 * here, and the settings — one panel per part, nothing to type into.
 *
 * Everything below Activity belongs to the app rather than to the drawing: the money, a worker's own two
 * lists, Support, Switch Account, the company and the written pages. They are the ways into features that
 * have no other door on a phone, so they stay under the parts the drawing names.
 */
export function ProfileView({
  user,
  role,
  form,
  onLogOut,
}: {
  user: AppUser;
  role: Role | null;
  form: ReturnType<typeof useProfileForm>;
  onLogOut: () => void;
}) {
  const t = useT();
  const activity = useMyActivity();
  const works = role === 'PARTNER' || role === 'SPECIALIST';

  return (
    <>
      {/* At rest the photo is a picture, not a button: the way in is Edit, up in the header. */}
      <ProfilePhotoPicker photoUrl={user.profilePhoto} name={user.name ?? user.username ?? ''} />

      <ProfileFacts form={form} />

      {/* Where the web keeps it: ৳X Due and Pay Now beside the profile. */}
      {works ? <WalletCard /> : <DueCard />}

      {/* A worker's own two lists: what reaches them, and from where. */}
      {works ? <OfferingsCard /> : null}

      {/* Their public page and what it brought in. A partner's shop window; nobody else has one. */}
      <MarketingCard isPartner={role === 'PARTNER'} />

      <ActivityCard activity={activity.data} loading={activity.isPending} earns={works} />

      <View className="gap-3 rounded-2xl bg-white p-4">
        {/* The way into the Support chat, where the web keeps it on the rail. */}
        <SupportEntryButton />
        <SwitchAccountRow onBecomePartner={() => router.push('/become-partner')} />
        <CompanyInfoRow />
      </View>

      <SitePagesSection />

      <LanguageToggle />

      {/*
        * The drawing heads this card "Language" as well, which is the panel above it copied by mistake:
        * what is in it is the way out of the account.
        */}
      <SectionCard title="Account" icon={Logout03Icon} tone="warm">
        <Button label={t('Log out')} variant="outline" icon={Logout03Icon} onPress={onLogOut} />
      </SectionCard>
    </>
  );
}
