import { HugeiconsIcon } from '@hugeicons/react-native';
import { CheckmarkCircle02Icon, HandshakeIcon, StarIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, Avatar, PresenceDot, stackedCorners } from '@/components/ui';
import type { RowPlace } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { partnerName, type DirectoryPartner } from '../partners.types';

/**
 * One partner in the directory: who they are, what they do, how they are rated and how much they have
 * finished, and whether they are online this minute. Tapping it opens the thread with them.
 */
export function PartnerCard({
  partner,
  place = 'only',
  onPress,
}: {
  partner: DirectoryPartner;
  /** Which corners this row rounds. The list says, not the row. */
  place?: RowPlace;
  onPress: () => void;
}) {
  const t = useT();
  const name = partnerName(partner);
  const skills = partner.skills.map((skill) => skill.name).join(', ');

  return (
    <Pressable
      onPress={onPress}
      className={`h-[92px] flex-row items-center gap-[14px] bg-white px-[10px] ${stackedCorners(place)}`}
    >
      {/* The dot says whether an answer comes now or waits; it is also why they are this high in the list. */}
      <View>
        <Avatar name={name} photoUrl={partner.profilePhoto} seed={partner.userId} size={64} />
        <PresenceDot isOnline={partner.isOnline} />
      </View>

      <View className="min-w-0 flex-1 gap-1">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {name}
        </AppText>
        <View className="flex-row items-center gap-1.5">
          <HugeiconsIcon icon={HandshakeIcon} size={16} color={colors.muted} strokeWidth={2} />
          <AppText variant="caption" numberOfLines={1} className="min-w-0 flex-1 text-muted">
            {skills || t('No service yet')}
          </AppText>
        </View>
      </View>

      <View className="items-end gap-1">
        <View className="flex-row items-center gap-1">
          <HugeiconsIcon icon={StarIcon} size={16} color={colors.ink} strokeWidth={2} />
          <AppText variant="bodyStrong">
            {/* Nobody has rated them yet: the word, never a 0.0 that reads as a bad score. */}
            {partner.rating > 0 ? partner.rating.toFixed(1) : t('New')}
          </AppText>
        </View>
        <View className="flex-row items-center gap-1">
          <HugeiconsIcon
            icon={CheckmarkCircle02Icon}
            size={16}
            color={colors.muted}
            strokeWidth={2}
          />
          <AppText variant="caption" className="text-muted">
            {/* The count first, then the word, so one line serves both languages. */}
            {`${partner.completedOrders} ${t('Completed')}`}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}
