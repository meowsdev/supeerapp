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
  /** The same fields, locked: what the profile shows before Edit is pressed. */
  readOnly?: boolean;
  /** Sits on the photo's corner: the pencil that starts editing, or the ✕ that stops. */
  photoAction?: React.ReactNode;
};

/**
 * The person's details, in one place. Complete profile and Edit profile are
 * the same fields in the same order, so nothing moves between the screen that
 * asks for them and the screen that shows them back.
 */
export function ProfileForm({ form, readOnly = false, photoAction }: Props) {
  const t = useT();
  const photo = useProfilePhoto();

  return (
    <>
      <ProfilePhotoPicker
        photoUrl={form.user?.profilePhoto}
        onPick={readOnly ? undefined : photo.pick}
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
        readOnly={readOnly}
      />

      <AddressCard
        districtId={form.values.districtId}
        onDistrict={form.set.pickDistrict}
        upazilaId={form.values.upazilaId}
        onUpazila={form.set.setUpazilaId}
        address={form.values.address}
        onAddress={form.set.setAddress}
        readOnly={readOnly}
      />

      {form.error && !readOnly ? (
        <View>
          <AppText variant="caption" className="text-danger">
            {form.error}
          </AppText>
        </View>
      ) : null}
    </>
  );
}
