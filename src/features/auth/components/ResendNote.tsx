import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon, Timer02Icon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  /** "02:56" while the wait runs; null once they may ask again. */
  countdown: string | null;
  onResend: () => void;
  /** Shown after a wrong code, beside the clock. */
  attemptsLeft?: number | null;
};

/** Under the code boxes: how long until they may ask again, and what a wrong
 *  code has cost them. */
export function ResendNote({ countdown, onResend, attemptsLeft }: Props) {
  const t = useT();

  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-row items-center gap-2">
        <HugeiconsIcon icon={Timer02Icon} size={17} color={colors.brandRed} strokeWidth={1.9} />
        <AppText variant="body">{t('Resend code in')}</AppText>

        {countdown ? (
          <AppText variant="bodyStrong" className="text-brand-red">
            {countdown}
          </AppText>
        ) : (
          <Pressable onPress={onResend} hitSlop={8}>
            <AppText variant="bodyStrong" className="text-brand-red underline">
              {t('Resend OTP')}
            </AppText>
          </Pressable>
        )}
      </View>

      {typeof attemptsLeft === 'number' ? (
        <View className="flex-row items-center gap-1.5">
          <HugeiconsIcon icon={ArrowDown01Icon} size={17} color={colors.danger} strokeWidth={2} />
          <AppText variant="body" className="text-danger">
            {`${attemptsLeft} ${t('attempts left')}`}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
