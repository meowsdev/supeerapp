import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Header, Refreshable, Screen } from '@/components/layout';
import { Button } from '@/components/ui';
import { authService } from '@/features/auth/auth.service';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileForm } from '../hooks/useProfileForm';
import { ProfileForm } from './ProfileForm';

/**
 * Asked for once, right after the first sign-in: the few things an order
 * cannot be placed without. Someone who already has them never sees it.
 * It is the same form as Edit profile — only the way out differs.
 */
export function CompleteProfileScreen() {
  const t = useT();
  const signIn = useAuthStore((state) => state.signIn);
  const form = useProfileForm(() => router.replace('/(tabs)'));

  return (
    <Screen padded={false} background="bg-field">
      <Header title="Complete profile" showBack />

      <Refreshable
        onRefresh={async () => signIn(await authService.me())}
        contentContainerClassName="gap-6 px-4 pb-8 pt-2"
      >
        <ProfileForm form={form} />
      </Refreshable>

      <View className="flex-row gap-3 border-t border-line bg-white px-4 pb-6 pt-4">
        <Button
          label={t('Cancel')}
          variant="outline"
          size="lg"
          onPress={() => router.replace('/(tabs)')}
          className="flex-1"
        />
        <Button
          label={t('Save')}
          variant="warm"
          size="lg"
          trailingIcon={ArrowRight02Icon}
          disabled={!form.ready}
          loading={form.save.isPending}
          onPress={() => form.save.mutate()}
          className="flex-1"
        />
      </View>
    </Screen>
  );
}
