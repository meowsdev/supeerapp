import { View } from 'react-native';
import { AppText, Avatar, Skeleton, StarRow, SheetShell } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { usePublicProfile } from '../hooks/usePublicProfile';

/** What a person is called on this order, in the words the app uses. */
const ROLE_LABEL: Record<string, string> = {
  CLIENT: 'Client',
  PARTNER: 'Partner',
  SPECIALIST: 'Specialist',
  COUNSELOR: 'Counselor',
  ADMIN: 'Admin',
};

/** One of the three figures. The same box, so they read as one line. */
function Stat({ label, value }: { label: string; value: string }) {
  const t = useT();
  return (
    <View className="flex-1 items-center gap-0.5 rounded-xl bg-surface p-3">
      <AppText variant="bodyStrong">{value}</AppText>
      <AppText variant="caption" className="text-center">
        {t(label)}
      </AppText>
    </View>
  );
}

/**
 * One person of a chat, opened from their photo — master-web's
 * `UserProfilePanel`. Only what the backend lets this viewer see: the name,
 * what they are, how they have done and what people wrote about them. Never
 * a number, an address or any money.
 */
export function PublicProfileSheet({
  userId,
  onClose,
}: {
  /** Null while nobody's photo has been tapped. */
  userId: string | null;
  onClose: () => void;
}) {
  const t = useT();
  const { data: profile, isLoading, isError } = usePublicProfile(userId);

  return (
    <SheetShell open={Boolean(userId)} onClose={onClose}>
      {isError ? (
        // A profile this viewer may not open, or a request that failed: say so, never a skeleton that never ends.
        <View className="gap-1 pb-4">
          <AppText variant="heading">{t('Profile not available')}</AppText>
          <AppText variant="body" className="text-muted">
            {t('This person has not shared their details with you.')}
          </AppText>
        </View>
      ) : isLoading || !profile ? (
        <View className="gap-3 pb-4">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="h-5 w-40 rounded-lg" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </View>
      ) : (
        <View className="gap-4 pb-4">
          <View className="flex-row items-center gap-3">
            <Avatar name={profile.name ?? '?'} photoUrl={profile.profilePhoto} seed={profile.id} size={56} />
            <View className="min-w-0 flex-1 gap-0.5">
              <AppText variant="heading" numberOfLines={1}>
                {profile.name ?? t('Someone')}
              </AppText>
              <View className="flex-row items-center gap-2">
                <AppText variant="caption" className="text-muted">
                  {t(ROLE_LABEL[profile.role] ?? profile.role)}
                </AppText>
                {profile.isOnline ? (
                  <View className="flex-row items-center gap-1">
                    <View className="size-2 rounded-full bg-primary" />
                    <AppText variant="caption" className="text-muted">
                      {t('Online')}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {profile.stats ? (
            <View className="flex-row gap-2">
              <Stat label="Completed orders" value={String(profile.stats.completedOrders)} />
              <Stat
                label="Rating"
                value={`${profile.stats.rating.toFixed(1)} (${profile.stats.count})`}
              />
            </View>
          ) : null}

          {profile.services.length > 0 ? (
            <View className="gap-1">
              <AppText variant="label">{t('Works on')}</AppText>
              <AppText variant="body" className="text-muted">
                {profile.services.map((service) => service.name).join(' · ')}
              </AppText>
            </View>
          ) : null}

          {profile.stats?.reviews.length ? (
            <View className="gap-2">
              <AppText variant="label">{t('Reviews')}</AppText>
              {profile.stats.reviews.map((review) => (
                <View key={review.orderId} className="gap-1 rounded-xl bg-surface p-3">
                  <View className="flex-row items-center justify-between gap-2">
                    <AppText variant="bodyStrong" numberOfLines={1} className="shrink">
                      {review.fromName ?? t('Someone')}
                    </AppText>
                    <StarRow rating={review.rating} />
                  </View>
                  {review.comment ? <AppText variant="body">{review.comment}</AppText> : null}
                  <AppText variant="caption" className="text-muted">
                    {formatDate(review.createdAt)}
                  </AppText>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      )}
    </SheetShell>
  );
}
