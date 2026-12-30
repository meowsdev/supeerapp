import type { ReactNode } from 'react';
import { useAuthStore } from '@/store/useAuthStore';

type Props = {
  client?: ReactNode;
  partner?: ReactNode;
  specialist?: ReactNode;
  /** What a role with nothing of its own gets. */
  fallback: ReactNode;
};

/**
 * Use this only where a role really needs a different piece of a screen — a
 * Client's "place an order" panel versus a Partner's job list. Anything the
 * roles share stays one component, with permissions hiding the parts.
 */
export function RoleView({ client, partner, specialist, fallback }: Props) {
  const role = useAuthStore((state) => state.activeRole);

  const picked =
    role === 'CLIENT' ? client : role === 'PARTNER' ? partner : role === 'SPECIALIST' ? specialist : null;

  return <>{picked ?? fallback}</>;
}
