import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Calendar03Icon, CheckmarkBadge02Icon, Coins01Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, Button, RemotePicture, SoftBadge } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { formatAmount } from '@/lib/format';
import { colors } from '@/theme';
import { useCartStore } from '@/store/useCartStore';
import { useScheduleStore } from '@/store/useScheduleStore';
import type { CatalogSubServiceCard, CatalogVariant } from '../catalog.types';
import { OptionPicker } from './OptionPicker';
import { toCartLine } from './package-option';

type Props = {
  mainServiceId: string;
  pack: CatalogSubServiceCard;
  /**
   * The partner whose page this card is on (owner, 2027-01-01): the same package at the same price,
   * ordered from them. It rides with the cart line and with the package page, so the order ends up in
   * their hands and no offer wave goes out. Left out on the catalog's own pages, which name nobody.
   */
  partnerUserId?: string;
};

/**
 * One package on a service's page: its picture, what it costs, the option it
 * is showing, and the way to order it. Tapping the card opens the package's
 * own page; Tap to Schedule puts the shown option in the cart and asks when.
 */
export function PackageCard({ mainServiceId, pack, partnerUserId }: Props) {
  const t = useT();
  const add = useCartStore((state) => state.add);
  const openSchedule = useScheduleStore((state) => state.open);
  const [option, setOption] = useState<CatalogVariant | undefined>(pack.variants[0]);

  const many = pack.variants.length > 1;
  const price = option ? Number(option.price) : pack.startsFrom;

  const schedule = () => {
    const line = option && toCartLine(pack, option);
    if (line) add(mainServiceId, line, partnerUserId);
    openSchedule(mainServiceId);
  };

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/package/[id]',
          params: partnerUserId ? { id: pack.id, partnerId: partnerUserId } : { id: pack.id },
        })
      }
      className="flex-row gap-2.5 rounded-2xl bg-white p-2.5"
    >
      <RemotePicture source={pack.imageUrl} size={92} rounded={14} />

      <View className="min-w-0 flex-1 gap-2">
        <View className="flex-row items-start gap-2">
          <AppText variant="heading" numberOfLines={2} className="flex-1">
            {pack.name}
          </AppText>
          <AppText variant="heading" className="text-primary">
            {formatAmount(price)}
          </AppText>
        </View>

        <Badge pack={pack} option={option} />

        {pack.description ? (
          <AppText variant="caption" numberOfLines={2}>
            {pack.description}
          </AppText>
        ) : null}

        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 shrink">
            {many && option ? (
              <OptionPicker options={pack.variants} value={option} onSelect={setOption} />
            ) : (
              <PriceNote pack={pack} option={option} />
            )}
          </View>

          <Button
            label={t('Tap to Schedule')}
            variant="outlineWarm"
            size="xs"
            icon={Calendar03Icon}
            fullWidth={false}
            onPress={schedule}
          />
        </View>
      </View>
    </Pressable>
  );
}

/** "Most Popular · 60 min", or the option's own name when it is not a popular one. */
function Badge({ pack, option }: { pack: CatalogSubServiceCard; option?: CatalogVariant }) {
  const t = useT();
  const parts = [
    pack.isPopular ? t('Most Popular') : option?.name,
    option?.durationMin ? `${option.durationMin} ${t('min')}` : null,
  ].filter(Boolean);

  if (parts.length === 0) return null;
  return <SoftBadge label={parts.join('  •  ')} highlight={pack.isPopular} />;
}

/** What the single option costs, in one quiet line with its own mark. */
function PriceNote({ pack, option }: { pack: CatalogSubServiceCard; option?: CatalogVariant }) {
  const t = useT();
  const fixed = !option || option.priceUnit === 'FIXED';
  const icon = fixed ? CheckmarkBadge02Icon : Coins01Icon;
  const label = fixed
    ? t('Fixed Price')
    : `${t('Starts from')} / ${formatAmount(pack.startsFrom)}`;

  return (
    <View className="flex-row items-center gap-1.5">
      <HugeiconsIcon icon={icon} size={16} color={colors.muted} strokeWidth={1.7} />
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}
