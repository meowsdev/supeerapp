import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, Dropdown, Price } from '@/components/ui';
import { colors } from '@/theme';
import type { CatalogVariant } from '../catalog.types';

type Props = {
  options: CatalogVariant[];
  value: CatalogVariant;
  onSelect: (option: CatalogVariant) => void;
};

/**
 * Which option of a package the card is showing: a quiet chip that drops a
 * short list open right where it was tapped, and closes on the first pick.
 */
export function OptionPicker({ options, value, onSelect }: Props) {
  const items = options.map((option) => ({
    key: option.id ?? option.name,
    label: option.name,
    trailing: <Price amount={option.price} original={option.originalPrice} />,
  }));

  return (
    <Dropdown
      items={items}
      selectedKey={value.id ?? value.name}
      onSelect={(key) => {
        const picked = options.find((option) => (option.id ?? option.name) === key);
        if (picked) onSelect(picked);
      }}
    >
      <View className="h-10 flex-row items-center gap-1.5 self-start rounded-full bg-surface px-3.5">
        <AppText variant="label" numberOfLines={1} className="shrink text-ink">
          {value.name}
        </AppText>
        <HugeiconsIcon icon={ArrowDown01Icon} size={15} color={colors.muted} strokeWidth={2} />
      </View>
    </Dropdown>
  );
}
