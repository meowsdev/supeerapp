import { useCallback, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Refreshable, Screen } from '@/components/layout';
import { AppText, Button, EmptyState, LoadingState } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useCall } from '@/features/calls/hooks/useCall';
import { ChatComposer } from '@/features/order-chat/components/ChatComposer';
import { pickChatPhoto } from '@/lib/image-upload';
import { firstFailure } from '@/features/order-chat/attach-failure';
import { useMyOrders } from '@/features/orders/hooks/useMyOrders';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useSupportIdentity } from '../hooks/useSupportIdentity';
import {
  useSupportMessages,
  useSupportSend,
  useSupportThread,
} from '../hooks/useSupportChat';
import { SupportAttachSheet } from './SupportAttachSheet';
import { SupportCallGate } from './SupportCallGate';
import { SupportHeader } from './SupportHeader';
import { SupportTimeline } from './SupportTimeline';

/**
 * The person's own chat with the platform's staff — the web's Support, on a
 * phone: the same thread, the same messages, photos, PDFs and voice messages,
 * and the same 1-to-1 call. The office side (the staff directory, the support
 * lock) stays on the web.
 */
export function SupportScreen() {
  const t = useT();
  const signedIn = useIsSignedIn();
  const viewer = useAuthStore((state) => state.user);
  const thread = useSupportThread(signedIn);
  const threadId = thread.data?.threadId ?? null;
  const { identity } = useSupportIdentity();
  const { messages, isLoading, older, reload } = useSupportMessages(threadId);
  const { send, sendImage, sendDocument, sendVoice } = useSupportSend(threadId);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [attachOpen, setAttachOpen] = useState(false);
  // Why the last file or call did not go, said once above the message box.
  const [notice, setNotice] = useState<string | null>(null);

  // Calling Support with a running order first asks whether it is about the order.
  const { startCall, isInCall } = useCall();
  const orders = useMyOrders(undefined, signedIn);
  const [gateOpen, setGateOpen] = useState(false);

  const callSupport = useCallback(() => {
    setGateOpen(false);
    setNotice(null);
    if (threadId) void startCall({ scope: 'SUPPORT', scopeId: threadId }).then(setNotice);
  }, [startCall, threadId]);

  const call = useCallback(() => {
    const running = (orders.data ?? []).filter(
      (order) => order.group === 'ACTIVE' || order.group === 'REVISION'
    );
    if (running.length > 0) setGateOpen(true);
    else callSupport();
  }, [callSupport, orders.data]);

  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']} background="bg-field">
        <SupportHeader identity={identity} />
        <EmptyState
          title="Log in to message us"
          hint="Support answers in this chat."
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top', 'bottom']} background="bg-field">
      <SupportHeader identity={identity} />

      <Refreshable
        ref={scroller}
        onRefresh={async () => {
          await Promise.all([thread.refetch(), reload()]);
        }}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: false })}
        contentContainerClassName="gap-3 p-4"
      >
        {/* Older messages are a page back, as the web loads them on scrolling up. */}
        {older.hasMore ? (
          <Button
            label={t('Load earlier messages')}
            variant="outline"
            size="xs"
            loading={older.isLoading}
            onPress={older.load}
          />
        ) : null}

        {isLoading ? <LoadingState /> : null}

        {!isLoading && messages.length === 0 ? (
          <View className="py-6">
            <AppText variant="label" className="text-center">
              {t('Send a message to start')}
            </AppText>
          </View>
        ) : null}

        <SupportTimeline messages={messages} viewerId={viewer?.id} onCall={call} />
      </Refreshable>

      <ChatComposer
        onSend={(text) => send.mutate(text)}
        onPickPhoto={threadId ? pickChatPhoto : undefined}
        onSendPhoto={(photo, caption) => sendImage.mutate({ photo, caption })}
        sendingPhoto={sendImage.isPending || sendDocument.isPending}
        onSendVoice={threadId ? (voice) => sendVoice.mutate(voice) : undefined}
        sendingVoice={sendVoice.isPending}
        onPlus={threadId ? () => setAttachOpen(true) : undefined}
        onCall={threadId ? call : undefined}
        calling={isInCall}
        notice={notice ?? firstFailure(sendImage, sendDocument, sendVoice)}
        sending={send.isPending}
        disabled={!threadId}
      />

      <SupportAttachSheet
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
        onPick={(kind) => {
          setAttachOpen(false);
          setNotice(null);
          // The + sheet picks the photo too; the box only shows it on its way.
          if (kind === 'photo')
            void pickChatPhoto().then((photo) => photo && sendImage.mutate({ photo, caption: '' }));
          else sendDocument.mutate();
        }}
      />

      <SupportCallGate
        open={gateOpen}
        onYes={() => {
          setGateOpen(false);
          router.push('/(tabs)/orders');
        }}
        onNo={callSupport}
        onClose={() => setGateOpen(false)}
      />
    </Screen>
  );
}
