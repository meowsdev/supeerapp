import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { SoftTint } from './SoftTint';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  title: string;
  hint?: string;
  /** Drawn above the words, in the brand tint: what this empty place is about. */
  icon?: IconSvgElement;
  actionLabel?: string;
  onAction?: () => void;
};

/** Empty, error and "nothing matched" all look the same, and translate here. */
export function EmptyState({ title, hint, icon, actionLabel, onAction }: Props) {
  const t = useT();

  return (
    <View className="flex-1 items-center justify-center p-6">
      {icon ? (
        <View className="mb-5 size-20 items-center justify-center overflow-hidden rounded-full bg-white">
          <SoftTint className="rounded-full" />
          <HugeiconsIcon icon={icon} size={30} color={colors.ink} strokeWidth={1.6} />
        </View>
      ) : null}

      <AppText variant="heading" className="max-w-[300px] text-center">
        {t(title)}
      </AppText>

      {hint ? (
        <AppText variant="caption" className="mt-1.5 max-w-[300px] text-center">
          {t(hint)}
        </AppText>
      ) : null}

      {/* The button sizes to its own label, and this wrapper is what centres
          it: a button that sizes itself cannot also be stretched. */}
      {actionLabel && onAction ? (
        <View className="mt-5">
          <Button label={t(actionLabel)} variant="outline" onPress={onAction} fullWidth={false} />
        </View>
      ) : null}
    </View>
  );
}
