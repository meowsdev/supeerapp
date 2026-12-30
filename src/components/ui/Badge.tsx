import { View } from 'react-native';
import { AppText } from './AppText';

type Props = {
  label: string | number;
  tone?: 'primary' | 'warm' | 'muted';
};

const TONES = {
  primary: 'bg-primary',
  warm: 'bg-brand-red',
  muted: 'bg-faint',
} as const;

/** Counts and statuses stay solid: the gradient is for actions only. */
export function Badge({ label, tone = 'primary' }: Props) {
  return (
    <View className={`min-w-5 items-center rounded-full px-2 ${TONES[tone]}`}>
      <AppText variant="caption" className="text-white">
        {label}
      </AppText>
    </View>
  );
}
