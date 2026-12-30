import { HugeiconsIcon } from '@hugeicons/react-native';
import { Delete02Icon, SnowIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, Input, QuantityStepper, SectionCard } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { formatAmount } from '@/lib/format';
import { colors } from '@/theme';
import { useCartStore } from '@/store/useCartStore';
import { MAX_QUANTITY, UNIT_LABEL } from '@/features/catalog/components/package-option';
import type { CartLine } from '@/features/catalog/catalog.types';

type Props = {
  serviceName: string;
  mainServiceId: string;
  lines: CartLine[];
  description: string;
  onDescription: (value: string) => void;
};

/** What is being ordered, still changeable, and anything to tell the partner. */
export function CartLinesSection({
  serviceName,
  mainServiceId,
  lines,
  description,
  onDescription,
}: Props) {
  const t = useT();
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);

  return (
    <SectionCard title={`${t('Overview of')} ${serviceName}`} icon={SnowIcon}>
      {lines.map((line) => {
        const unit = UNIT_LABEL[line.priceUnit];

        return (
          <View key={line.variantId} className="gap-3 rounded-xl border border-line p-3">
            <View className="flex-row items-start gap-3">
              <View className="min-w-0 flex-1 gap-1.5">
                <View className="self-start rounded-full bg-surface px-2.5 py-1">
                  <AppText variant="caption" className="text-ink">
                    {line.variantName}
                  </AppText>
                </View>
                <AppText variant="bodyStrong" numberOfLines={2}>
                  {line.subServiceName}
                </AppText>
                <View className="flex-row items-baseline gap-1">
                  <AppText variant="price">{formatAmount(line.unitPrice)}</AppText>
                  {unit ? <AppText variant="caption">{`/ ${t(unit)}`}</AppText> : null}
                </View>
              </View>

              <View className="items-end gap-2">
                <QuantityStepper
                  value={line.quantity}
                  onChange={(next) => setQuantity(mainServiceId, line.variantId, next)}
                  max={MAX_QUANTITY[line.priceUnit] ?? 10}
                />
                <Pressable
                  onPress={() => remove(mainServiceId, line.variantId)}
                  hitSlop={8}
                  className="h-9 flex-row items-center gap-1.5 rounded-full border border-line px-3"
                >
                  <HugeiconsIcon icon={Delete02Icon} size={15} color={colors.danger} strokeWidth={1.8} />
                  <AppText variant="caption" className="text-danger">
                    {t('Remove')}
                  </AppText>
                </Pressable>
              </View>
            </View>
          </View>
        );
      })}

      <Input
        value={description}
        onChangeText={onDescription}
        placeholder={t('What is the problem?')}
        multiline
        numberOfLines={3}
        maxLength={1000}
        className="min-h-24"
      />
    </SectionCard>
  );
}
