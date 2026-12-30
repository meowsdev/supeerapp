import { isAxiosError } from 'axios';
import type { ApiFailure } from '@/types/api.types';

/** Turns anything thrown by a request into the one line the UI can show. */
export function toApiFailure(error: unknown): ApiFailure {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; code?: string; attemptsLeft?: number }
      | undefined;
    return {
      status: error.response?.status,
      code: data?.code,
      attemptsLeft: data?.attemptsLeft,
      message:
        data?.message ??
        (error.code === 'ECONNABORTED'
          ? 'The server took too long to answer.'
          : 'Could not reach the server.'),
    };
  }

  return { message: 'Something went wrong.' };
}
