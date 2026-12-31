import { HugeiconsIcon } from '@hugeicons/react-native';
import { CheckmarkCircle02Icon, HeartHandshakeIcon, StarIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, RemotePicture, stackedCorners } from '@/components/ui';
import type { RowPlace } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { formatAmount } from '@/lib/format';
import { colors } from '@/theme';
import type { CatalogMainService } from '../catalog.types';

const AVATAR = 64;

/**
 * One main service: its own chat, as on the web. The subtitle names the
 * partners who do it, or what it starts from while there are none yet.
 *
 * The owner's frames fix its shape (2026-12-31): 92px tall, 10px of air down
 * both sides, 14px between the picture and the words.
 */
export function ServiceRow({
  service,
  onPress,
  place = 'only',
}: {
  service: CatalogMainService;
  onPress: () => void;
  /** Which corners this row rounds. The list says, not the row. */
  place?: RowPlace;
}) {
  const t = useT();
  const rating = service.rating?.average ?? null;
  const served = service.servedCount ?? 0;
  const startsFrom = service.startsFrom ?? 0;

  const subtitle =
    service.shortDescription ||
    (startsFrom > 0
      ? `${t('Starts from')} ${formatAmount(startsFrom)}`
      : t('Partners coming soon'));

  return (
    <Pressable
      onPress={onPress}
      className={`h-[92px] flex-row items-center gap-[14px] bg-white px-[10px] ${stackedCorners(place)}`}
    >
      <RemotePicture source={service.iconUrl ?? service.imageUrl} size={AVATAR} />

      <View className="min-w-0 flex-1 gap-1">
        <AppText variant="heading" numberOfLines={1}>
          {service.name}
        </AppText>

        <View className="flex-row items-center gap-1.5">
          <HugeiconsIcon
            icon={HeartHandshakeIcon}
            size={17}
            color={colors.muted}
            strokeWidth={1.6}
          />
          <AppText variant="body" numberOfLines={1} className="flex-1 text-muted">
            {subtitle}
          </AppText>
        </View>
      </View>

      <View className="items-end gap-1.5">
        <View className="flex-row items-center gap-1">
          <HugeiconsIcon icon={StarIcon} size={16} color={colors.ink} fill={colors.ink} />
          <AppText variant="bodyStrong">{rating !== null ? rating.toFixed(1) : t('New')}</AppText>
        </View>

        {served > 0 ? (
          <View className="flex-row items-center gap-1">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              size={15}
              color={colors.muted}
              strokeWidth={1.6}
            />
            <AppText variant="caption">{`${served}+ ${t('Completed')}`}</AppText>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
