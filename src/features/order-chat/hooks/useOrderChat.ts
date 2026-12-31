import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useConversation } from '@/features/chat/hooks/useConversation';
import { useReadOrderNotifications } from '@/features/notifications/hooks/useNotifications';
import { ordersService } from '@/features/orders/orders.service';
import { useAuthStore } from '@/store/useAuthStore';
import { orderChatService } from '../order-chat.service';

/**
 * One order's screen in one hook: the order itself, the conversation it is
 * talked over in, and that order's tab of it, live.
 *
 * The messages themselves are every chat's job (`useConversation`); what is
 * the order's alone is which conversation it is talked over in, and reading
 * the news about it.
 */
export function useOrderChat(orderId: string, enabled = true) {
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

  const chat = useConversation(conversation.data?.id, orderId, enabled);

  const reload = async () => {
    await Promise.all([order.refetch(), conversation.refetch(), chat.refetch()]);
  };

  /*
   * 403, not a fault: the order was given to someone else, or this account is no longer on it.
   * Telling the two apart is what stops the screen offering "Try again" for something that will
   * never succeed (owner's log, 2026-12-31).
   */
  const status = (order.error as { response?: { status?: number } } | null)?.response?.status;

  return {
    order: order.data,
    messages: chat.messages,
    isLoading: order.isLoading || conversation.isPending,
    isError: order.isError,
    /** The server read the session and still said no. */
    isForbidden: status === 403 || status === 404,
    /** No conversation exists for this order yet. */
    hasNoChat: conversation.isError,
    send: chat.send,
    sendImage: chat.sendImage,
    sendVoice: chat.sendVoice,
    reload,
  };
}
