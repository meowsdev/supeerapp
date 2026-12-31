import { useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { queryKeys } from '@/constants/query-keys';
import { getSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';
import { ensureNotificationChannel, ensureNotificationPermission } from '../push';
import { notificationRoute, type AppNotification } from '../notifications.types';
import { useRefreshNotifications } from './useNotifications';

/** The backend's event for one new notification (popup + the bell's count). */
const NOTIFICATION_EVENT = 'notification';

/**
 * News arriving while the app is open. The backend sends `notification` to the
 * person's own socket room and deliberately sends no push to an app it can see
 * is open — so showing it here is this app's job.
 *
 * It is shown as the phone's own notification rather than a popup of our own:
 * the banner, the sound and the tap that opens the order are then the same
 * whether the app was open or closed, and `useNotificationTaps` routes both.
 */
export function useNotificationAlerts(): void {
  const signedIn = useAuthStore((state) => state.status) === 'signedIn';
  const refresh = useRefreshNotifications();
  const queryClient = useQueryClient();

  /*
   * News about an order is the only live word the app gets about the order itself. An extra-cost request, a
   * schedule change, an answer to one, a status move: the backend saves it, tells the people it concerns with
   * `notification`, and emits nothing else — no chat message, no event of its own. So the screen has to read
   * the order again here, or the request only shows up when the person leaves the order and comes back, which
   * is exactly what the owner saw (owner, 2026-12-31).
   *
   * Every order query key begins with `['orders']`, so one line covers the order, its quotes, its extra
   * costs, its schedule changes, its status log and the lists it appears in — and react-query refetches only
   * the ones actually on screen.
   */
  const refreshOrders = useCallback(
    () => void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
    [queryClient]
  );

  useEffect(() => {
    if (!signedIn) return;
    const socket = getSocket();

    const onNotification = (item: AppNotification) => {
      refresh();
      if (item.orderId) refreshOrders();
      void Notifications.scheduleNotificationAsync({
        content: {
          title: item.title,
          body: item.body ?? undefined,
          data: { route: notificationRoute(item) ?? '/(tabs)/inbox' },
        },
        // Right now, not in a while.
        trigger: null,
      }).catch(() => undefined);
    };

    // Whatever arrived while the connection was down is counted, and read again, as soon as it is back.
    const onConnect = () => {
      refresh();
      refreshOrders();
    };

    socket.on(NOTIFICATION_EVENT, onNotification);
    socket.on('connect', onConnect);

    return () => {
      socket.off(NOTIFICATION_EVENT, onNotification);
      socket.off('connect', onConnect);
    };
  }, [signedIn, refresh, refreshOrders]);

  /*
   * The channel and the permission, once they are signed in. Both are needed
   * for a notification the app raises itself, and an emulator can show those
   * even though it can never hold a push token (usePushRegistration).
   */
  useEffect(() => {
    if (!signedIn) return;
    void (async () => {
      await ensureNotificationChannel().catch(() => undefined);
      await ensureNotificationPermission().catch(() => false);
    })();
  }, [signedIn]);
}
