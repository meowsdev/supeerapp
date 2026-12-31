import { useEffect } from 'react';
import { AppState } from 'react-native';
import { connectSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * Brings the socket back when the app does.
 *
 * Android stops a backgrounded app's network, and the connection can die without the client ever being told:
 * socket.io then waits for a heartbeat that will never come, and nothing arrives live until the app is
 * restarted. Coming back to the foreground is the one moment we know for certain to check — the web has no
 * equivalent, because a browser tab's socket is never put to sleep like this.
 */
export function useSocketLifecycle(): void {
  const signedIn = useAuthStore((state) => state.status) === 'signedIn';

  useEffect(() => {
    if (!signedIn) return;
    // Signing in connects it; this is only about the times the phone took it away again.
    connectSocket();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') connectSocket();
    });
    return () => subscription.remove();
  }, [signedIn]);
}
