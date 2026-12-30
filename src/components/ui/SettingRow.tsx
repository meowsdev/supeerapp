import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { Pressable, View } from 'react-native';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { AppText } from './AppText';

/**
 * One row of the profile's own list: an icon, what it is, a quiet line under
 * it and whatever belongs on the right (a count, a chevron). Every entry
 * there — Support, Switch Account, the company, the site's pages — is one of
 * these, so the list reads as one thing.
 */
export function SettingRow({
  icon,
  title,
  hint,
  right,
  onPress,
  disabled = false,
}: {
  icon: IconSvgElement;
  title: string;
  hint?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const t = useT();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      className={`flex-row items-center gap-3 rounded-xl bg-surface px-3 py-3.5 ${
        disabled ? 'opacity-50' : ''
      }`}
    >
      <HugeiconsIcon icon={icon} size={20} color={colors.ink} strokeWidth={2} />
      <View className="min-w-0 flex-1">
        <AppText variant="bodyStrong">{t(title)}</AppText>
        {hint ? (
          <AppText variant="caption" className="text-muted">
            {t(hint)}
          </AppText>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}
