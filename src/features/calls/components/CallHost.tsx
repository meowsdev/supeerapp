import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallSignals } from '../hooks/useCall';
import { CallOverlay } from './CallOverlay';

/**
 * Calls, mounted once for the whole app (`app/_layout.tsx`): the socket
 * listener that makes the phone ring, and the card it rings on. Nothing else
 * in the app mounts either of them a second time.
 */
export function CallHost() {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  // A call ended and its history line was saved in the chat it was made from: that chat refreshes.
  const onLogged = useCallback(
    (scope: string, scopeId: string) => {
      if (scope === 'SUPPORT') {
        void queryClient.invalidateQueries({ queryKey: queryKeys.support.messages(scopeId) });
        return;
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.chat.conversation(scopeId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.chat.all });
    },
    [queryClient]
  );

  useCallSignals(userId, onLogged);

  return <CallOverlay />;
}
