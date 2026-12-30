import { View } from 'react-native';
import { AppText, Chip, Input } from '@/components/ui';
import { useT } from '@/lib/i18n';

const ANSWERS = [
  { id: 'no', label: 'No' },
  { id: 'yes', label: 'Yes' },
] as const;

export type PaidAnswer = (typeof ANSWERS)[number]['id'];

/**
 * Asked whenever a running job is held or cancelled: money already handed over
 * is the office's to settle, so the amount is taken here rather than guessed.
 */
export function ClientPaidQuestion({
  answer,
  onAnswer,
  amount,
  onAmount,
}: {
  answer: PaidAnswer | null;
  onAnswer: (answer: PaidAnswer) => void;
  amount: string;
  onAmount: (amount: string) => void;
}) {
  const t = useT();

  return (
    <View className="gap-1.5">
      <AppText variant="label">{t('Has the client paid you anything?')}</AppText>
      <View className="flex-row gap-2">
        {ANSWERS.map((one) => (
          <Chip
            key={one.id}
            label={t(one.label)}
            selected={answer === one.id}
            onPress={() => onAnswer(one.id)}
          />
        ))}
      </View>
      {answer === 'yes' ? (
        <Input
          tone="form"
          value={amount}
          onChangeText={onAmount}
          keyboardType="number-pad"
          placeholder={t('How much')}
        />
      ) : null}
    </View>
  );
}
