import { useCallback, useRef, useState } from 'react';
import { router } from 'expo-router';
import { ScrollView } from 'react-native';
import { Refreshable, Screen } from '@/components/layout';
import { EmptyState, LoadingState } from '@/components/ui';
import { useIsSignedIn } from '@/features/auth/hooks/useRequireAuth';
import { useCall } from '@/features/calls/hooks/useCall';
import { firstFailure } from '@/features/chat/attach-failure';
import { ChatComposer } from '@/features/chat/components/ChatComposer';
import { ChatTimeline } from '@/features/chat/components/ChatTimeline';
import { PublicProfileSheet } from '@/features/public-profile/components/PublicProfileSheet';
import { pickChatPhoto } from '@/lib/image-upload';
import { useAuthStore } from '@/store/useAuthStore';
import { useDirectChat } from '../hooks/useDirectChat';
import { DirectChatHeader } from './DirectChatHeader';

/**
 * A thread with one partner, from the Inbox: everything said in it and the box to say more.
 *
 * It is the order chat's own pieces with no order in the middle — the same timeline, the same message box,
 * the same photo, PDF, voice and call. What it does not have is the order's card, its actions and its
 * status: there is no order here, only two people.
 */
export function DirectChatScreen({ conversationId }: { conversationId: string }) {
  const signedIn = useIsSignedIn();
  const viewer = useAuthStore((state) => state.user);
  const { who, messages, isLoading, isError, send, sendImage, sendVoice, reload } = useDirectChat(
    conversationId,
    signedIn
  );
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // Whose profile the header opened; null while none is open.
  const [person, setPerson] = useState<string | null>(null);
  // Why the last photo or call did not go, said once above the message box.
  const [notice, setNotice] = useState<string | null>(null);
  const { startCall, isInCall } = useCall();

  const call = useCallback(() => {
    setNotice(null);
    void startCall({ scope: 'CHAT', scopeId: conversationId }).then(setNotice);
  }, [conversationId, startCall]);

  const toBottom = useCallback(() => scroller.current?.scrollToEnd({ animated: false }), []);

  if (!signedIn) {
    return (
      <Screen padded={false} edges={['top']}>
        <EmptyState
          title="Log in to see this chat"
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top', 'bottom']}>
      <DirectChatHeader
        who={who}
        onOpenProfile={() => who && setPerson(who.id)}
        onCall={call}
        calling={isInCall}
      />

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <EmptyState title="Could not load this chat" actionLabel="Try again" onAction={reload} />
      ) : (
        <Refreshable
          ref={scroller}
          onRefresh={reload}
          onContentSizeChange={toBottom}
          contentContainerClassName="gap-3 p-4"
        >
          <ChatTimeline messages={messages} viewerId={viewer?.id} onCall={call} />
        </Refreshable>
      )}

      <ChatComposer
        onSend={(text) => send.mutate(text)}
        onPickPhoto={sendImage ? pickChatPhoto : undefined}
        onSendPhoto={(photo, caption) => sendImage?.mutate({ photo, caption })}
        sendingPhoto={sendImage?.isPending}
        onSendVoice={sendVoice ? (voice) => sendVoice.mutate(voice) : undefined}
        sendingVoice={sendVoice?.isPending}
        notice={notice ?? firstFailure(sendImage, sendVoice)}
        sending={send.isPending}
      />

      <PublicProfileSheet userId={person} onClose={() => setPerson(null)} />
    </Screen>
  );
}
