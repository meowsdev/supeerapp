import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import type { PickedImage } from '@/lib/image-upload';
import { getSocket } from '@/lib/socket';
import type { RecordedVoice } from '@/hooks/useVoiceRecorder';
import { chatService } from '../chat.service';
import type { ChatMessage } from '../chat.types';

/**
 * One conversation's messages, live: the list oldest-first, the three ways to add to it, and the socket that
 * keeps it moving while the screen is open.
 *
 * Every chat in the app does exactly this, so it is written once. What differs is only which conversation and
 * which tab of it: `orderId` is the order whose tab these messages are in, and left out it is the
 * conversation's own thread -- all a direct thread with a partner has.
 */
export function useConversation(
  conversationId: string | undefined,
  orderId?: string | null,
  enabled = true
) {
  const queryClient = useQueryClient();
  const key = queryKeys.chat.messages(conversationId ?? '', orderId ?? undefined);
  const on = enabled && Boolean(conversationId);

  const messages = useQuery({
    queryKey: key,
    // The backend answers newest first; a chat reads oldest first.
    queryFn: async () => (await chatService.messages(conversationId!, orderId)).slice().reverse(),
    enabled: on,
  });

  /** Puts a message in the list, unless it is already there (it arrives by socket as well as by answer). */
  const keep = (message: ChatMessage) =>
    queryClient.setQueryData<ChatMessage[]>(key, (current = []) =>
      current.some((one) => one.id === message.id) ? current : [...current, message]
    );

  // Live while the screen is open: join the room, add what arrives, leave on the way out.
  useEffect(() => {
    if (!on || !conversationId) return;
    const socket = getSocket();
    if (!socket.connected) socket.connect();
    socket.emit('joinConversation', { conversationId });

    const onMessage = (message: ChatMessage) => {
      if (message.sessionId !== conversationId) return;
      // A conversation holds one tab per order beside its own thread: only this tab's messages belong here.
      if ((message.orderId ?? null) !== (orderId ?? null)) return;
      keep(message);
    };
    socket.on('newMessage', onMessage);

    return () => {
      socket.off('newMessage', onMessage);
      socket.emit('leaveRoom', { conversationId });
    };
    // `key` and `keep` are both derived from the two ids below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, conversationId, orderId, queryClient]);

  const send = useMutation({
    mutationFn: (text: string) => chatService.send(conversationId!, orderId, text),
    onSuccess: keep,
  });

  // A photo: picked in the box, then uploaded and sent as an IMAGE message
  // with whatever was typed as its caption — the web's own two steps.
  const sendImage = useMutation({
    mutationFn: ({ photo, caption }: { photo: PickedImage; caption: string }) =>
      chatService.sendImage(conversationId!, orderId, photo, caption),
    onSuccess: keep,
  });

  // A recorded voice message: uploaded and sent, then added like any other.
  const sendVoice = useMutation({
    mutationFn: (voice: RecordedVoice) => chatService.sendVoice(conversationId!, orderId, voice),
    onSuccess: keep,
  });

  return {
    messages: messages.data ?? [],
    isLoading: messages.isLoading,
    isError: messages.isError,
    refetch: messages.refetch,
    send,
    /** Left out until the conversation exists, so the attach button cannot fail silently. */
    sendImage: conversationId ? sendImage : null,
    sendVoice: conversationId ? sendVoice : null,
  };
}
