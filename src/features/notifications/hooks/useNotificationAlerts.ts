import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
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

  useEffect(() => {
    if (!signedIn) return;
    const socket = getSocket();

    const onNotification = (item: AppNotification) => {
      refresh();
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

    socket.on(NOTIFICATION_EVENT, onNotification);
    // Whatever arrived while the connection was down is counted as soon as it is back.
    socket.on('connect', refresh);

    return () => {
      socket.off(NOTIFICATION_EVENT, onNotification);
      socket.off('connect', refresh);
    };
  }, [signedIn, refresh]);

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
