import { View } from 'react-native';
import { AppText, Button, QuantityStepper, RemotePicture } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { formatAmount } from '@/lib/format';
import type { CartLine, CatalogVariant } from '../../catalog.types';
import { MAX_QUANTITY, UNIT_LABEL } from '../package-option';

type Props = {
  option: CatalogVariant;
  /** Falls back to the package's picture; an option's own is never copied onto it. */
  packagePicture?: string | null;
  line?: CartLine;
  onAdd: () => void;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
};

const CARD_WIDTH = 190;

/** One option of a package: what it is, what it costs, and how to order it. */
export function OptionCard({
  option,
  packagePicture,
  line,
  onAdd,
  onQuantity,
  onRemove,
}: Props) {
  const t = useT();
  const unit = UNIT_LABEL[option.priceUnit];
  const inCart = Boolean(line);

  return (
    <View
      style={{ width: CARD_WIDTH }}
      className={`gap-2.5 rounded-2xl border bg-white p-3 ${
        // The one already in the cart says so, as the owner's screen has it.
        inCart ? 'border-primary' : 'border-transparent'
      }`}
    >
      <RemotePicture
        source={option.imageUrl ?? packagePicture}
        size={CARD_WIDTH - 24}
        height={104}
        rounded={12}
      />

      <AppText variant="bodyStrong" numberOfLines={1}>
        {option.name}
      </AppText>

      <View className="flex-row items-baseline gap-1">
        <AppText variant="price">{formatAmount(Number(option.price))}</AppText>
        {unit ? <AppText variant="caption">{`/ ${t(unit)}`}</AppText> : null}
      </View>

      <View className="h-px bg-line" />

      <View className="flex-row items-center gap-1.5">
        <QuantityStepper
          value={line?.quantity ?? 1}
          onChange={onQuantity}
          max={MAX_QUANTITY[option.priceUnit] ?? 10}
          compact
        />
        {inCart ? (
          <Button
            label={t('Remove')}
            variant="outline"
            size="xs"
            fullWidth={false}
            onPress={onRemove}
            className="flex-1"
          />
        ) : (
          <Button
            label={t('Add')}
            variant="warm"
            size="xs"
            fullWidth={false}
            onPress={onAdd}
            className="flex-1"
          />
        )}
      </View>
    </View>
  );
}
