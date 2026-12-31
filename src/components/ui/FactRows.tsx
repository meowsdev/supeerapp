import { View } from 'react-native';
import { AppText } from './AppText';
import { useT } from '@/lib/i18n';

export type Fact = {
  label: string;
  /** Empty or missing shows a dash: a profile half filled in still reads as a list of facts. */
  value?: string | null;
};

/**
 * A read-only block of `label / value` rows (owner's profile screen, 2026-12-31).
 *
 * It is what a form's fields become once there is nothing to type into them: the same labels in the same
 * order, as one filled stack with rounded ends and a hairline between the rows. A locked `Input` is not
 * this — a box with a cursor in it says "type here" to someone who cannot.
 */
export function FactRows({ facts }: { facts: readonly Fact[] }) {
  const t = useT();

  return (
    <View className="overflow-hidden rounded-2xl">
      {facts.map((fact, index) => (
        <View
          key={fact.label}
          /* The card behind is white, so a white hairline reads as the gap the drawing has between rows. */
          className={`gap-1 bg-field px-4 py-3 ${index > 0 ? 'border-t border-white' : ''}`}
        >
          <AppText variant="caption" className="text-muted">
            {t(fact.label)}
          </AppText>
          <AppText variant="bodyStrong" numberOfLines={2}>
            {fact.value?.trim() || '—'}
          </AppText>
        </View>
      ))}
    </View>
  );
}
