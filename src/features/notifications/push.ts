import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

/** The one Android channel. Android 13+ shows no permission prompt without it. */
export const DEFAULT_CHANNEL_ID = 'default';

/** Foreground behaviour: a notification that arrives while the app is open. */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * The channel every notification of ours is shown on, the one the app itself
 * raises included. Android draws nothing without it; iOS has no channels.
 */
export async function ensureNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: 'Orders and messages',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
  });
}

/**
 * Permission to show a notification at all. Asked once; a refusal is an answer,
 * never an error, so nothing in the app waits on it.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export type PushRegistration = {
  /** The native FCM token (Android) or APNs token (iOS). */
  token: string;
  platform: 'android' | 'ios';
};

/**
 * Asks for permission and returns the device's native push token, the one the
 * backend sends to FCM v1 directly. Returns null when the device cannot
 * receive push (a simulator, or permission refused) — never throws, so a
 * refused prompt does not break logging in.
 */
export async function registerForPush(): Promise<PushRegistration | null> {
  if (!Device.isDevice) return null;

  await ensureNotificationChannel();
  if (!(await ensureNotificationPermission())) return null;

  try {
    const { data } = await Notifications.getDevicePushTokenAsync();
    if (typeof data !== 'string') return null;

    return { token: data, platform: Platform.OS === 'ios' ? 'ios' : 'android' };
  } catch {
    return null;
  }
}
