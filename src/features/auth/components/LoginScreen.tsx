import { ArrowRight02Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { isProfileComplete, type AppUser } from '@/types/user.types';
import { useLoginFlow } from '../hooks/useLoginFlow';
import { LockMark } from './LockMark';
import { SheetFrame } from './SheetFrame';
import { VerifyCard } from './VerifyCard';

/**
 * Signing in, whole, in one sheet: the number, the code, and what happens
 * next. Someone whose profile is already filled in goes straight back to what
 * they were doing; anyone else is asked to finish it first.
 */
export function LoginScreen() {
  const t = useT();

  function leave() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  function done(user: AppUser) {
    if (!isProfileComplete(user)) {
      router.replace('/(auth)/complete-profile');
      return;
    }
    leave();
  }

  const flow = useLoginFlow(done);

  const footer = (
    <View className="flex-row gap-3">
      <Button label={t('Cancel')} variant="outline" size="lg" onPress={leave} className="flex-1" />
      <Button
        label={t(flow.action.label)}
        variant="warm"
        size="lg"
        trailingIcon={ArrowRight02Icon}
        disabled={!flow.action.enabled}
        loading={flow.busy}
        onPress={flow.action.run}
        className="flex-1"
      />
    </View>
  );

  return (
    <SheetFrame onClose={leave} footer={footer}>
      <View className="items-center">
        <LockMark />
      </View>

      <VerifyCard
        phone={flow.phone}
        onPhone={flow.editPhone}
        phoneEditable={flow.phoneEditable}
        code={flow.code}
        onCode={flow.editCode}
        codeOut={flow.codeOut}
        invalid={flow.invalid}
        attemptsLeft={flow.attemptsLeft}
        countdown={flow.countdown}
        onResend={flow.resend}
      />

      {flow.error && !flow.invalid ? (
        <AppText variant="caption" className="text-danger">
          {flow.error}
        </AppText>
      ) : null}
    </SheetFrame>
  );
}
