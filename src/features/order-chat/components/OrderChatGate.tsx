import { router } from 'expo-router';
import { Screen } from '@/components/layout';
import { EmptyState, LoadingState } from '@/components/ui';

type Props = {
  signedIn: boolean;
  isForbidden: boolean;
  isError: boolean;
  onRetry: () => void;
};

/**
 * What stands in for the order's screen while there is no order to draw: no
 * account, a refusal, a failure, or the wait itself.
 *
 * It is its own component because the three answers are not the same answer
 * (owner's log, 2026-12-31). A refused order used to say "Could not load this
 * order · Try again", and trying again could never work — the server had read
 * the session and said no. Saying so, and offering the way back instead of a
 * button that fails, is the whole of this file.
 */
export function OrderChatGate({ signedIn, isForbidden, isError, onRetry }: Props) {
  const back = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/orders'));

  return (
    <Screen padded={false} edges={['top']}>
      {!signedIn ? (
        <EmptyState
          title="Log in to see this order"
          actionLabel="Log in"
          onAction={() => router.push('/(auth)/login')}
        />
      ) : isForbidden ? (
        <EmptyState
          title="This order is not yours"
          hint="It may have been given to someone else, or you signed in with another account."
          actionLabel="Back"
          onAction={back}
        />
      ) : isError ? (
        <EmptyState title="Could not load this order" actionLabel="Try again" onAction={onRetry} />
      ) : (
        <LoadingState />
      )}
    </Screen>
  );
}
