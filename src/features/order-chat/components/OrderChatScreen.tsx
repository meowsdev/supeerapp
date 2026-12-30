import { useCallback, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Refreshable, Screen } from '@/components/layout';
import { EmptyState, LoadingState } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { OngoingCallBar } from '@/features/calls/components/OngoingCallBar';
import { useCall } from '@/features/calls/hooks/useCall';
import { toOrderSummary } from '@/features/orders/orders.types';
import { pickChatPhoto } from '@/lib/image-upload';
import { useAuthStore } from '@/store/useAuthStore';
import { useOrderChat } from '../hooks/useOrderChat';
import { firstFailure } from '../attach-failure';
import { ChatComposer } from './ChatComposer';
import { ChatTimeline } from './ChatTimeline';
import { OrderCard } from './OrderCard';
import { OrderChatHeader } from './OrderChatHeader';
import { OrderChatCards } from './cards/OrderChatCards';
import { OrderDetailsSheet } from './details/OrderDetailsSheet';
import { OrderStatusButton } from './status/OrderStatusButton';
import { StatusChangeSheet } from './status/StatusChangeSheet';
import { StatusMenuSheet } from './status/StatusMenuSheet';
import { currentLook, statusMoves, type StatusMove } from './status/order-status-moves';

/**
 * One order: its card, everything said about it, and the box to say more.
 * The same screen for Client, Partner and Specialist — who the other side is
 * follows from the role, as it does in the list.
 */
export function OrderChatScreen({ orderId }: { orderId: string }) {
  const signedIn = useIsSignedIn();
  const viewer = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.activeRole);
  const { order, messages, isLoading, isError, hasNoChat, send, sendImage, sendVoice, reload } =
    useOrderChat(orderId, signedIn);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // Everything about the order, the web's right-hand panel: the number opens it.
  const [detailsOpen, setDetailsOpen] = useState(false);
  // The status box: the list of moves, then the form behind the one picked.
  const [menuOpen, setMenuOpen] = useState(false);
  const [move, setMove] = useState<StatusMove | null>(null);
  // Why the last photo or call did not go, said once above the message box.
  const [notice, setNotice] = useState<string | null>(null);
  const { startCall, isInCall } = useCall();
  const call = useCallback(() => {
    setNotice(null);
    void startCall({ scope: 'ORDER', scopeId: orderId }).then(setNotice);
  }, [orderId, startCall]);
  const toBottom = useCallback(() => scroller.current?.scrollToEnd({ animated: false }), []);

  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']} background="bg-field">
        <EmptyState
          title="Log in to see this order"
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  if (isLoading || !order) {
    return (
      <Screen padded={false} edges={['top']} background="bg-field">
        {isError ? (
          <EmptyState title="Could not load this order" actionLabel="Try again" onAction={reload} />
        ) : (
          <LoadingState />
        )}
      </Screen>
    );
  }

  // Where this person may move the order; with none, the box is only a label.
  const moves = statusMoves(order, role, viewer?.id);

  return (
    <Screen padded={false} edges={['top', 'bottom']} background="bg-field">
      <OrderChatHeader
        order={toOrderSummary(order, role)}
        onOpenDetails={() => setDetailsOpen(true)}
        status={
          <OrderStatusButton
            look={currentLook(order)}
            canChange={moves.length > 0}
            onPress={() => setMenuOpen(true)}
          />
        }
      />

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
          onPayNow={() => router.push('/due')}
          onOpenDetails={() => setDetailsOpen(true)}
        />

        <ChatTimeline
          messages={messages}
          viewerId={viewer?.id}
          onCall={hasNoChat ? undefined : call}
        />

        {/* What the order is waiting on right now: the price, the clock, the
            finished job. Nearest the message box, so the newest thing to do
            is the first thing seen. */}
        <OrderChatCards order={order} role={role} viewerId={viewer?.id} />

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

      <OrderDetailsSheet
        order={order}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
      />

      <StatusMenuSheet
        open={menuOpen}
        moves={moves}
        onClose={() => setMenuOpen(false)}
        onPick={(picked) => {
          setMenuOpen(false);
          setMove(picked);
        }}
      />

      <StatusChangeSheet orderId={order.id} move={move} onClose={() => setMove(null)} />
    </Screen>
  );
}
