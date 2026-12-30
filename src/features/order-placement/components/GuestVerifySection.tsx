import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { BubbleChatIcon, Clock01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, Button, Input, OtpBoxes, SectionCard } from '@/components/ui';
import { PhoneField, isCompletePhone } from '@/features/auth/components/PhoneField';
import { useOtpLogin } from '@/features/auth/hooks/useOtpLogin';
import { useCountdown } from '@/hooks/useCountdown';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  /** The rest of the form is filled in, so the order can go the moment they are verified. */
  ready: boolean;
  /** What is still missing, while it is not ready. */
  missing: string;
  /** Places the order; runs right after the number is verified. */
  onVerified: () => Promise<void>;
};

/**
 * The last part of the form for someone who is not signed in: their number
 * and the code. Verifying signs them in — a new number becomes a client
 * account — and the order is placed straight away. Nothing is placed before.
 */
export function GuestVerifySection({ ready, missing, onVerified }: Props) {
  const t = useT();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const resend = useCountdown();
  const { requestOtp, verifyOtp, error } = useOtpLogin();

  const changePhone = (value: string) => {
    setPhone(value);
    // A code sent to one number is no use for another.
    setCode('');
    setSent(false);
  };

  const send = async () => {
    try {
      const answer = await requestOtp.mutateAsync({ phone });
      resend.start(answer.retryAfterSeconds ?? 60);
      setSent(true);
    } catch {
      // The reason is shown below the fields.
    }
  };

  const verifyAndPlace = async () => {
    try {
      await verifyOtp.mutateAsync({ phone, code });
    } catch {
      return;
    }
    await onVerified();
  };

  return (
    <SectionCard title="Verify your number to order" icon={BubbleChatIcon} className="gap-4">
      <Input
        label="Name"
        tone="filled"
        value={name}
        onChangeText={setName}
        placeholder={t('Your name (optional)')}
        maxLength={60}
      />

      <View className="gap-2">
        <AppText variant="label">{t('Phone Number')}</AppText>
        <PhoneField value={phone} onChange={changePhone} />
      </View>

      {sent ? (
        <View className="gap-2.5">
          <OtpBoxes value={code} onChange={setCode} />
          <View className="flex-row items-center gap-1.5">
            <HugeiconsIcon icon={Clock01Icon} size={15} color={colors.muted} strokeWidth={1.8} />
            <AppText variant="caption">
              {resend.isRunning ? `${t('Resend code in')} ${resend.label}` : t('You can resend the code now')}
            </AppText>
          </View>
        </View>
      ) : null}

      {error ? (
        <AppText variant="caption" className="text-danger">
          {error}
        </AppText>
      ) : null}

      {!ready && missing ? (
        <AppText variant="caption">{`${t('Still needed')}: ${missing}`}</AppText>
      ) : null}

      {sent && code.length === 6 ? (
        <Button
          label={t('Verify & Place order')}
          variant="warm"
          loading={verifyOtp.isPending}
          disabled={!ready}
          onPress={verifyAndPlace}
        />
      ) : (
        <Button
          label={t('Send OTP')}
          variant="warm"
          loading={requestOtp.isPending}
          disabled={!isCompletePhone(phone) || resend.isRunning}
          onPress={send}
        />
      )}
    </SectionCard>
  );
}
