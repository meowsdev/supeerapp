import { Cancel01Icon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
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
import { useMyActivity } from '../hooks/useMyActivity';
import { useProfileForm } from '../hooks/useProfileForm';
import { ActivityCard } from './ActivityCard';
import { LanguageToggle } from './LanguageToggle';
import { PhotoActionButton } from './PhotoActionButton';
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

  const [editing, setEditing] = useState(false);
  const activity = useMyActivity();
  const form = useProfileForm(() => setEditing(false), !editing);

  /** Leaving the edit drops whatever was typed, so the next one starts clean. */
  function stopEditing() {
    form.reset();
    setEditing(false);
  }

  if (!user) {
    return (
      <Screen padded={false} background="bg-field">
        <Header title="Profile" showBack />
        <EmptyState
          title="You are not signed in"
          hint="Sign in to see your profile."
          actionLabel="Sign in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} background="bg-field">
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
            <PhotoActionButton
              icon={editing ? Cancel01Icon : PencilEdit02Icon}
              label={t(editing ? 'Cancel' : 'Edit profile')}
              onPress={() => (editing ? stopEditing() : setEditing(true))}
            />
          }
        />

        {editing ? null : (
          <>
            {/* Where the web keeps it: ৳X Due and Pay Now beside the profile. */}
            <DueCard />

            <ActivityCard
              activity={activity.data}
              loading={activity.isPending}
              earns={role === 'PARTNER' || role === 'SPECIALIST'}
            />

            <View className="gap-4 rounded-2xl bg-white p-4">
              {/* The way into the Support chat, where the web keeps it on the rail. */}
              <SupportEntryButton />
              <LanguageToggle />
              <Button label={t('Log out')} variant="outline" onPress={() => void signOut()} />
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
