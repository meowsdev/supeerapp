import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { useSession } from '@/features/auth/hooks/useSession';
import { useNotificationAlerts } from '@/features/notifications/hooks/useNotificationAlerts';
import { useNotificationTaps } from '@/features/notifications/hooks/useNotificationTaps';
import { usePushRegistration } from '@/features/notifications/hooks/usePushRegistration';
import { useSupportAlerts } from '@/features/support/hooks/useSupportAlerts';
import { useSocketLifecycle } from '@/hooks/useSocketLifecycle';
import { useCartStore } from '@/store/useCartStore';
import { useLanguageStore } from '@/store/useLanguageStore';
import { brandFonts } from '@/theme/fonts';

/**
 * Everything that has to happen before the first screen is drawn, in one
 * hook, so the root layout stays a layout and nothing else.
 */
export function useAppBootstrap(): { ready: boolean; signedIn: boolean } {
  const [fontsLoaded] = useFonts(brandFonts);
  const { status } = useSession();

  const languageReady = useLanguageStore((state) => state.ready);
  const loadLanguage = useLanguageStore((state) => state.load);
  const loadCart = useCartStore((state) => state.bootstrap);

  useSocketLifecycle();
  usePushRegistration();
  useNotificationAlerts();
  useNotificationTaps();
  useSupportAlerts();

  useEffect(() => {
    void loadLanguage();
    void loadCart();
  }, [loadCart, loadLanguage]);

  return {
    ready: fontsLoaded && languageReady && status !== 'loading',
    signedIn: status === 'signedIn',
  };
}
