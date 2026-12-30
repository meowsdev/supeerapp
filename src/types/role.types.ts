/** The three roles this app serves. The office roles live on the web only. */
export const ROLES = ['CLIENT', 'PARTNER', 'SPECIALIST'] as const;

export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
