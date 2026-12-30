import { useCallback } from 'react';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * The web's rule, on a phone: browsing is open to everyone, and the moment an
 * action needs an account — placing an order, opening a chat, paying — the
 * login screen comes up and the action runs once they are in.
 *
 *   const requireAuth = useRequireAuth();
 *   <Button onPress={() => requireAuth(() => placeOrder())} />
 */
export function useRequireAuth(): (action: () => void) => void {
  const signedIn = useAuthStore((state) => state.status === 'signedIn');

  return useCallback(
    (action: () => void) => {
      if (signedIn) {
        action();
        return;
      }
      router.push('/(auth)/login');
    },
    [signedIn]
  );
}

/** Just the answer, for a screen that only shows or hides something. */
export function useIsSignedIn(): boolean {
  return useAuthStore((state) => state.status === 'signedIn');
}
