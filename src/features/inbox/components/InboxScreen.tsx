import { useState } from 'react';
import { router } from 'expo-router';
import { BrandHeader, CollapsingChrome, Screen } from '@/components/layout';
import { EmptyState } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useT } from '@/lib/i18n';
import { can } from '@/lib/permissions';
import { toast } from '@/lib/toast';
import { useAuthStore } from '@/store/useAuthStore';
import { userRole } from '@/types/user.types';
import { useDirectoryFilters } from '../hooks/useDirectoryFilters';
import { useOpenThread } from '../hooks/useInbox';
import type { DirectoryPartner } from '../inbox.types';
import { InboxTabs, type InboxSide } from './InboxTabs';
import { MyInbox } from './MyInbox';
import { PartnerDirectory } from './PartnerDirectory';

/**
 * The Inbox tab: on the left the person's own threads, one per partner, and on the right the directory of
 * who they could talk to (owner's screens, 2026-12-31).
 *
 * **The whole tab needs an account** (owner, 2026-12-31): signed out it asks to log in, exactly as Orders
 * does, and neither half is shown. The catalog is the one thing a guest browses.
 *
 * **Only a client gets the right half** (`inbox.findPartners`, owner 2026-12-31). A partner or a specialist
 * has one list and no directory: they answer whoever wrote to them, and never go looking for people to
 * write to.
 */
export function InboxScreen() {
  const t = useT();
  const signedIn = useIsSignedIn();
  const canFindPartners = can(userRole(useAuthStore((state) => state.user)), 'inbox.findPartners');
  const [pickedSide, setSide] = useState<InboxSide>('MINE');
  const side: InboxSide = canFindPartners ? pickedSide : 'MINE';
  const [search, setSearch] = useState('');
  const filters = useDirectoryFilters();
  const openThread = useOpenThread();

  const openChat = (conversationId: string) =>
    router.push({ pathname: '/chat/[id]', params: { id: conversationId } });

  // Nobody reaches this without an account: the whole tab is behind the gate below.
  const openWith = (partner: DirectoryPartner) =>
    openThread.mutate(
      { partnerId: partner.userId, serviceId: filters.serviceId },
      {
        onSuccess: (thread) => openChat(thread.id),
        onError: () => toast.error('Could not open this chat'),
      }
    );

  // Browsing the catalog needs no account; everything in here is between this person and a partner.
  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']}>
        <BrandHeader search={search} onSearch={setSearch} placeholder={t('Search messages')} />
        <EmptyState
          title="Log in to see your inbox"
          hint="Your chats with partners live in your account."
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top']}>
      <CollapsingChrome>
        <BrandHeader
          search={search}
          onSearch={setSearch}
          placeholder={side === 'MINE' ? t('Search messages') : t('Search partners')}
        />
        {canFindPartners ? (
          <InboxTabs side={side} onSide={setSide} kind={filters.kind} onKind={filters.pickKind} />
        ) : null}
      </CollapsingChrome>

      {side === 'MINE' ? (
        <MyInbox search={search} onOpen={openChat} />
      ) : (
        <PartnerDirectory filters={filters} search={search} onOpen={openWith} />
      )}
    </Screen>
  );
}
