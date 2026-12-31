import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { chatService } from '@/features/chat/chat.service';
import { useConversation } from '@/features/chat/hooks/useConversation';
import { useInboxThreads } from '@/features/inbox/hooks/useInbox';

/**
 * One thread with one partner: who it is with, everything said in it, and the box to say more.
 *
 * The messages are every chat's job (`useConversation`); what is this screen's own is who the other side
 * is -- read from the Inbox's own list, which already holds it -- and marking the thread read on arrival,
 * so the Inbox's count drops the moment it is opened.
 */
export function useDirectChat(conversationId: string, enabled = true) {
  const queryClient = useQueryClient();
  const { threads, withWhom, refetch: refetchThreads } = useInboxThreads();
  const thread = threads.find((one) => one.id === conversationId);

  const chat = useConversation(conversationId, null, enabled);

  // Opening the thread reads it: the tab's corner must never keep counting what is on the screen.
  const read = useQuery({
    queryKey: [...queryKeys.inbox.threads, 'read', conversationId],
    queryFn: async () => {
      await chatService.markRead(conversationId);
      return true;
    },
    enabled: enabled && Boolean(conversationId),
    staleTime: Infinity,
  });

  useEffect(() => {
    if (read.data) void queryClient.invalidateQueries({ queryKey: queryKeys.inbox.threads });
  }, [read.data, conversationId, queryClient]);

  const reload = async () => {
    await Promise.all([chat.refetch(), refetchThreads()]);
  };

  return {
    /** Who the thread is with. Undefined only while the list is still loading. */
    who: thread ? withWhom(thread) : undefined,
    messages: chat.messages,
    isLoading: chat.isLoading,
    isError: chat.isError,
    send: chat.send,
    sendImage: chat.sendImage,
    sendVoice: chat.sendVoice,
    reload,
  };
}
