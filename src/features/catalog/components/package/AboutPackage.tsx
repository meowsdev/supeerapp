import { HugeiconsIcon } from '@hugeicons/react-native';
import { CheckmarkCircle02Icon, InformationCircleIcon, StarIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, RemotePicture, SectionCard } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { CatalogSubServiceDetail } from '../../catalog.types';

type Props = {
  pack: CatalogSubServiceDetail;
  /** The service this package belongs to, for the row under the description. */
  service?: { name: string; picture?: string | null; rating: number | null; reviews: number; packages: number; served: number };
};

/** What this package is, and the service it belongs to. */
export function AboutPackage({ pack, service }: Props) {
  const t = useT();
  const text = pack.description ?? pack.packageDetails;

  if (!text && !service) return null;

  return (
    <SectionCard title="About this package" icon={InformationCircleIcon}>
      {text ? (
        <AppText variant="body" className="text-muted">
          {text}
        </AppText>
      ) : null}

      {service ? (
        <View className="mt-1 flex-row items-center gap-3 rounded-xl bg-surface p-2.5">
          <RemotePicture source={service.picture} size={44} rounded={10} />

          <View className="min-w-0 flex-1 gap-0.5">
            <AppText variant="bodyStrong" numberOfLines={1}>
              {service.name}
            </AppText>
            <AppText variant="caption" numberOfLines={1}>
              {/* `1 review`, `2 reviews`: the word itself is translated, never an added "s". */}
              {`${service.reviews} ${t(service.reviews === 1 ? 'review' : 'reviews')} · ${
                service.packages
              } ${t(service.packages === 1 ? 'service' : 'services')}`}
            </AppText>
          </View>

          <View className="items-end gap-1">
            <View className="flex-row items-center gap-1">
              <HugeiconsIcon icon={StarIcon} size={14} color={colors.ink} fill={colors.ink} />
              <AppText variant="bodyStrong">
                {service.rating !== null ? service.rating.toFixed(1) : t('New')}
              </AppText>
            </View>
            {service.served > 0 ? (
              <View className="flex-row items-center gap-1">
                <HugeiconsIcon
                  icon={CheckmarkCircle02Icon}
                  size={14}
                  color={colors.muted}
                  strokeWidth={1.7}
                />
                <AppText variant="caption">{`${service.served}+ ${t('served')}`}</AppText>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}
    </SectionCard>
  );
}
