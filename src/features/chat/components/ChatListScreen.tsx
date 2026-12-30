import { Header, Screen } from '@/components/layout';
import { EmptyState } from '@/components/ui';

/** The conversation list. One screen for every role. */
export function ChatListScreen() {
  return (
    <Screen padded={false} edges={['top']}>
      <Header title="Chat" />
      <EmptyState title="No conversations yet" hint="An order's chat opens once it is placed." />
    </Screen>
  );
}
