import { useEffect, useMemo } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import type { RecordedVoice } from '@/hooks/useVoiceRecorder';
import { pickPdf } from '@/lib/file-upload';
import type { PickedImage } from '@/lib/image-upload';
import { getSocket } from '@/lib/socket';
import { setOpenSupportThread } from '../support-open';
import { supportService, SUPPORT_PAGE_SIZE } from '../support.service';
import type { SupportMessage, SupportNotificationEvent } from '../support.types';

const NO_MESSAGES: SupportMessage[] = [];

/**
 * My own Support thread: it is made the first time Support is opened (`POST
 * /support-chat/me`), exactly as the web makes it. Signed out there is none.
 */
export function useSupportThread(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.support.thread,
    queryFn: supportService.openOwnThread,
    enabled,
  });
}

/**
 * My Support thread at a glance: the unread count and what was said last.
 * The pinned Support row reads it; so does the profile's way in, through
 * `useSupportUnread` below — one query, one request.
 */
export function useMyThreadSummary(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.support.mine,
    queryFn: supportService.mine,
    enabled,
  }).data;
}

/** My unread count, for the dot on the Support row. No clock: the socket says when Support writes. */
export function useSupportUnread(enabled: boolean) {
  return useMyThreadSummary(enabled)?.unreadCount ?? 0;
}

/**
 * The thread's messages, oldest first, a page at a time, kept live by the
 * socket and marked read as new ones arrive — the web's `useSupportMessages`
 * on a phone.
 */
export function useSupportMessages(threadId: string | null) {
  const queryClient = useQueryClient();
  const key = queryKeys.support.messages(threadId ?? '');

  const pages = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => supportService.messages(threadId!, pageParam),
    initialPageParam: undefined as string | undefined,
    // A full page means there may be older ones: ask for those before its first message.
    getNextPageParam: (page) => (page.length < SUPPORT_PAGE_SIZE ? undefined : page[0]?.id),
    enabled: threadId !== null,
  });

  const loaded = pages.data?.pages;
  const messages = useMemo(
    () => (loaded ? [...loaded].reverse().flat() : NO_MESSAGES),
    [loaded]
  );

  // While this thread is on screen, a message in it does not also ring (`useSupportAlerts`).
  useEffect(() => {
    if (!threadId) return;
    setOpenSupportThread(threadId);
    return () => setOpenSupportThread(null);
  }, [threadId]);

  // Live while the screen is open: Support's reply arrives as `supportNotification`.
  useEffect(() => {
    if (!threadId) return;
    const socket = getSocket();
    if (!socket.connected) socket.connect();

    const onNotification = (event: SupportNotificationEvent) => {
      if (event.threadId !== threadId) return;
      void queryClient.invalidateQueries({ queryKey: key });
    };
    socket.on('supportNotification', onNotification);

    return () => {
      socket.off('supportNotification', onNotification);
    };
    // `key` is derived from the thread id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId, queryClient]);

  // Reading it clears my unread count, so the dot never counts what I am looking at.
  const newestId = messages.at(-1)?.id;
  useEffect(() => {
    if (!threadId || !newestId) return;
    void supportService.markRead(threadId).then(() => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.support.mine });
    });
  }, [threadId, newestId, queryClient]);

  return {
    messages,
    isLoading: pages.isLoading,
    older: {
      hasMore: Boolean(pages.hasNextPage),
      isLoading: pages.isFetchingNextPage,
      load: () => void pages.fetchNextPage(),
    },
    reload: async () => {
      await pages.refetch();
    },
  };
}

/** How far Support has read this thread: the ticks on my own messages. */
export function useSupportReadState(threadId: string | null) {
  const { data } = useQuery({
    queryKey: queryKeys.support.readState(threadId ?? ''),
    queryFn: () => supportService.readState(threadId!),
    enabled: threadId !== null,
    staleTime: 2000,
  });
  return data?.otherReadAt ?? null;
}

/**
 * Sending: words, a photo from the library, a PDF, or a recorded voice
 * message. Each lands in the same list the moment the server answers, so
 * nothing waits for a refresh.
 */
export function useSupportSend(threadId: string | null) {
  const queryClient = useQueryClient();
  const key = queryKeys.support.messages(threadId ?? '');

  const added = (message: SupportMessage | null) => {
    if (!message) return;
    void queryClient.invalidateQueries({ queryKey: key });
    void queryClient.invalidateQueries({ queryKey: queryKeys.support.readState(threadId ?? '') });
  };

  const send = useMutation({
    mutationFn: (text: string) => supportService.send(threadId!, text),
    onSuccess: added,
  });

  const sendImage = useMutation({
    mutationFn: ({ photo, caption }: { photo: PickedImage; caption: string }) =>
      supportService.sendImage(threadId!, photo, caption),
    onSuccess: added,
  });

  const sendDocument = useMutation({
    mutationFn: async () => {
      const picked = await pickPdf();
      if (!picked) return null;
      return supportService.sendDocument(threadId!, picked);
    },
    onSuccess: added,
  });

  const sendVoice = useMutation({
    mutationFn: (voice: RecordedVoice) => supportService.sendVoice(threadId!, voice),
    onSuccess: added,
  });

  return { send, sendImage, sendDocument, sendVoice };
}
