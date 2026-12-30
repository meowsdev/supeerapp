import { View } from 'react-native';
import { AppText, SoftTint } from '@/components/ui';

/** The read-only chips a profile section is made of: a word in a tinted pill. */
export function TagRow({ labels }: { labels: string[] }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {labels.map((label) => (
        <View key={label} className="overflow-hidden rounded-full bg-white px-3 py-1.5">
          <SoftTint className="rounded-full" />
          <AppText variant="label" className="text-ink">
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
}
