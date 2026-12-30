import { useEffect } from 'react';
import { prefKeys } from '@/constants/storage-keys';
import { prefStorage } from '@/lib/storage';
import { useAuthStore } from '@/store/useAuthStore';
import { notificationsService } from '../notifications.service';
import { registerForPush } from '../push';

/**
 * Hands this device's FCM token to the backend once the person is signed in.
 * A failure here is silent on purpose: push is an extra, not a login step.
 */
export function usePushRegistration(): void {
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    if (status !== 'signedIn') return;

    let cancelled = false;

    void (async () => {
      const registration = await registerForPush();
      if (!registration || cancelled) return;

      const saved = await prefStorage.get(prefKeys.pushToken);
      if (saved === registration.token) return;

      try {
        await notificationsService.registerDevice(registration);
        await prefStorage.set(prefKeys.pushToken, registration.token);
      } catch {
        // The next sign-in tries again.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status]);
}
