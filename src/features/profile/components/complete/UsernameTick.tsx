import { HugeiconsIcon } from '@hugeicons/react-native';
import { CheckmarkCircle02Icon } from '@hugeicons/core-free-icons';
import { ActivityIndicator } from 'react-native';
import { colors } from '@/theme';
import type { UsernameState } from '../../hooks/useUsernameCheck';

/** The mark at the end of the username field: grey until the handle is free, then green. */
export function UsernameTick({ state }: { state: UsernameState }) {
  if (state === 'checking') return <ActivityIndicator size="small" color={colors.muted} />;

  const color =
    state === 'free' ? colors.primary : state === 'taken' ? colors.danger : colors.faint;

  return <HugeiconsIcon icon={CheckmarkCircle02Icon} size={22} color={color} strokeWidth={1.9} />;
}
