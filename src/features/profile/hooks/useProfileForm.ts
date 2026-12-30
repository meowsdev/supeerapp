import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authService } from '@/features/auth/auth.service';
import { toApiFailure } from '@/lib/api-error';
import { useAuthStore } from '@/store/useAuthStore';
import { defaultAddress } from '@/types/user.types';
import { profileService } from '../profile.service';
import { useUsernameCheck } from './useUsernameCheck';

/**
 * The one profile form, used both by Complete profile and by editing it
 * later: what is in it, whether it may be saved, and the two calls that save
 * it — the person, then their address — followed by a fresh `/auth/me` so the
 * app holds exactly what the server now has.
 *
 * `follow` is for the profile shown read-only: a pull-to-refresh that brings
 * back different details should show them. It is off while someone is typing,
 * so a background refresh can never wipe what they have written.
 */
export function useProfileForm(onSaved?: () => void, follow = false) {
  const user = useAuthStore((state) => state.user);
  const signIn = useAuthStore((state) => state.signIn);

  const [name, setName] = useState(user?.name ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [districtId, setDistrictId] = useState<number | null>(user?.districtId ?? null);
  const [upazilaId, setUpazilaId] = useState<number | null>(user?.upazilaId ?? null);
  const [address, setAddress] = useState(defaultAddress(user));
  const [error, setError] = useState<string | null>(null);

  const usernameState = useUsernameCheck(username, user?.username);
  const addressId = user?.addresses?.find((saved) => saved.isDefault)?.id;

  /** Back to what the server holds: Cancel drops whatever was typed. */
  const reset = useCallback(() => {
    setName(user?.name ?? '');
    setUsername(user?.username ?? '');
    setDistrictId(user?.districtId ?? null);
    setUpazilaId(user?.upazilaId ?? null);
    setAddress(defaultAddress(user));
    setError(null);
  }, [user]);

  // The fields start from the account and, while nobody is editing, keep up
  // with it; `reset` is the same step, asked for by Cancel.
  const shown = useRef(user);
  useEffect(() => {
    if (!follow || shown.current === user) return;
    shown.current = user;
    reset();
  }, [follow, reset, user]);

  function pickDistrict(id: number) {
    setDistrictId(id);
    setUpazilaId(null);
  }

  const save = useMutation({
    mutationFn: async () => {
      await profileService.completeProfile({
        fullName: name.trim(),
        username: username.trim().toLowerCase(),
        districtId,
        upazilaId,
      });
      await profileService.saveAddress(address.trim(), addressId);
      return authService.me();
    },
    onSuccess: (fresh) => {
      signIn(fresh);
      onSaved?.();
    },
    onError: (failure) => setError(toApiFailure(failure).message),
  });

  const ready =
    name.trim().length > 1 &&
    usernameState === 'free' &&
    districtId !== null &&
    upazilaId !== null &&
    address.trim().length > 2;

  return {
    user,
    values: { name, username, districtId, upazilaId, address },
    set: { setName, setUsername, pickDistrict, setUpazilaId, setAddress },
    usernameState,
    reset,
    ready,
    error,
    save,
  };
}
