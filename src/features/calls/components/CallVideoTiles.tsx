import { View } from 'react-native';
import { RTCView, type MediaStream } from 'react-native-webrtc';
import { AppText, Avatar } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallStore } from '@/store/useCallStore';

function Tile({
  stream,
  name,
  photo,
  seed,
  cameraOff,
  mirror = false,
}: {
  stream: MediaStream | null | undefined;
  name: string;
  photo?: string | null;
  seed: string;
  cameraOff: boolean;
  mirror?: boolean;
}) {
  const showing = Boolean(stream?.getVideoTracks().length) && !cameraOff;

  return (
    <View className="aspect-video flex-1 overflow-hidden rounded-xl bg-ink">
      {showing && stream ? (
        <RTCView streamURL={stream.toURL()} objectFit="cover" mirror={mirror} style={{ flex: 1 }} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Avatar name={name} photoUrl={photo} seed={seed} size={44} />
        </View>
      )}
      <View className="absolute bottom-1.5 left-1.5 max-w-[85%] rounded-md bg-ink/70 px-1.5 py-0.5">
        <AppText variant="caption" className="text-white" numberOfLines={1}>
          {name}
        </AppText>
      </View>
    </View>
  );
}

/** A video call's pictures: mine first (mirrored, as a front camera should be), then everyone else's. */
export function CallVideoTiles() {
  const me = useAuthStore((state) => state.user);
  const localStream = useCallStore((state) => state.localStream);
  const cameraOff = useCallStore((state) => state.cameraOff);
  const peers = useCallStore((state) => state.peers);
  const remoteStreams = useCallStore((state) => state.remoteStreams);

  return (
    <View className="mt-3 flex-row flex-wrap gap-1.5">
      <Tile
        stream={localStream}
        name={me?.name?.trim() || 'You'}
        photo={me?.profilePhoto}
        seed={me?.id ?? 'me'}
        cameraOff={cameraOff}
        mirror
      />
      {Object.values(peers).map((person) => (
        <Tile
          key={person.socketId}
          stream={remoteStreams[person.socketId]}
          name={person.name}
          photo={person.photo}
          seed={person.userId}
          cameraOff={person.cameraOff}
        />
      ))}
    </View>
  );
}
