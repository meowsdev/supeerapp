import { View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { useT } from '@/lib/i18n';

type Props = {
  title: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Empty, error and "nothing matched" all look the same, and translate here. */
export function EmptyState({ title, hint, actionLabel, onAction }: Props) {
  const t = useT();

  return (
    <View className="flex-1 items-center justify-center gap-2 p-6">
      <AppText variant="heading" className="text-center">
        {t(title)}
      </AppText>

      {hint ? (
        <AppText variant="caption" className="text-center">
          {t(hint)}
        </AppText>
      ) : null}

      {actionLabel && onAction ? (
        <Button label={t(actionLabel)} variant="outline" onPress={onAction} fullWidth={false} />
      ) : null}
    </View>
  );
}
