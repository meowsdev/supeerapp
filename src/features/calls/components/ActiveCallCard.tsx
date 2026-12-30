import { Pressable, View } from 'react-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons';
import { AppText, Avatar } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useCallStore } from '@/store/useCallStore';
import { useCallHeading, useCallStatusLine } from '../call-heading';
import type { CallSummary } from '../call.types';
import { CallControls } from './CallControls';
import { CallPeopleList } from './CallPeopleList';
import { CallVideoTiles } from './CallVideoTiles';

const setMinimized = (minimized: boolean) => useCallStore.setState({ minimized });

/** The running call: who it is with, how long, everyone in it, and the three buttons. */
export function ActiveCallCard({ call }: { call: CallSummary }) {
  const t = useT();
  const heading = useCallHeading(call);
  const statusLine = useCallStatusLine(call, heading.name);
  const count = useCallStore((state) => Object.keys(state.peers).length + 1);

  return (
    <View className="rounded-2xl border border-line bg-white p-4">
      <View className="flex-row items-center gap-3">
        <Avatar name={heading.name} photoUrl={heading.photo} seed={heading.seed} size={44} />
        <View className="min-w-0 flex-1">
          <AppText variant="bodyStrong" numberOfLines={1}>
            {heading.name}
          </AppText>
          <AppText variant="caption" className="text-muted">
            {statusLine}
            {call.mode === 'GROUP' ? ` · ${count} ${t(count === 1 ? 'person' : 'people')}` : ''}
          </AppText>
        </View>
        <Pressable
          onPress={() => setMinimized(true)}
          hitSlop={8}
          className="size-8 items-center justify-center rounded-full border border-chip bg-white"
        >
          <HugeiconsIcon icon={ArrowUp01Icon} size={16} color={colors.ink} strokeWidth={2} />
        </Pressable>
      </View>

      {call.kind === 'VIDEO' ? <CallVideoTiles /> : <CallPeopleList />}

      <View className="mt-4 items-center">
        <CallControls />
      </View>
    </View>
  );
}

/** The same call shrunk to a bar: still on top, still showing the time, mute and end. */
export function MinimizedCallBar({ call }: { call: CallSummary }) {
  const t = useT();
  const heading = useCallHeading(call);
  const statusLine = useCallStatusLine(call, heading.name);
  const count = useCallStore((state) => Object.keys(state.peers).length + 1);

  return (
    <View className="flex-row items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-3.5 pr-1.5">
      <View className="size-2.5 rounded-full bg-primary" />
      <Pressable onPress={() => setMinimized(false)} className="min-w-0 flex-1">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {heading.name}
        </AppText>
        <AppText variant="caption" className="text-muted">
          {statusLine}
          {call.mode === 'GROUP' ? ` · ${count} ${t(count === 1 ? 'person' : 'people')}` : ''}
        </AppText>
      </Pressable>
      <Pressable
        onPress={() => setMinimized(false)}
        hitSlop={8}
        className="size-8 items-center justify-center rounded-full border border-chip bg-white"
      >
        <HugeiconsIcon icon={ArrowDown01Icon} size={16} color={colors.ink} strokeWidth={2} />
      </Pressable>
      <CallControls small />
    </View>
  );
}
