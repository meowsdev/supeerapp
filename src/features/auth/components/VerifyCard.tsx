import { HugeiconsIcon } from '@hugeicons/react-native';
import { SecurityCheckIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, OtpBoxes } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { PhoneField } from './PhoneField';
import { ResendNote } from './ResendNote';

type Props = {
  phone: string;
  onPhone: (value: string) => void;
  phoneEditable: boolean;
  code: string;
  onCode: (value: string) => void;
  codeOut: boolean;
  invalid: boolean;
  attemptsLeft: number | null;
  countdown: string | null;
  onResend: () => void;
};

/** The one card of the sign-in sheet: the number, then the code it was sent. */
export function VerifyCard(props: Props) {
  const t = useT();

  return (
    <View className="gap-4 rounded-3xl border border-line bg-white p-4">
      <View className="flex-row items-center gap-2.5">
        <View className="size-9 items-center justify-center rounded-xl bg-brand-pink/10">
          <HugeiconsIcon
            icon={SecurityCheckIcon}
            size={18}
            color={colors.brandRed}
            strokeWidth={2}
          />
        </View>
        <AppText variant="heading">{t('Verify your phone number')}</AppText>
      </View>

      <View className="gap-2">
        <AppText variant="label">{t('Phone Number')}</AppText>
        <PhoneField value={props.phone} onChange={props.onPhone} editable={props.phoneEditable} />
      </View>

      <OtpBoxes
        value={props.code}
        onChange={props.onCode}
        editable={props.codeOut}
        invalid={props.invalid}
      />

      {props.codeOut ? (
        <ResendNote
          countdown={props.countdown}
          onResend={props.onResend}
          attemptsLeft={props.attemptsLeft}
        />
      ) : null}
    </View>
  );
}
