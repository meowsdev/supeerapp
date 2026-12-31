import '../../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LoadingScreen } from '@/components/layout';
import { ImageViewerHost, ToastHost } from '@/components/ui';
import { CallHost } from '@/features/calls/components/CallHost';
import { ScheduleSheetHost } from '@/features/order-placement/components/ScheduleSheetHost';
import { useAppBootstrap } from '@/hooks/useAppBootstrap';
import { AppProviders } from '@/providers/AppProviders';

/**
 * The tabs are the floor of the app: whatever else is open, they are under it.
 * Without this the login modal can end up at the bottom of the stack after a
 * reload, and the app opens on a login screen with nothing behind it.
 */
export const unstable_settings = {
  anchor: '(tabs)',
};

/**
 * The route tree. Browsing is open to everyone: the app opens on the services
 * list, signed in or not. Login is a screen an action pushes when it needs an
 * account (`useRequireAuth`), exactly as the web asks at the order.
 */
function RootNavigator() {
  const { ready } = useAppBootstrap();

  if (!ready) return <LoadingScreen />;

  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(auth)" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        <Stack.Screen name="order/[id]" />
        <Stack.Screen name="chat/[id]" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="order/for-client" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="due" />
        <Stack.Screen name="support" />
        <Stack.Screen name="page/[key]" />
        <Stack.Screen name="company" />
        <Stack.Screen name="become-partner" />
      </Stack>

      {/* Tap to Schedule, from any screen: one picker for the whole app. */}
      <ScheduleSheetHost />

      {/* Calls: the ring and the call card, above every screen. */}
      <CallHost />

      {/* A tapped chat photo, full screen with zoom. */}
      <ImageViewerHost />

      {/* Every popup message, bottom of the screen: the app's one toaster. */}
      <ToastHost />
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <StatusBar style="dark" />
      <RootNavigator />
    </AppProviders>
  );
}
