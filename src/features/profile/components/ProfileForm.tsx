import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useProfilePhoto } from '../hooks/useProfilePhoto';
import { AddressCard } from './complete/AddressCard';
import { PersonalCard } from './complete/PersonalCard';
import { ProfilePhotoPicker } from './complete/ProfilePhotoPicker';
import type { useProfileForm } from '../hooks/useProfileForm';

type Props = {
  form: ReturnType<typeof useProfileForm>;
  /** Sits on the photo's corner: the ✕ that leaves the edit. */
  photoAction?: React.ReactNode;
};

/**
 * The person's details being **filled in**: Complete profile and Edit profile are the same fields in the
 * same order, so nothing moves between the screen that asks for them and the screen that changes them.
 *
 * The profile at rest is not this (owner, 2026-12-31): it is `ProfileFacts`, which shows the same labels
 * as plain values. A locked copy of this form used to stand in for it, and it read as a form nobody could
 * fill in — so nothing here is ever disabled any more.
 */
export function ProfileForm({ form, photoAction }: Props) {
  const t = useT();
  const photo = useProfilePhoto();

  return (
    <>
      <ProfilePhotoPicker
        photoUrl={form.user?.profilePhoto}
        onPick={photo.pick}
        busy={photo.busy}
        action={photoAction}
      />

      {photo.error ? (
        <View className="-mt-4">
          <AppText variant="caption" className="text-center text-danger">
            {t(photo.error)}
          </AppText>
        </View>
      ) : null}

      <PersonalCard
        name={form.values.name}
        onName={form.set.setName}
        username={form.values.username}
        onUsername={form.set.setUsername}
        usernameState={form.usernameState}
        phone={form.user?.mobileNumber ?? ''}
      />

      <AddressCard
        districtId={form.values.districtId}
        onDistrict={form.set.pickDistrict}
        upazilaId={form.values.upazilaId}
        onUpazila={form.set.setUpazilaId}
        address={form.values.address}
        onAddress={form.set.setAddress}
      />

      {form.error ? (
        <View>
          <AppText variant="caption" className="text-danger">
            {form.error}
          </AppText>
        </View>
      ) : null}
    </>
  );
}
