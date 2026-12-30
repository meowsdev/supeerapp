import { router } from 'expo-router';
import { Screen } from '@/components/layout';
import { EmptyState } from '@/components/ui';

export default function NotFoundRoute() {
  return (
    <Screen>
      <EmptyState
        title="This page does not exist"
        actionLabel="Go home"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}
