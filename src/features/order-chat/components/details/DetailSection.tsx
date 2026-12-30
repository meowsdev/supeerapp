import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { View } from 'react-native';
import { AppText, SoftTint } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/**
 * One part of the details sheet: the tinted icon square, the heading, and the
 * rows under it. `SectionCard` is the same idea for a detail *page*, where a
 * white panel stands out against the canvas; a sheet is already white, so
 * here the parts are told apart by a hairline and their spacing instead.
 */
export function DetailSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: IconSvgElement;
  children: React.ReactNode;
}) {
  const t = useT();

  return (
    <View className="gap-2 border-t border-line pt-4">
      <View className="flex-row items-center gap-2.5">
        <View className="size-9 items-center justify-center overflow-hidden rounded-xl">
          <SoftTint className="rounded-xl" />
          <HugeiconsIcon icon={icon} size={18} color={colors.ink} strokeWidth={2} />
        </View>
        <AppText variant="heading">{t(title)}</AppText>
      </View>
      <View>{children}</View>
    </View>
  );
}
