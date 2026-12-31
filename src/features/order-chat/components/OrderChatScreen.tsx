import { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Refreshable, Screen } from '@/components/layout';
import { EmptyState } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { OngoingCallBar } from '@/features/calls/components/OngoingCallBar';
import { useCall } from '@/features/calls/hooks/useCall';
import { toOrderSummary } from '@/features/orders/orders.types';
import { pickChatPhoto } from '@/lib/image-upload';
import { PublicProfileSheet } from '@/features/public-profile/components/PublicProfileSheet';
import { useAuthStore } from '@/store/useAuthStore';
import { useOrderChat } from '../hooks/useOrderChat';
import { useOrderReadState } from '../hooks/useOrderReadState';
import { useStatusLog } from '../hooks/useStatusLog';
import { firstFailure } from '@/features/chat/attach-failure';
import { ChatComposer } from '@/features/chat/components/ChatComposer';
import { ChatTimeline } from '@/features/chat/components/ChatTimeline';
import { StatusLogLine } from './StatusLogLine';
import { OrderCard } from './OrderCard';
import { OrderChatGate } from './OrderChatGate';
import { OrderChatBanners } from './OrderChatBanners';
import { OrderChatHeader } from './OrderChatHeader';
import { OrderChatCards } from './cards/OrderChatCards';
import { OrderActionsHost } from './actions/OrderActionsHost';
import { OrderDetailsSheet } from './details/OrderDetailsSheet';
import { OrderStatusHost } from './status/OrderStatusHost';

/**
 * One order: its card, everything said about it, and the box to say more.
 * The same screen for Client, Partner and Specialist — who the other side is
 * follows from the role, as it does in the list.
 */
export function OrderChatScreen({ orderId }: { orderId: string }) {
  const signedIn = useIsSignedIn();
  const viewer = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.activeRole);
  const { order, messages, isLoading, isError, isForbidden, hasNoChat, send, sendImage, sendVoice, reload } =
    useOrderChat(orderId, signedIn);
  /*
   * The status moves and the read ticks are this order's, so they are only worth asking for once
   * the order itself has been read. They each poll on their own timer, so left ungated they kept
   * asking every 20 and 30 seconds for an order the server had already refused (owner's log,
   * 2026-12-31).
   */
  const canRead = signedIn && Boolean(order);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // Everything about the order, the web's right-hand panel: the number opens it.
  const [detailsOpen, setDetailsOpen] = useState(false);
  // The + : every action of this order lives behind it.
  const [plusOpen, setPlusOpen] = useState(false);
  // Whose profile the header's photo opened; null while none is open.
  const [person, setPerson] = useState<string | null>(null);
  // Why the last photo or call did not go, said once above the message box.
  const [notice, setNotice] = useState<string | null>(null);
  const { startCall, isInCall } = useCall();
  const call = useCallback(() => {
    setNotice(null);
    void startCall({ scope: 'ORDER', scopeId: orderId }).then(setNotice);
  }, [orderId, startCall]);
  const statusLog = useStatusLog(orderId, canRead);
  // The status moves drawn where they happened, between the messages: the chat itself knows nothing about
  // orders, so this screen hands them over already drawn (ChatTimeline's `extras`).
  const statusEntries = useMemo(
    () =>
      statusLog.map((entry) => ({
        id: entry.id,
        at: entry.createdAt,
        node: <StatusLogLine entry={entry} />,
      })),
    [statusLog]
  );
  const readState = useOrderReadState(orderId, canRead);
  const toBottom = useCallback(() => scroller.current?.scrollToEnd({ animated: false }), []);

  if (!signedIn || isLoading || !order) {
    return (
      <OrderChatGate
        signedIn={signedIn}
        isForbidden={isForbidden}
        isError={isError}
        onRetry={reload}
      />
    );
  }

  // Whose photo the header shows: the other side of this order, as the list reads it.
  const otherSideId =
    (role === 'CLIENT' ? order.partner?.user?.id : order.client?.user?.id) ?? null;

  return (
    <Screen padded={false} edges={['top', 'bottom']}>
      <OrderChatHeader
        order={toOrderSummary(order, role)}
        onOpenDetails={() => setDetailsOpen(true)}
        onOpenPerson={otherSideId ? () => setPerson(otherSideId) : undefined}
        status={<OrderStatusHost order={order} role={role} viewerId={viewer?.id} />}
      />

      {/* Paused, or the work is done and the office is checking the amounts. */}
      <OrderChatBanners order={order} />

      {/* A call is running in this order and this person is not in it. */}
      <OngoingCallBar scope="ORDER" scopeId={orderId} />

      <Refreshable
        ref={scroller}
        onRefresh={reload}
        onContentSizeChange={toBottom}
        contentContainerClassName="gap-3 p-4"
      >
        <OrderCard
          order={order}
          // Only the client pays this bill; a worker sees the state, not a button.
          onPayNow={role === 'CLIENT' ? () => router.push('/due') : undefined}
          onOpenDetails={() => setDetailsOpen(true)}
        />

        <ChatTimeline
          messages={messages}
          extras={statusEntries}
          readState={readState}
          viewerId={viewer?.id}
          onCall={hasNoChat ? undefined : call}
        />

        {/* What the order is waiting on right now: the price, the clock, the
            finished work. Nearest the message box, so the thing to do next is
            the first thing seen. */}
        <OrderChatCards order={order} role={role} />

        {hasNoChat ? (
          <View className="py-6">
            <EmptyState
              title="This order has no chat yet"
              hint="It opens once the order is with a partner."
            />
          </View>
        ) : null}
      </Refreshable>

      <ChatComposer
        onPlus={() => setPlusOpen(true)}
        onSend={(text) => send.mutate(text)}
        onPickPhoto={sendImage ? pickChatPhoto : undefined}
        onSendPhoto={(photo, caption) => sendImage?.mutate({ photo, caption })}
        sendingPhoto={sendImage?.isPending}
        onSendVoice={sendVoice ? (voice) => sendVoice.mutate(voice) : undefined}
        sendingVoice={sendVoice?.isPending}
        onCall={hasNoChat ? undefined : call}
        calling={isInCall}
        notice={notice ?? firstFailure(sendImage, sendVoice)}
        sending={send.isPending}
        disabled={hasNoChat}
      />

      <OrderDetailsSheet order={order} open={detailsOpen} onClose={() => setDetailsOpen(false)} />

      <PublicProfileSheet userId={person} onClose={() => setPerson(null)} />

      <OrderActionsHost
        order={order}
        role={role}
        open={plusOpen}
        onClose={() => setPlusOpen(false)}
      />
    </Screen>
  );
}
