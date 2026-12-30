import type { Role } from '@/types/role.types';

/**
 * The role every request is made as. Held here, not in the store, so the axios
 * layer can read it without importing the store that imports axios.
 */
let activeRole: Role | null = null;

export function getActiveRole(): Role | null {
  return activeRole;
}

export function setActiveRole(role: Role | null): void {
  activeRole = role;
}
