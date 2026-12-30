import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useReadOrderNotifications } from '@/features/notifications/hooks/useNotifications';
import { ordersService } from '@/features/orders/orders.service';
import type { PickedImage } from '@/lib/image-upload';
import { getSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';
import { orderChatService } from '../order-chat.service';
import type { RecordedVoice } from '@/hooks/useVoiceRecorder';
import type { ChatMessage } from '../order-chat.types';

/**
 * One order's screen in one hook: the order itself, the conversation it is
 * talked over in, that order's messages oldest-first, and the socket that
 * keeps them live while the screen is open.
 */
export function useOrderChat(orderId: string, enabled = true) {
  const queryClient = useQueryClient();
  const isClient = useAuthStore((state) => state.activeRole) === 'CLIENT';

  // Opening the order reads every notification about it: the bell must never
  // keep counting news the person is looking at.
  const readOrderNotifications = useReadOrderNotifications();
  useEffect(() => {
    if (enabled) readOrderNotifications(orderId);
  }, [enabled, orderId, readOrderNotifications]);

  const order = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => ordersService.full(orderId),
    enabled,
  });

  const serviceId = order.data?.serviceId;
  const conversation = useQuery({
    queryKey: queryKeys.chat.conversation(orderId),
    queryFn: () => orderChatService.conversation(orderId, serviceId!, isClient),
    enabled: enabled && Boolean(serviceId),
    // No chat yet (an unassigned order nobody has taken) is an answer, not a fault.
    retry: false,
  });

  const conversationId = conversation.data?.id;
  const messagesKey = queryKeys.chat.messages(conversationId ?? '', orderId);

  const messages = useQuery({
    queryKey: messagesKey,
    // The backend answers newest first; a chat reads oldest first.
    queryFn: async () =>
      (await orderChatService.messages(conversationId!, orderId)).slice().reverse(),
    enabled: enabled && Boolean(conversationId),
  });

  // Live while the screen is open: join the room, add what arrives, leave on the way out.
  useEffect(() => {
    if (!conversationId) return;
    const socket = getSocket();
    if (!socket.connected) socket.connect();
    socket.emit('joinConversation', { conversationId });

    const onMessage = (message: ChatMessage) => {
      if (message.sessionId !== conversationId || message.orderId !== orderId) return;
      queryClient.setQueryData<ChatMessage[]>(messagesKey, (current = []) =>
        current.some((one) => one.id === message.id) ? current : [...current, message]
      );
    };
    socket.on('newMessage', onMessage);

    return () => {
      socket.off('newMessage', onMessage);
      socket.emit('leaveRoom', { conversationId });
    };
    // messagesKey is derived from the two ids below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, orderId, queryClient]);

  const send = useMutation({
    mutationFn: (text: string) => orderChatService.send(conversationId!, orderId, text),
    onSuccess: (message) => {
      queryClient.setQueryData<ChatMessage[]>(messagesKey, (current = []) =>
        current.some((one) => one.id === message.id) ? current : [...current, message]
      );
    },
  });

  // A photo: picked in the box, then uploaded and sent as an IMAGE message
  // with whatever was typed as its caption — the web's own two steps.
  const sendImage = useMutation({
    mutationFn: ({ photo, caption }: { photo: PickedImage; caption: string }) =>
      orderChatService.sendImage(conversationId!, orderId, photo, caption),
    onSuccess: (message) => {
      queryClient.setQueryData<ChatMessage[]>(messagesKey, (current = []) =>
        current.some((one) => one.id === message.id) ? current : [...current, message]
      );
    },
  });

  // A recorded voice message: uploaded and sent, then added like any other.
  const sendVoice = useMutation({
    mutationFn: (voice: RecordedVoice) =>
      orderChatService.sendVoice(conversationId!, orderId, voice),
    onSuccess: (message) => {
      queryClient.setQueryData<ChatMessage[]>(messagesKey, (current = []) =>
        current.some((one) => one.id === message.id) ? current : [...current, message]
      );
    },
  });

  const reload = async () => {
    await Promise.all([
      order.refetch(),
      conversation.refetch(),
      conversationId ? messages.refetch() : Promise.resolve(),
    ]);
  };

  return {
    order: order.data,
    messages: messages.data ?? [],
    isLoading: order.isLoading || conversation.isPending,
    isError: order.isError,
    /** No conversation exists for this order yet. */
    hasNoChat: conversation.isError,
    send,
    /** Left out until the chat exists, so the attach button cannot fail silently. */
    sendImage: conversationId ? sendImage : null,
    sendVoice: conversationId ? sendVoice : null,
    reload,
  };
}
