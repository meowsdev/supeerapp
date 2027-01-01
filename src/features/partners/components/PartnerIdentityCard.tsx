import { View } from 'react-native';
import { AppText, Avatar, SoftBadge, StarRow, StatTile } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { LEVEL_LABEL, pageName, type PartnerPage } from '../partner-page.types';

/**
 * Who this partner is, at the top of their page: the photo, the name, the badge they have earned, how
 * they are rated, and whether an answer comes now or waits.
 *
 * Said in words, not only as a dot: this is the screen somebody reads before deciding to hand them work.
 */
export function PartnerIdentityCard({ page }: { page: PartnerPage }) {
  const t = useT();
  const name = pageName(page);

  return (
    <View className="items-center gap-3 rounded-2xl bg-white p-4">
      <Avatar name={name} photoUrl={page.profilePhoto} seed={page.userId} size={96} />

      <View className="items-center gap-1.5">
        <AppText variant="heading" numberOfLines={1}>
          {name}
        </AppText>
        <SoftBadge label={t(LEVEL_LABEL[page.level])} highlight />

        {page.rating > 0 ? (
          <View className="flex-row items-center gap-2">
            <StarRow rating={page.rating} />
            <AppText variant="caption" className="text-muted">
              {`${page.rating.toFixed(1)} · ${page.reviewCount} ${t('Reviews')}`}
            </AppText>
          </View>
        ) : (
          <AppText variant="caption" className="text-muted">
            {t('Nobody has rated them yet')}
          </AppText>
        )}

        <View className="flex-row items-center gap-1.5">
          <View className={`size-2 rounded-full ${page.isOnline ? 'bg-primary' : 'bg-faint'}`} />
          <AppText variant="caption" className="text-muted">
            {t(page.isOnline ? 'Active now' : 'Away — they will see your message later')}
          </AppText>
        </View>
      </View>

      {page.bio ? (
        <AppText variant="body" className="text-center text-muted">
          {page.bio}
        </AppText>
      ) : null}

      <View className="w-full flex-row gap-2">
        <StatTile label="Completed orders" value={String(page.completedOrders)} align="center" />
        <StatTile
          label="Years of work"
          value={String(page.experienceYears)}
          align="center"
        />
      </View>
    </View>
  );
}
