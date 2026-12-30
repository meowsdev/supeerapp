import { create, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '@/constants/config';
import { emitSessionEnded } from '@/lib/session-events';
import { getActiveRole } from '@/lib/active-role';

export const api = create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
  /** The session is the backend's httpOnly cookies; the phone sends them back itself. */
  withCredentials: true,
});

type RetriableRequest = InternalAxiosRequestConfig & { _hasRetried?: boolean };

/** A 401 from these means "wrong credentials", not "the session ran out". */
const ENDPOINTS_WITHOUT_REFRESH = [
  '/auth/refresh',
  '/auth/logout',
  '/auth/request-otp',
  '/auth/verify-otp',
  '/auth/me',
];

const isExemptFromRefresh = (url?: string) =>
  ENDPOINTS_WITHOUT_REFRESH.some((path) => url?.includes(path));

api.interceptors.request.use((config) => {
  const role = getActiveRole();
  if (role) config.headers['x-active-role'] = role;
  return config;
});

/** Plain client for the refresh call: it must not pass through the interceptor below. */
const refreshClient = create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true,
});

/** One refresh in flight, so ten parallel 401s cause one refresh, not ten. */
let refreshing: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  try {
    await refreshClient.post('/auth/refresh');
    return true;
  } catch {
    return false;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetriableRequest | undefined;

    const shouldRefresh =
      error.response?.status === 401 && request && !request._hasRetried && !isExemptFromRefresh(request.url);

    if (!shouldRefresh) return Promise.reject(error);

    refreshing ??= refreshSession().finally(() => {
      refreshing = null;
    });

    if (!(await refreshing)) {
      emitSessionEnded();
      return Promise.reject(error);
    }

    request._hasRetried = true;
    return api(request);
  }
);
