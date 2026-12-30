import { create } from 'zustand';
import { prefKeys } from '@/constants/storage-keys';
import { setActiveRole as setRequestRole } from '@/lib/active-role';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { prefStorage } from '@/lib/storage';
import type { Role } from '@/types/role.types';
import { isRole } from '@/types/role.types';
import { userRole, type AppUser } from '@/types/user.types';
import { authService } from '@/features/auth/auth.service';

type AuthStatus = 'loading' | 'signedIn' | 'signedOut';

type AuthState = {
  status: AuthStatus;
  user: AppUser | null;
  activeRole: Role | null;
  /** Reads the saved role once, at startup. */
  bootstrap: () => Promise<void>;
  signIn: (user: AppUser) => void;
  signOut: () => Promise<void>;
  /** Forget the session locally, without telling the server. */
  clearSession: () => void;
  switchRole: (role: Role) => void;
  setUser: (user: AppUser) => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,
  activeRole: null,

  bootstrap: async () => {
    const saved = await prefStorage.get(prefKeys.activeRole);
    const role = isRole(saved) ? saved : null;
    setRequestRole(role);
    set({ activeRole: role });
  },

  signIn: (user) => {
    const role = userRole(user);
    setRequestRole(role);
    if (role) void prefStorage.set(prefKeys.activeRole, role);

    set({ status: 'signedIn', user, activeRole: role });
    connectSocket();
  },

  signOut: async () => {
    await authService.logout();
    get().clearSession();
  },

  /**
   * Used when the server has already said there is no session (a cold start
   * as a guest, an expired cookie). Calling logout then would be asking the
   * backend to end something that does not exist.
   */
  clearSession: () => {
    void prefStorage.remove(prefKeys.activeRole);
    setRequestRole(null);
    disconnectSocket();
    set({ status: 'signedOut', user: null, activeRole: null });
  },

  switchRole: (role) => {
    setRequestRole(role);
    void prefStorage.set(prefKeys.activeRole, role);
    set({ activeRole: role });
  },

  setUser: (user) => get().signIn(user),
}));
