import { TabScreen } from '@/components/layout';
import { InboxScreen } from '@/features/inbox/components/InboxScreen';

export default function InboxTab() {
  return (
    <TabScreen>
      <InboxScreen />
    </TabScreen>
  );
}
