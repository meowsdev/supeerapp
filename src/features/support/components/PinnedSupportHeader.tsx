import { View } from 'react-native';
import { ROW_GAP } from '@/components/ui';
import { SupportChatRow } from './SupportChatRow';

/**
 * The office's own chat, pinned above whatever the first tab is listing — the services or the
 * partners (owner, 2027-01-01). It is outside the search and the chips, so it is on top whatever
 * is being filtered, and a guest sees it too.
 *
 * It is the top card of the stack, so the first row below it rounds nothing. With nothing under it
 * — a filter that matched none — it is the whole block on its own.
 */
export function PinnedSupportHeader({ alone }: { alone: boolean }) {
  return (
    <View style={{ marginBottom: ROW_GAP }}>
      <SupportChatRow place={alone ? 'only' : 'first'} />
    </View>
  );
}
