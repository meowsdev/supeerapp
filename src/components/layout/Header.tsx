import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowLeft02Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  right?: React.ReactNode;
};

/**
 * The top bar of a pushed screen: a back arrow on the left and the title in
 * the middle, as the design has it. A screen gives it a title, not a layout.
 */
export function Header({ title, subtitle, showBack = false, right }: Props) {
  const t = useT();

  return (
    <View className="h-14 flex-row items-center px-4">
      <View className="w-11 items-start">
        {showBack ? (
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            hitSlop={12}
            className="size-11 items-center justify-center -ml-2"
          >
            <HugeiconsIcon icon={ArrowLeft02Icon} size={24} color={colors.ink} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>

      <View className="flex-1 items-center">
        <AppText variant="heading" numberOfLines={1} className="text-center">
          {t(title)}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      <View className="w-11 items-end">{right ?? null}</View>
    </View>
  );
}
