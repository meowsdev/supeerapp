import type { Role } from '@/types/role.types';

/**
 * One UI for every role: a screen is never duplicated per role, it asks here
 * what this person may see. Add a permission, not a screen.
 */
export const PERMISSIONS = [
  'order.place',
  /** Booking for a client of their own, by phone number: a worker, not a client. */
  'order.bookForClient',
  'order.work',
  'chat.use',
  /**
   * Finding a partner in the Inbox's directory and writing to them first. A client only (owner,
   * 2026-12-31): a partner answers whoever wrote to them and never goes looking for people to message.
   */
  'inbox.findPartners',
  'earnings.view',
  'team.manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const BY_ROLE: Record<Role, readonly Permission[]> = {
  CLIENT: ['order.place', 'chat.use', 'inbox.findPartners'],
  PARTNER: ['order.bookForClient', 'order.work', 'chat.use', 'earnings.view', 'team.manage'],
  SPECIALIST: ['order.bookForClient', 'order.work', 'chat.use', 'earnings.view'],
};

export function permissionsFor(role: Role | null): readonly Permission[] {
  return role ? BY_ROLE[role] : [];
}

export function can(role: Role | null, permission: Permission): boolean {
  return permissionsFor(role).includes(permission);
}
