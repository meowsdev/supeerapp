import { Pressable, View } from 'react-native';
import { AppText, Input } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';

const PRESETS = [50, 100];
/** The same limit the backend keeps (MAX_TIP_AMOUNT). */
const MAX_TIP = 5000;

/**
 * The tip on the completion card: two ready amounts and a box for any other.
 * The chip and the typed amount are kept apart, so backspacing "500" to "50"
 * does not quietly light up the ৳50 chip (master-web's own note).
 */
export function TipChips({
  preset,
  custom,
  onPreset,
  onCustom,
}: {
  preset: number | null;
  custom: string;
  onPreset: (value: number | null) => void;
  onCustom: (value: string) => void;
}) {
  const t = useT();

  return (
    <View className="gap-2">
      <AppText variant="label">{t('Tip the specialist')}</AppText>

      <View className="flex-row items-center gap-2">
        {PRESETS.map((value) => {
          const picked = preset === value && !custom;
          return (
            <Pressable
              key={value}
              onPress={() => {
                onPreset(picked ? null : value);
                onCustom('');
              }}
              className={`rounded-lg px-3 py-1.5 ${picked ? 'bg-primary' : 'bg-field'}`}
            >
              <AppText variant="label" className={picked ? 'text-white' : ''}>
                {formatAmount(value)}
              </AppText>
            </Pressable>
          );
        })}

        <View className="flex-1">
          <Input
            tone="form"
            keyboardType="number-pad"
            value={custom}
            placeholder={t('Other amount')}
            onChangeText={(text) => {
              const digits = text.replace(/\D/g, '').replace(/^0+/, '');
              onCustom(Number(digits) > MAX_TIP ? String(MAX_TIP) : digits);
              onPreset(null);
            }}
          />
        </View>
      </View>
    </View>
  );
}
