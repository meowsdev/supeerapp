import { toApiFailure } from '@/lib/api-error';
import { PhotoPermissionDenied } from '@/lib/image-upload';

/**
 * Why a picture did not go. A refused photo library is the person's own
 * choice, not a failed request, so it says so in its own words.
 */
export function attachFailure(error: unknown): string {
  if (error instanceof PhotoPermissionDenied) return error.message;
  return toApiFailure(error).message;
}
