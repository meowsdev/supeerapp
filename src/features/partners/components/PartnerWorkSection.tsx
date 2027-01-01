import { useMemo } from 'react';
import { HandshakeIcon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard } from '@/components/ui';
import { useMainServices } from '@/features/catalog/hooks/useCatalog';
import type { PartnerPage, PartnerSkill } from '../partner-page.types';

/**
 * **What this partner does — and nothing else.** Every line is one of their own skills, the work they
 * have switched on for themselves (`ServiceAssignee`); the catalog's other work is not here, and nor is
 * any other partner's.
 *
 * **It is a list, not a shop** (owner, 2027-01-01). The packages with their prices and Tap to Schedule
 * were taken off this page: ordering from a partner's profile is always a **custom order**, where the
 * price is agreed in the chat of that order. So this section only answers "what do they do", and the one
 * button below is how the work starts. Their packages are still ordered the ordinary way, on the
 * service's own page.
 */
export function PartnerWorkSection({ page }: { page: PartnerPage }) {
  // Only for the headings: which main service each skill of theirs sits under.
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
      {groups.map((group) => (
        <View key={group.categoryId} className="gap-2 rounded-xl bg-surface p-3">
          {group.name ? <AppText variant="bodyStrong">{group.name}</AppText> : null}
          <View className="flex-row flex-wrap gap-1.5">
            {group.skills.map((skill) => (
              <View key={skill.id} className="rounded-full bg-white px-2.5 py-1">
                <AppText variant="caption" className="text-ink">
                  {skill.name}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      ))}
    </SectionCard>
  );
}
