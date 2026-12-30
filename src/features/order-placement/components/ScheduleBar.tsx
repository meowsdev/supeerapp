import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowRight01Icon, Calendar03Icon, ShoppingCart01Icon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, BrandGradient, SoftTint } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { cartLineAmount, NO_LINES, useCartStore } from '@/store/useCartStore';
import { useScheduleStore } from '@/store/useScheduleStore';

/**
 * The one Tap to Schedule of a main service, pinned at the bottom of its
 * pages so scrolling never hides it. Empty cart: a quiet hint. With options
 * in it: the warm bar that opens the picker, the one place a tapped thing
 * wears pink → red.
 */
export function ScheduleBar({ mainServiceId }: { mainServiceId: string }) {
  const t = useT();
  const lines = useCartStore((state) => state.carts[mainServiceId]) ?? NO_LINES;
  const open = useScheduleStore((state) => state.open);

  if (lines.length === 0) {
    return (
      <View className="h-14 flex-row items-center justify-center gap-2 overflow-hidden rounded-2xl bg-white">
        <SoftTint warm className="rounded-2xl" />
        <HugeiconsIcon icon={Calendar03Icon} size={18} color={colors.brandRed} strokeWidth={1.8} />
        <AppText variant="caption">{t('Add an option, then schedule it here')}</AppText>
      </View>
    );
  }

  const count = lines.reduce(
    (sum, line) => sum + (line.priceUnit === 'FIXED' ? 1 : line.quantity),
    0
  );
  // What it comes to so far, on the bar itself: the owner's screen shows it beside the arrow.
  const total = lines.reduce((sum, line) => sum + cartLineAmount(line), 0);

  return (
    <Pressable onPress={() => open(mainServiceId)}>
      <BrandGradient warm className="h-16 flex-row items-center gap-3 rounded-2xl px-3.5">
        <View className="size-10 items-center justify-center rounded-full bg-white/20">
          <HugeiconsIcon
            icon={ShoppingCart01Icon}
            size={20}
            color={colors.white}
            strokeWidth={1.8}
          />
          <View className="absolute -right-1 -top-1 size-5 items-center justify-center rounded-full bg-white">
            <AppText variant="caption" className="text-brand-red">
              {String(count)}
            </AppText>
          </View>
        </View>

        <View className="min-w-0 flex-1">
          <AppText variant="heading" className="text-white">
            {t('Tap to Schedule')}
          </AppText>
          <AppText variant="caption" numberOfLines={1} className="text-white/90">
            {lines.map((line) => line.variantName).join(', ')}
          </AppText>
        </View>

        <AppText variant="heading" className="text-white">
          {formatAmount(total)}
        </AppText>

        <View className="size-8 items-center justify-center rounded-full bg-white">
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={18}
            color={colors.brandRed}
            strokeWidth={2.4}
          />
        </View>
      </BrandGradient>
    </Pressable>
  );
}
