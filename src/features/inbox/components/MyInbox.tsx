import { useMemo } from 'react';
import { FlashList } from '@shopify/flash-list';
import { View } from 'react-native';
import { TAB_BAR_SPACE, useChromeScroll, useRefresh } from '@/components/layout';
import { EmptyState, ROW_GAP, ROW_GUTTER, Skeleton, placeInStack } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useInboxThreads } from '../hooks/useInbox';
import type { InboxThread } from '../inbox.types';
import { ThreadRow } from './ThreadRow';

/**
 * The person's own threads, one per partner. Only ever drawn for someone signed in: the whole Inbox tab is
 * behind that gate (`InboxScreen`).
 */
export function MyInbox({
  search,
  onOpen,
}: {
  /** The header's search pill: here it narrows the list by who the thread is with. */
  search: string;
  /** The row's thread and who it is with: the screen decides whether that opens them or the chat. */
  onOpen: (thread: InboxThread, who: { id: string }) => void;
}) {
  const viewerId = useAuthStore((state) => state.user?.id);
  const { threads, withWhom, isLoading, isError, refetch } = useInboxThreads();

  const shown = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return threads;
    return threads.filter((thread) => withWhom(thread).name.toLowerCase().includes(needle));
    // `withWhom` is derived from the viewer, who does not change while this list is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threads, search]);

  const refreshControl = useRefresh(refetch);
  const chromeScroll = useChromeScroll();

  if (isLoading) {
    return (
      <View style={{ paddingHorizontal: ROW_GUTTER, gap: ROW_GAP }}>
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-[92px] w-full rounded-[4px]" />
        ))}
      </View>
    );
  }

  if (isError) {
    return (
      <EmptyState title="Could not load your messages" actionLabel="Try again" onAction={refetch} />
    );
  }

  return (
    <FlashList
      data={shown}
      keyExtractor={(thread) => thread.id}
      renderItem={({ item, index }) => (
        <ThreadRow
          thread={item}
          who={withWhom(item)}
          viewerId={viewerId}
          place={placeInStack(index, shown.length)}
          onPress={() => onOpen(item, withWhom(item))}
        />
      )}
      refreshControl={refreshControl}
      {...chromeScroll}
      contentContainerStyle={{ paddingHorizontal: ROW_GUTTER, paddingBottom: TAB_BAR_SPACE }}
      ItemSeparatorComponent={() => <View style={{ height: ROW_GAP }} />}
      ListEmptyComponent={
        search.trim() ? (
          <EmptyState title="Nothing matched." />
        ) : (
          <EmptyState
            title="No messages yet"
            hint="Order from a partner on the Services tab to start talking."
          />
        )
      }
      keyboardShouldPersistTaps="handled"
    />
  );
}
