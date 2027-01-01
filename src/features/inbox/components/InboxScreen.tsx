import { useState } from 'react';
import { router } from 'expo-router';
import { BrandHeader, CollapsingChrome, Screen } from '@/components/layout';
import { EmptyState } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import type { InboxThread } from '../inbox.types';
import { MyInbox } from './MyInbox';

/**
 * The Inbox tab: the person's own threads, one per partner, and nothing else (owner, 2027-01-01).
 * No tabs and no filters — who they are talking to is the whole list. Looking for somebody new
 * happens on the first tab, where the Partners toggle sits beside the services.
 *
 * **A client's row opens the partner, not the chat** (owner, 2027-01-01): the same rule the directory
 * follows, so a partner is read before they are written to, and their page is where the chat is opened
 * from. A worker's rows are their clients, who have no such page, so those open the chat as before.
 *
 * **The whole tab needs an account** (owner, 2026-12-31): signed out it asks to log in, exactly as
 * Orders does. The catalog is the one thing a guest browses.
 */
export function InboxScreen() {
  const t = useT();
  const signedIn = useIsSignedIn();
  const role = useAuthStore((state) => state.activeRole);
  const [search, setSearch] = useState('');

  const openRow = (thread: InboxThread, who: { id: string }) =>
    role === 'CLIENT' || role === null
      ? router.push({ pathname: '/partner/[id]', params: { id: who.id } })
      : router.push({ pathname: '/chat/[id]', params: { id: thread.id } });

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
        <BrandHeader search={search} onSearch={setSearch} placeholder={t('Search messages')} />
      </CollapsingChrome>

      <MyInbox search={search} onOpen={openRow} />
    </Screen>
  );
}
