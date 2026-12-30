import { useMutation } from '@tanstack/react-query';
import { pickImage } from '@/lib/image-upload';
import { paymentService } from '../payment.service';

/**
 * The screenshot of the send money: picked from the library and uploaded at
 * once, like the profile photo. It is not cropped — the TrxID the office has
 * to read sits anywhere on the picture.
 */
export function useProofPicture(onUploaded: (url: string) => void) {
  return useMutation({
    mutationFn: async () => {
      const picked = await pickImage({
        basename: 'payment',
        deniedMessage: 'Allow photos to add the screenshot',
      });
      if (!picked) return null;

      return paymentService.uploadScreenshot(picked);
    },
    onSuccess: (url) => {
      if (url) onUploaded(url);
    },
  });
}
