import { useState } from 'react';
import { router } from 'expo-router';
import { BrandHeader, CollapsingChrome, Screen } from '@/components/layout';
import { Fab } from '@/components/ui';
import { PartnerCategoryChips } from '@/features/partners/components/PartnerCategoryChips';
import { PartnerList } from '@/features/partners/components/PartnerList';
import { usePartnerFilters } from '@/features/partners/hooks/usePartnerFilters';
import { useT } from '@/lib/i18n';
import type { ServiceKind } from '../catalog.types';
import { CatalogModeTabs, type CatalogMode } from './CatalogModeTabs';
import { ServiceGroupChips } from './ServiceGroupChips';
import { ServiceList } from './ServiceList';

/**
 * The app's first screen, open to everyone: the catalog, as the web shows it.
 * Nothing here asks who you are; the question comes at the order.
 *
 * It shows one of two lists, and the toggle on the left of the tabs says which (owner, 2027-01-01):
 * **the services**, where it starts, or **the partners** who do them. The kind of work and the
 * category chips stay where they are and narrow whichever list is open, so finding a person is the
 * same few taps as finding a service.
 *
 * The three bands above the list all have a fixed height, so the list starts in the same place
 * whether there is one row or a thousand. Reading a long list rolls them away (`CollapsingChrome`);
 * scrolling back brings them in.
 */
export function ServicesScreen() {
  const t = useT();
  const [mode, setMode] = useState<CatalogMode>('SERVICES');
  const [kind, setKind] = useState<ServiceKind>('HOME');
  const [groupId, setGroupId] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const partnerFilters = usePartnerFilters();

  function pickKind(next: ServiceKind) {
    setKind(next);
    // A category belongs to one kind, so nothing picked under the old one survives the switch.
    setGroupId(undefined);
    partnerFilters.clear();
  }

  const partners = mode === 'PARTNERS';

  return (
    <Screen padded={false} edges={['top']}>
      <CollapsingChrome>
        <BrandHeader
          search={search}
          onSearch={setSearch}
          placeholder={partners ? t('Search partners') : t('Search services')}
        />
        <CatalogModeTabs mode={mode} onMode={setMode} kind={kind} onKind={pickKind} />
        {partners ? (
          <PartnerCategoryChips kind={kind} filters={partnerFilters} />
        ) : (
          <ServiceGroupChips kind={kind} groupId={groupId} onSelect={setGroupId} />
        )}
      </CollapsingChrome>

      {partners ? (
        <PartnerList
          kind={kind}
          filters={partnerFilters}
          search={search}
          /* A card opens who they are, never a chat: work with a partner starts at an order. */
          onOpen={(partner) =>
            router.push({ pathname: '/partner/[id]', params: { id: partner.userId } })
          }
        />
      ) : (
        <ServiceList kind={kind} groupId={groupId} search={search} />
      )}

      {/* A custom request is open to a guest: the form asks for their number at the end. */}
      <Fab onPress={() => router.push('/order/new')} />
    </Screen>
  );
}
