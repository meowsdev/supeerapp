import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';

/**
 * One `label ............ value` line of the details sheet — master-web's
 * `Fact`. The label is quiet and the value carries the weight, so a section
 * reads down its right edge.
 */
export function DetailRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string | null;
  children?: React.ReactNode;
}) {
  const t = useT();
  if (!children && !value) return null;

  return (
    <View className="flex-row items-start justify-between gap-3 py-1">
      <AppText variant="body" className="shrink-0 text-muted">
        {t(label)}
      </AppText>
      <View className="min-w-0 flex-1 items-end">
        {children ?? (
          <AppText variant="label" className="text-right text-ink">
            {value}
          </AppText>
        )}
      </View>
    </View>
  );
}

/** A free line under the rows: a description, a note, a reason. */
export function DetailNote({ label, text }: { label?: string; text?: string | null }) {
  const t = useT();
  if (!text) return null;

  return (
    <AppText variant="body" className="mt-1 text-ink">
      {label ? <AppText className="text-muted">{`${t(label)}: `}</AppText> : null}
      {text}
    </AppText>
  );
}
