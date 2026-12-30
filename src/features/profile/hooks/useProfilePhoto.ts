import { useMutation } from '@tanstack/react-query';
import { authService } from '@/features/auth/auth.service';
import { toApiFailure } from '@/lib/api-error';
import { PhotoPermissionDenied, pickImage } from '@/lib/image-upload';
import { useAuthStore } from '@/store/useAuthStore';
import { profileService } from '../profile.service';

/**
 * Changing the profile picture, the way the web does it: picked, uploaded and
 * saved on the account in one go — there is no Save button for a photo.
 */
export function useProfilePhoto() {
  const signIn = useAuthStore((state) => state.signIn);

  const change = useMutation({
    mutationFn: async () => {
      const picked = await pickImage({
        basename: 'photo',
        deniedMessage: 'Allow photos to change your picture',
        // A profile picture is shown in a circle everywhere, so it is cropped square.
        square: true,
      });
      if (!picked) return null;

      const url = await profileService.uploadPhoto(picked);
      await profileService.completeProfile({ profilePhoto: url });
      return authService.me();
    },
    onSuccess: (fresh) => {
      if (fresh) signIn(fresh);
    },
  });

  return {
    pick: () => change.mutate(),
    busy: change.isPending,
    error: !change.isError
      ? null
      : change.error instanceof PhotoPermissionDenied
        ? change.error.message
        : toApiFailure(change.error).message,
  };
}
