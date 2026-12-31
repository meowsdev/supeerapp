import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';

/**
 * A showcase section's quiet label and its heading, master-web's own three
 * levels: the label never looks like the lines under it.
 */
export function SectionHeading({ eyebrow, title }: { eyebrow: string; title?: string }) {
  const t = useT();
  return (
    <View className="gap-1">
      <AppText variant="label" className="uppercase text-muted">
        {t(eyebrow)}
      </AppText>
      {title ? <AppText variant="heading">{title}</AppText> : null}
    </View>
  );
}
