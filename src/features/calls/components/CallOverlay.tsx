import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useCallStore } from '@/store/useCallStore';
import { useRingTone } from '../call-ringtone';
import { ActiveCallCard, MinimizedCallBar } from './ActiveCallCard';
import { IncomingCallCard } from './IncomingCallCard';

/**
 * The app's one call screen (docs/calls.md), mounted once in `app/_layout.tsx`.
 * It sits above every screen and sheet so the chat stays usable during a call:
 * a ringing call to answer or decline, the running call, and for a moment why
 * the last one ended. It can be shrunk to a bar, never hidden.
 */
export function CallOverlay() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const incoming = useCallStore((state) => state.incoming);
  const status = useCallStore((state) => state.status);
  const call = useCallStore((state) => state.call);
  const minimized = useCallStore((state) => state.minimized);
  const endedReason = useCallStore((state) => state.endedReason);

  const ringing = incoming.at(-1) ?? null;
  const isInCall = Boolean(call) && status !== 'idle' && status !== 'ended';

  /*
   * The phone rings: the ring tone for a call coming in (not while already on
   * one, where the card alone is enough), the ringback while mine goes out and
   * nobody has answered yet. Silence as soon as either is settled.
   */
  useRingTone(ringing && !isInCall ? 'incoming' : status === 'outgoing' ? 'outgoing' : null);

  if (!ringing && status === 'idle') return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-3 z-50 gap-2"
      style={{ top: insets.top + 8 }}
    >
      {status === 'ended' && endedReason ? (
        <View className="rounded-2xl border border-line bg-white px-4 py-3">
          <AppText variant="bodyStrong">{t(endedReason)}</AppText>
        </View>
      ) : null}

      {isInCall && call ? (
        minimized ? (
          <MinimizedCallBar call={call} />
        ) : (
          <ActiveCallCard call={call} />
        )
      ) : null}

      {/* While in a call a second one still shows, so it can be declined. */}
      {ringing ? <IncomingCallCard call={ringing} /> : null}
    </View>
  );
}
