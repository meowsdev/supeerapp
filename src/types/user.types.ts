import { isRole, type Role } from './role.types';

/** One saved address of the person; the default one fills the order form. */
export type SavedAddress = {
  id: string;
  addressText: string;
  isDefault: boolean;
};

/**
 * The signed-in person, exactly as `/auth/me` answers. The backend's own field
 * names are kept, so what the app reads and what the server sends never drift.
 */
export type AppUser = {
  id: string;
  name: string | null;
  username?: string | null;
  mobileNumber: string;
  email?: string | null;
  profilePhoto?: string | null;
  /** May be an office role; the app only has screens for the three below. */
  role: string;
  /**
   * Every side this number really has, as the server knows them: SPECIALIST
   * once a specialist profile exists, PARTNER once the verification is
   * approved. Switch Account reads this, never a stale screen.
   */
  availableRoles?: string[];
  status: string;
  isVerified: boolean;
  isPayVerified?: boolean;
  districtId?: number | null;
  upazilaId?: number | null;
  addresses?: SavedAddress[];
};

/** Their role, when it is one this app serves. */
export const userRole = (user: AppUser | null): Role | null =>
  user && isRole(user.role) ? user.role : null;

/** The address their last order was placed at, which the next form starts with. */
export const defaultAddress = (user: AppUser | null): string =>
  user?.addresses?.find((address) => address.isDefault)?.addressText ?? '';

/**
 * Can they order without being asked anything else? Everything the Complete
 * profile screen collects has to be there: who they are, where they are, and
 * one address to send someone to.
 */
export const isProfileComplete = (user: AppUser | null): boolean =>
  Boolean(
    user?.name?.trim() &&
      user.username?.trim() &&
      user.districtId &&
      user.upazilaId &&
      defaultAddress(user)
  );
