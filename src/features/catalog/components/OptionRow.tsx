import { View } from 'react-native';
import { AppText, Price, RemotePicture } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { CatalogSubServiceCard, CatalogVariant } from '../catalog.types';

type Props = {
  option: CatalogVariant;
  /** Shown when the option has no picture of its own; never copied onto it. */
  packagePicture: CatalogSubServiceCard['imageUrl'];
};

const UNITS: Record<string, string> = {
  PER_UNIT: 'per unit',
  PER_SQFT: 'per sq ft',
};

/** One priced option inside a package: what it is, and what it costs. */
export function OptionRow({ option, packagePicture }: Props) {
  const t = useT();
  const unit = UNITS[option.priceUnit];

  return (
    <View className="flex-row items-center gap-3 py-2.5">
      <RemotePicture source={option.imageUrl ?? packagePicture} size={40} rounded={10} />

      <View className="min-w-0 flex-1 gap-0.5">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {option.name}
        </AppText>
        {option.durationMin ? (
          <AppText variant="caption">{`${option.durationMin} ${t('min')}`}</AppText>
        ) : null}
      </View>

      <View className="items-end">
        <Price amount={option.price} original={option.originalPrice} />
        {unit ? <AppText variant="caption">{t(unit)}</AppText> : null}
      </View>
    </View>
  );
}
