import Constants from 'expo-constants';

/**
 * The backend's base URL. `EXPO_PUBLIC_API_URL` is read at build time;
 * the fallback matches the backend's default PORT (4500), as master-web does.
 * On a physical device `localhost` is the phone itself, so set the LAN IP in `.env`.
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4500/api/v1';

/** The socket server sits at the API's origin, without the /api/v1 path. */
export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ?? API_BASE_URL.replace(/\/api\/v\d+\/?$/, '');

/** Needed by expo-notifications when it asks Expo for a token. */
export const EAS_PROJECT_ID = Constants.expoConfig?.extra?.eas?.projectId as
  | string
  | undefined;

export const REQUEST_TIMEOUT_MS = 20000;
