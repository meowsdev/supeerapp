import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { CheckmarkCircle02Icon, Image01Icon } from '@hugeicons/core-free-icons';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { AppText, Input } from '@/components/ui';
import { toApiFailure } from '@/lib/api-error';
import { useT } from '@/lib/i18n';
import { mediaUrl } from '@/lib/media-url';
import { colors } from '@/theme';
import { useProofPicture } from '../hooks/useProofPicture';

export type ProofFields = {
  senderNumber: string;
  transactionId: string;
  screenshotUrl: string;
};

type Props = {
  value: ProofFields;
  onChange: (next: ProofFields) => void;
};

/** A Bangladeshi mobile number, the same 11 digits the rest of the app asks for. */
export const isProofReady = (fields: ProofFields) =>
  /^01\d{9}$/.test(fields.senderNumber) &&
  fields.transactionId.trim().length >= 4 &&
  Boolean(fields.screenshotUrl);

/**
 * The three things the office needs to find the money in the bKash account:
 * the number it was sent from, the TrxID, and the picture of the send money.
 * All three are required — a proof missing one cannot be checked.
 */
export function ProofForm({ value, onChange }: Props) {
  const t = useT();
  const [failed, setFailed] = useState<string | null>(null);
  const picture = useProofPicture((screenshotUrl) => onChange({ ...value, screenshotUrl }));

  const pick = () => {
    setFailed(null);
    picture.mutate(undefined, {
      onError: (error) => setFailed(toApiFailure(error).message),
    });
  };

  return (
    <View className="gap-3">
      <Input
        label="The number you sent it from"
        tone="filled"
        keyboardType="number-pad"
        value={value.senderNumber}
        onChangeText={(text) =>
          onChange({ ...value, senderNumber: text.replace(/\D/g, '').slice(0, 11) })
        }
        placeholder="01XXXXXXXXX"
      />

      <Input
        label="Transaction ID (TrxID)"
        tone="filled"
        autoCapitalize="characters"
        value={value.transactionId}
        onChangeText={(text) =>
          onChange({ ...value, transactionId: text.toUpperCase().replace(/\s/g, '').slice(0, 40) })
        }
        placeholder={t('For example: CL7A4B2XYZ')}
      />

      <Pressable
        onPress={pick}
        disabled={picture.isPending}
        className="h-12 flex-row items-center justify-center gap-2 rounded-xl border border-chip bg-white px-4"
      >
        <HugeiconsIcon
          icon={value.screenshotUrl ? CheckmarkCircle02Icon : Image01Icon}
          size={18}
          color={value.screenshotUrl ? colors.primary : colors.ink}
          strokeWidth={1.8}
        />
        <AppText variant="bodyStrong">
          {picture.isPending
            ? t('Uploading...')
            : value.screenshotUrl
              ? t('Screenshot added · change it')
              : t('Add the payment screenshot')}
        </AppText>
      </Pressable>

      {value.screenshotUrl ? (
        <Image
          source={{ uri: mediaUrl(value.screenshotUrl) ?? value.screenshotUrl }}
          style={{ height: 180, borderRadius: 12 }}
          contentFit="contain"
        />
      ) : null}

      {failed ? (
        <AppText variant="caption" className="text-danger">
          {failed}
        </AppText>
      ) : null}
    </View>
  );
}
