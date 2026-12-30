import { View } from 'react-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { MicOff01Icon } from '@hugeicons/core-free-icons';
import { AppText, Avatar } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallStore, type PeerLinkState } from '@/store/useCallStore';

/** What the row says under a name while the sound is not flowing yet. */
const LINK_NOTE: Record<PeerLinkState, string | null> = {
  connecting: 'Connecting...',
  connected: null,
  reconnecting: 'Reconnecting...',
  failed: 'Not connected (network problem)',
};

function Row({
  name,
  photo,
  seed,
  muted,
  note,
  bad,
}: {
  name: string;
  photo?: string | null;
  seed: string;
  muted: boolean;
  note?: string | null;
  bad?: boolean;
}) {
  const t = useT();
  return (
    <View className="flex-row items-center gap-2.5">
      <Avatar name={name} photoUrl={photo} seed={seed} size={32} />
      <View className="min-w-0 flex-1">
        <AppText variant="bodyStrong" numberOfLines={1}>
          {name}
        </AppText>
        {note ? (
          <AppText variant="caption" className={bad ? 'text-danger' : 'text-muted'}>
            {t(note)}
          </AppText>
        ) : null}
      </View>
      {muted ? <HugeiconsIcon icon={MicOff01Icon} size={16} color={colors.muted} strokeWidth={2} /> : null}
    </View>
  );
}

/** Everyone in an audio call: me first, then the others with how their link is doing. */
export function CallPeopleList() {
  const t = useT();
  const me = useAuthStore((state) => state.user);
  const muted = useCallStore((state) => state.muted);
  const peers = useCallStore((state) => state.peers);
  const peerStates = useCallStore((state) => state.peerStates);
  const myName = me?.name?.trim() || '';

  return (
    <View className="mt-2 gap-2">
      <Row
        name={myName ? `${myName} (${t('you')})` : t('You')}
        photo={me?.profilePhoto}
        seed={me?.id ?? 'me'}
        muted={muted}
      />
      {Object.values(peers).map((person) => {
        const state = peerStates[person.socketId] ?? 'connecting';
        return (
          <Row
            key={person.socketId}
            name={person.name}
            photo={person.photo}
            seed={person.userId}
            muted={person.muted}
            note={LINK_NOTE[state]}
            bad={state === 'failed'}
          />
        );
      })}
    </View>
  );
}
