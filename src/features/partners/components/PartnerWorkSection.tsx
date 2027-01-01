import { useMemo } from 'react';
import { router } from 'expo-router';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowRight01Icon, HandshakeIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, Price, RemotePicture, SectionCard } from '@/components/ui';
import { useMainServices } from '@/features/catalog/hooks/useCatalog';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { PartnerPage, PartnerSkill } from '../partner-page.types';

/** The picture beside a package's name, the size the catalog rows use. */
const THUMB = 44;

/**
 * **What this partner does — and nothing else.** Every row is one of their own packages, the ones they
 * have switched on for themselves (`ServiceAssignee`); the catalog's other work is not here, and nor is
 * any other partner's. The backend answers their page with their own assignments alone, so a row that is
 * drawn is a row they have taken on.
 *
 * The packages sit under the main service they belong to, the way the catalog stacks them, and each one
 * opens the ordinary package page with this partner carried along: the same options at the same prices,
 * the order simply goes to them. What a package cannot price up front says so instead of showing a number
 * that would not hold — that work is agreed in the chat, through Custom order below.
 */
export function PartnerWorkSection({ page }: { page: PartnerPage }) {
  const t = useT();
  // Only for the headings: which main service each package of theirs belongs to.
  const { services } = useMainServices(page.kind);

  const groups = useMemo(() => {
    const byCategory = new Map<string, PartnerSkill[]>();
    for (const skill of page.skills) {
      const held = byCategory.get(skill.categoryId);
      if (held) held.push(skill);
      else byCategory.set(skill.categoryId, [skill]);
    }
    return [...byCategory].map(([categoryId, skills]) => ({
      categoryId,
      name: services.find((service) => service.id === categoryId)?.name ?? '',
      skills,
    }));
  }, [page.skills, services]);

  if (groups.length === 0) return null;

  return (
    <SectionCard title="What they do" icon={HandshakeIcon}>
      <AppText variant="caption" className="text-muted">
        {t('Pick a package, or order custom below and agree the price in the chat.')}
      </AppText>

      {groups.map((group) => (
        <View key={group.categoryId} className="gap-2">
          {group.name ? <AppText variant="label">{group.name}</AppText> : null}
          {group.skills.map((skill) => (
            <PackageRow key={skill.id} skill={skill} partnerUserId={page.userId} />
          ))}
        </View>
      ))}
    </SectionCard>
  );
}

/** One package of theirs: what it is, what it costs, and the way into ordering it. */
function PackageRow({
  skill,
  partnerUserId,
}: {
  skill: PartnerSkill;
  partnerUserId: string;
}) {
  const t = useT();
  const priced = skill.isFixedPrice && skill.basePrice > 0;

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/package/[id]',
          params: { id: skill.id, partnerId: partnerUserId },
        })
      }
      className="flex-row items-center gap-3 rounded-xl bg-surface p-2.5"
    >
      <RemotePicture source={skill.imageUrl} size={THUMB} rounded={10} />
      <View className="min-w-0 flex-1 gap-0.5">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {skill.name}
        </AppText>
        {priced ? (
          <Price amount={skill.basePrice} prefix={t('Starts from')} />
        ) : (
          <AppText variant="caption" className="text-muted">
            {t('Price after the job is seen')}
          </AppText>
        )}
      </View>
      <HugeiconsIcon icon={ArrowRight01Icon} size={18} color={colors.muted} strokeWidth={2} />
    </Pressable>
  );
}
