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

/**
 * The first of these that failed, in its own words: a message box has one
 * line for "that did not go", whichever of sending a photo, a PDF or a voice
 * message it was.
 */
export function firstFailure(
  ...states: ({ isError: boolean; error: unknown } | null | undefined)[]
): string | null {
  const failed = states.find((state) => state?.isError);
  return failed ? attachFailure(failed.error) : null;
}
