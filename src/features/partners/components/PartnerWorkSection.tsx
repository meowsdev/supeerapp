import { useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon, HandshakeIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, SectionCard, Skeleton } from '@/components/ui';
import { queryKeys } from '@/constants/query-keys';
import { catalogService } from '@/features/catalog/catalog.service';
import { PackageCard } from '@/features/catalog/components/PackageCard';
import { useMainServices } from '@/features/catalog/hooks/useCatalog';
import type { CatalogSubServiceCard } from '@/features/catalog/catalog.types';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { PartnerPage } from '../partner-page.types';

/**
 * **What this partner does — and nothing else.** Every card is one of their own packages, the ones they
 * have switched on for themselves (`ServiceAssignee`); the catalog's other work is not here, and nor is
 * any other partner's. The backend answers their page with their own assignments alone, and the catalog
 * read below is then narrowed to exactly those ids.
 *
 * **The cards are the catalog's own cards** (`PackageCard`), nothing drawn twice: the same picture, price,
 * option picker and Tap to Schedule a client sees on a service's page. The only difference is where the
 * order goes — this partner, picked by the client, with no offer wave.
 *
 * The packages sit under the main service they belong to, and each service **folds away** (owner,
 * 2027-01-01): a partner with many skills would otherwise be a long scroll. The first is open, the rest
 * wait to be asked for.
 */
export function PartnerWorkSection({ page }: { page: PartnerPage }) {
  const t = useT();
  // Only for the headings: which main service each package of theirs belongs to.
  const { services } = useMainServices(page.kind);

  const categoryIds = useMemo(
    () => [...new Set(page.skills.map((skill) => skill.categoryId))],
    [page.skills]
  );
  const skillIds = useMemo(() => new Set(page.skills.map((skill) => skill.id)), [page.skills]);

  /*
   * One catalog read per main service, on the very key the service page uses: a client who has already
   * opened that service pays for nothing here, and the cards are the same objects either way.
   */
  const reads = useQueries({
    queries: categoryIds.map((categoryId) => ({
      queryKey: queryKeys.catalog.service(categoryId),
      queryFn: () => catalogService.mainService(categoryId),
      staleTime: 60_000,
    })),
  });

  const groups = categoryIds.map((categoryId, index) => ({
    categoryId,
    name: services.find((service) => service.id === categoryId)?.name ?? reads[index]?.data?.name ?? '',
    isLoading: reads[index]?.isLoading ?? false,
    // Their own packages of this service, and no others.
    packs: (reads[index]?.data?.services ?? []).filter((pack) => skillIds.has(pack.id)),
  }));

  if (groups.length === 0) return null;

  return (
    <SectionCard title="What they do" icon={HandshakeIcon}>
      <AppText variant="caption" className="text-muted">
        {t('Pick a package, or order custom below and agree the price in the chat.')}
      </AppText>

      {groups.map((group, index) => (
        <ServiceGroup
          key={group.categoryId}
          group={group}
          partnerUserId={page.userId}
          startsOpen={index === 0}
        />
      ))}
    </SectionCard>
  );
}

type Group = {
  categoryId: string;
  name: string;
  isLoading: boolean;
  packs: CatalogSubServiceCard[];
};

/** One main service of theirs, folded: its name and how many packages, then the cards when it is opened. */
function ServiceGroup({
  group,
  partnerUserId,
  startsOpen,
}: {
  group: Group;
  partnerUserId: string;
  startsOpen: boolean;
}) {
  const t = useT();
  const [isOpen, setIsOpen] = useState(startsOpen);

  return (
    <View className="overflow-hidden rounded-xl border border-line">
      <Pressable
        onPress={() => setIsOpen((open) => !open)}
        className="flex-row items-center gap-2 bg-white px-3 py-2.5"
      >
        <AppText variant="bodyStrong" numberOfLines={1} className="flex-1">
          {group.name}
        </AppText>
        <AppText variant="caption" className="text-muted">
          {group.isLoading
            ? t('Loading...')
            : `${group.packs.length} ${t(group.packs.length === 1 ? 'package' : 'packages')}`}
        </AppText>
        <View style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
          <HugeiconsIcon icon={ArrowDown01Icon} size={18} color={colors.muted} strokeWidth={2} />
        </View>
      </Pressable>

      {isOpen ? (
        <View className="gap-2.5 border-t border-line bg-canvas p-2.5">
          {group.isLoading ? <Skeleton className="h-32 w-full rounded-2xl" /> : null}
          {!group.isLoading && group.packs.length === 0 ? (
            <AppText variant="caption" className="py-2 text-center text-muted">
              {t('Nothing published here yet.')}
            </AppText>
          ) : null}
          {group.packs.map((pack) => (
            <PackageCard
              key={pack.id}
              mainServiceId={group.categoryId}
              pack={pack}
              partnerUserId={partnerUserId}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
