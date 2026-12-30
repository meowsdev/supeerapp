import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/constants/query-keys';
import { getSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';
import { isSupportThreadOpen } from '../support-open';
import type { SupportNotificationEvent } from '../support.types';

/** The backend's event for a new support message (the same one the web listens for). */
const SUPPORT_EVENT = 'supportNotification';

/**
 * Support writing while the app is open. Like the bell's own news, it arrives
 * as the phone's notification rather than a popup of ours, so the banner, the
 * sound and the tap that opens the chat are the same whether the app was open
 * or closed. A message in the thread already on screen only refreshes the
 * count — it does not ring.
 */
export function useSupportAlerts(): void {
  const signedIn = useAuthStore((state) => state.status) === 'signedIn';
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!signedIn) return;
    const socket = getSocket();

    const onSupportMessage = (event: SupportNotificationEvent) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.support.mine });
      void queryClient.invalidateQueries({ queryKey: queryKeys.support.messages(event.threadId) });
      if (!event.fromSupport || isSupportThreadOpen(event.threadId)) return;

      void Notifications.scheduleNotificationAsync({
        content: { title: 'Support', body: event.preview, data: { route: '/support' } },
        trigger: null,
      }).catch(() => undefined);
    };

    socket.on(SUPPORT_EVENT, onSupportMessage);
    return () => {
      socket.off(SUPPORT_EVENT, onSupportMessage);
    };
  }, [signedIn, queryClient]);
}
