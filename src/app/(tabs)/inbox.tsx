import { TabScreen } from '@/components/layout';
import { NotificationsScreen } from '@/features/notifications/components/NotificationsScreen';

export default function InboxTab() {
  return (
    <TabScreen>
      <NotificationsScreen />
    </TabScreen>
  );
}
