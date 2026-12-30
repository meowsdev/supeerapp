import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { GuestVerifySection } from './GuestVerifySection';

type Props = {
  signedIn: boolean;
  ready: boolean;
  placing: boolean;
  missing: string;
  onPlace: () => Promise<void>;
};

/**
 * The last step of the form: Confirm for someone who is signed in, and the
 * number plus its code for someone who is not. Either way the order is placed
 * by the same call.
 */
export function ConfirmAction({ signedIn, ready, placing, missing, onPlace }: Props) {
  const t = useT();

  if (!signedIn) {
    return <GuestVerifySection ready={ready} missing={missing} onVerified={onPlace} />;
  }

  return (
    <View className="gap-2 pt-1">
      <Button
        label={t('Confirm Order')}
        variant="warm"
        disabled={!ready}
        loading={placing}
        onPress={() => void onPlace()}
      />
      {!ready && missing ? (
        <AppText variant="caption" className="text-center">
          {`${t('Still needed')}: ${missing}`}
        </AppText>
      ) : null}
    </View>
  );
}
