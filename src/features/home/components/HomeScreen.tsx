import { ServicesScreen } from '@/features/catalog/components/ServicesScreen';
import { RoleView } from '@/features/navigation/RoleView';
import { PartnerHome } from './PartnerHome';

/**
 * The first tab. A guest and a Client get the catalog; a Partner or a
 * Specialist gets their work instead, because for them the first thing on the
 * screen is the job in hand, not a list to buy from.
 */
export function HomeScreen() {
  return (
    <RoleView
      partner={<PartnerHome />}
      specialist={<PartnerHome />}
      fallback={<ServicesScreen />}
    />
  );
}
