import { ScrollView } from 'react-native';
import { useCartStore } from '@/store/useCartStore';
import type { CatalogSubServiceDetail } from '../../catalog.types';
import { toCartLine } from '../package-option';
import { OptionCard } from './OptionCard';

type Props = {
  mainServiceId: string;
  pack: CatalogSubServiceDetail;
  /** Opened from a partner's page: every option added here is an order for them. */
  partnerUserId?: string;
};

/** Every option of this package, side by side, each one orderable on its own. */
export function OptionsRow({ mainServiceId, pack, partnerUserId }: Props) {
  const lines = useCartStore((state) => state.carts[mainServiceId]);
  const add = useCartStore((state) => state.add);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 10, paddingHorizontal: 12 }}
    >
      {pack.variants.map((option) => {
        const line = lines?.find((entry) => entry.variantId === option.id);

        return (
          <OptionCard
            key={option.id ?? option.name}
            option={option}
            packagePicture={pack.imageUrl}
            line={line}
            onAdd={() => {
              const next = toCartLine(pack, option);
              if (next) add(mainServiceId, next, partnerUserId);
            }}
            onQuantity={(quantity) => {
              if (!option.id) return;
              if (line) setQuantity(mainServiceId, option.id, quantity);
              else {
                const next = toCartLine(pack, option, quantity);
                if (next) add(mainServiceId, next, partnerUserId);
              }
            }}
            onRemove={() => option.id && remove(mainServiceId, option.id)}
          />
        );
      })}
    </ScrollView>
  );
}
