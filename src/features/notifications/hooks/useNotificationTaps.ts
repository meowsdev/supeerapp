import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

/**
 * A tapped notification opens the thing it is about. The destination is in the
 * message's `data.route` — put there by the backend for a push, and by
 * `useNotificationAlerts` for one the app raised itself — so a new kind of
 * notification needs no app change.
 */
export function useNotificationTaps(): void {
  // The one that launched the app from cold, and every one tapped after.
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!response) return;
    const route = response.notification.request.content.data?.route;
    if (typeof route === 'string' && route.startsWith('/')) router.push(route as never);
  }, [response]);
}
