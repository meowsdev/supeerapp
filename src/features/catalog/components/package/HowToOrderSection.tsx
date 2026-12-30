import { ListViewIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard } from '@/components/ui';

/** The steps of ordering, numbered, as the admin wrote them. */
export function HowToOrderSection({ steps }: { steps: string[] }) {
  if (steps.length === 0) return null;

  return (
    <SectionCard title="How to order" icon={ListViewIcon}>
      {steps.map((step, index) => (
        <View key={step} className="flex-row items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
          <View className="size-6 items-center justify-center rounded-full bg-white">
            <AppText variant="caption" className="text-ink">
              {String(index + 1)}
            </AppText>
          </View>
          <AppText variant="body" className="flex-1 text-muted">
            {step}
          </AppText>
        </View>
      ))}
    </SectionCard>
  );
}
