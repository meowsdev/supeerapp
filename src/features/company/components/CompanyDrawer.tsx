import { SideDrawer } from '@/components/ui';
import { CompanyInfoContent } from './CompanyInfoContent';

/**
 * The company's profile behind the menu mark on the header — master-web's
 * Company Info sidebar, and it opens the same way here: in from the left edge,
 * not up from the bottom (owner, 2026-12-31). It is the same content as the
 * `/company` screen; only the way it is shown differs, so the two can never
 * say different things.
 */
export function CompanyDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <SideDrawer open={open} onClose={onClose}>
      <CompanyInfoContent />
    </SideDrawer>
  );
}
