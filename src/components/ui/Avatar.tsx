import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText } from './AppText';
import { mediaUrl } from '@/lib/media-url';

/** A person with no photo always gets the same brand colour, by their id. */
const TONES = [
  'bg-brand-pink',
  'bg-brand-red',
  'bg-brand-yellow',
  'bg-brand-green',
  'bg-brand-blue',
] as const;

export function avatarTone(seed: string): string {
  let total = 0;
  for (let i = 0; i < seed.length; i += 1) total += seed.charCodeAt(i);
  return TONES[total % TONES.length];
}

type Props = {
  name: string;
  photoUrl?: string | null;
  seed?: string;
  size?: number;
};

export function Avatar({ name, photoUrl, seed, size = 40 }: Props) {
  // A picture that does not load is the same as none: the letter, never a hole.
  const [broken, setBroken] = useState(false);
  // An uploaded photo is stored with the backend's own host (`localhost` on
  // the server, which is the phone itself); `mediaUrl` points it at the host
  // the app really talks to, exactly as RemotePicture does.
  const uri = mediaUrl(photoUrl);

  if (uri && !broken) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size }}
        contentFit="cover"
        transition={150}
        onError={() => setBroken(true)}
      />
    );
  }

  /*
   * A name the server did not send is a '?', never a crash (owner's log, 2027-01-02). A review came back
   * with no `reviewerName`, `name.trim()` threw, and the whole partner page went down with it -- a face
   * beside a name is decoration, and decoration may never be what stops a screen from drawing. The `|| '?'`
   * below was always meant to be that fallback; it simply never ran, because the throw came first.
   */
  const letter = name?.trim().charAt(0).toUpperCase() || '?';

  return (
    <View
      className={`items-center justify-center ${avatarTone(seed || name || '')}`}
      style={{ width: size, height: size, borderRadius: size }}
    >
      <AppText variant="bodyStrong" className="text-white">
        {letter}
      </AppText>
    </View>
  );
}
