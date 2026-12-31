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
import { useProfileForm } from '../hooks/useProfileForm';
import { PanelIconButton } from './PanelIconButton';
import { ProfileForm } from './ProfileForm';
import { ProfileView } from './ProfileView';

/**
 * The person's own profile (owner's screen, 2026-12-31).
 *
 * **Two readings of the same details, not two screens.** At rest they are facts — label over value in a
 * filled stack (`ProfileFacts`), the number with its middle hidden, and no boxes. **Edit** in the header
 * swaps in `ProfileForm`, which is the very same fields the sign-up asks for and is unchanged: the owner's
 * word is that editing keeps exactly the inputs it has today.
 *
 * The pencil used to sit on the photo's corner and was the only way in. It is now a named button where the
 * drawing puts it, and the photo is a button only while the form is open.
 */
export function ProfileScreen() {
  const t = useT();
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.activeRole);
  const signIn = useAuthStore((state) => state.signIn);
  const signOut = useAuthStore((state) => state.signOut);
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(false);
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
      <Header
        title={editing ? 'Edit profile' : 'Profile'}
        showBack
        align="left"
        right={
          editing ? null : (
            <Button
              label={t('Edit')}
              variant="outline"
              size="xs"
              icon={PencilEdit02Icon}
              onPress={() => setEditing(true)}
            />
          )
        }
      />

      <Refreshable
        onRefresh={async () => {
          signIn(await authService.me());
          await queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
        }}
        contentContainerClassName="gap-6 px-4 pb-8 pt-2"
      >
        {editing ? (
          <ProfileForm
            form={form}
            photoAction={
              <PanelIconButton
                icon={Cancel01Icon}
                label={t('Cancel')}
                onPress={stopEditing}
              />
            }
          />
        ) : (
          <ProfileView form={form} user={user} role={role} onLogOut={() => void logOut()} />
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
