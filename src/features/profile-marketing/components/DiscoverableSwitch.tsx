import { Switch } from 'react-native';
import { SettingRow } from '@/components/ui';
import { Globe02Icon } from '@hugeicons/core-free-icons';
import { colors } from '@/theme';
import { useDiscoverable } from '../hooks/useProfileMarketing';

/**
 * The partner's own find-me switch (owner, 2026-12-31). On: clients find them in the directory and can start
 * a chat. Off: they do not.
 *
 * Two things it deliberately does **not** do. It does not stop orders reaching them -- that is dispatch's own
 * flag, which the system sets itself. And it does not close the threads they already have: somebody they are
 * talking to is not somebody to vanish on.
 */
export function DiscoverableSwitch({ isDiscoverable }: { isDiscoverable: boolean }) {
  const change = useDiscoverable();
  // While the request is in flight the switch shows what was asked for, not what the server last said.
  const shown = change.isPending ? (change.variables ?? isDiscoverable) : isDiscoverable;

  return (
    <SettingRow
      icon={Globe02Icon}
      title={shown ? 'Clients can find me' : 'Hidden from the directory'}
      hint={
        shown
          ? 'You are in the partner list and anyone can message you.'
          : 'You are out of the list. Your link still works for anyone who has it.'
      }
      right={
        <Switch
          value={shown}
          onValueChange={(next) => change.mutate(next)}
          disabled={change.isPending}
          trackColor={{ true: colors.primary, false: colors.faint }}
          thumbColor={colors.white}
        />
      }
    />
  );
}
