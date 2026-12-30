import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/features/auth/auth.service';
import { toApiFailure } from '@/lib/api-error';
import { toast } from '@/lib/toast';
import { useAuthStore } from '@/store/useAuthStore';
import { isRole, type Role } from '@/types/role.types';

/** One line of the Switch Account sheet: a side to move to. */
export type SwitchOption = { target: Role | 'BECOME_PARTNER'; label: string };

const SIDE_LABEL: Record<Role, string> = {
  CLIENT: 'Switch to Client',
  PARTNER: 'Switch to Partner',
  SPECIALIST: 'Switch to Specialist',
};

const ARRIVED: Record<Role, string> = {
  CLIENT: 'You are in the client account.',
  PARTNER: 'You are in the partner account.',
  SPECIALIST: 'You are in the specialist account.',
};

/**
 * Switch Account, master-web's own rules (owner, 2026-12-29).
 *
 * The press asks the server first, because the server is what knows which
 * sides this number really has: an approval from a minute ago is seen at
 * once, and nothing is decided from a stale screen. With only client and
 * partner there is one other side, so the press simply goes there; with a
 * specialist side too there are three places to be, so a sheet asks.
 *
 * A specialist side is never started here: it takes an application and a
 * partner's team.
 */
export function useSwitchAccount(onBecomePartner: () => void) {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const [isBusy, setIsBusy] = useState(false);
  /** The sheet's lines while it is open; null when it is closed. */
  const [options, setOptions] = useState<SwitchOption[] | null>(null);

  const switchTo = async (role: Role) => {
    const me = await authService.switchProfile(role);
    setOptions(null);
    // Every list belongs to the side just left: start them all again.
    await queryClient.invalidateQueries();
    setUser(me);
    toast.success(ARRIVED[role]);
  };

  const sidesOf = (roles: string[] | undefined, current: string): Role[] =>
    (roles?.length ? roles : [current]).filter(isRole);

  const start = async () => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      const me = await authService.me();
      const sides = sidesOf(me.availableRoles, me.role);
      const partnerLine: SwitchOption = sides.includes('PARTNER')
        ? { target: 'PARTNER', label: SIDE_LABEL.PARTNER }
        : { target: 'BECOME_PARTNER', label: 'Become a Partner' };

      if (!sides.includes('SPECIALIST')) {
        if (me.role === 'CLIENT') {
          if (partnerLine.target === 'BECOME_PARTNER') return onBecomePartner();
          return await switchTo('PARTNER');
        }
        return await switchTo('CLIENT');
      }

      const lines: SwitchOption[] = [];
      if (me.role !== 'CLIENT') lines.push({ target: 'CLIENT', label: SIDE_LABEL.CLIENT });
      if (me.role !== 'PARTNER') lines.push(partnerLine);
      if (me.role !== 'SPECIALIST') lines.push({ target: 'SPECIALIST', label: SIDE_LABEL.SPECIALIST });
      setOptions(lines);
    } catch (error) {
      toast.error(toApiFailure(error).message);
    } finally {
      setIsBusy(false);
    }
  };

  const choose = async (option: SwitchOption) => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      if (option.target === 'BECOME_PARTNER') {
        setOptions(null);
        return onBecomePartner();
      }
      await switchTo(option.target);
    } catch (error) {
      toast.error(toApiFailure(error).message);
    } finally {
      setIsBusy(false);
    }
  };

  return { isBusy, options, start, choose, close: () => setOptions(null) };
}
