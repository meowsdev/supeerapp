import { useCallback, useState, type ComponentRef, type Ref } from 'react';
import {
  RefreshControl,
  ScrollView,
  type ScrollViewProps,
} from 'react-native';
import { useKeyboardAwareScroll } from '@/hooks/useKeyboardAwareScroll';
import { colors } from '@/theme';

/**
 * The pull-to-refresh control, in the brand green. A list (FlashList,
 * FlatList) takes it through `refreshControl`; a scrolling screen uses
 * `<Refreshable>` below. Never build a RefreshControl by hand.
 */
export function useRefresh(onRefresh: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);

  const run = useCallback(() => {
    setRefreshing(true);
    void Promise.resolve(onRefresh()).finally(() => setRefreshing(false));
  }, [onRefresh]);

  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={run}
      tintColor={colors.primary}
      colors={[colors.primary]}
    />
  );
}

type Props = ScrollViewProps & {
  children: React.ReactNode;
  onRefresh: () => Promise<unknown>;
  /** A chat holds this to keep itself at the newest message. */
  ref?: Ref<ComponentRef<typeof ScrollView>>;
};

/** A scrolling screen that can be pulled down to reload what it shows. */
export function Refreshable({ children, onRefresh, ref, onScroll, ...rest }: Props) {
  const refreshControl = useRefresh(onRefresh);
  const { ref: keyboardRef, onScroll: keyboardOnScroll, ...keyboardScroll } =
    useKeyboardAwareScroll();

  // Two readers of the same scroll: the keyboard hook, which remembers where
  // the list is, and the screen's own (the band that rolls away).
  const watch = useCallback(
    (event: Parameters<typeof keyboardOnScroll>[0]) => {
      keyboardOnScroll(event);
      onScroll?.(event);
    },
    [keyboardOnScroll, onScroll]
  );

  // Two hands on the same ScrollView: the keyboard hook's, and the screen's
  // own when it asked for one (a chat scrolling itself to the newest message).
  const hold = useCallback(
    (node: ComponentRef<typeof ScrollView> | null) => {
      keyboardRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as { current: ComponentRef<typeof ScrollView> | null }).current = node;
    },
    [keyboardRef, ref]
  );

  return (
    <ScrollView
      {...keyboardScroll}
      {...rest}
      onScroll={watch}
      ref={hold}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}
