import { useState } from 'react';
import { Image } from 'expo-image';
import { View } from 'react-native';
import { AppText } from './AppText';
import { Skeleton } from './Skeleton';
import { isPictureUrl, mediaUrl } from '@/lib/media-url';

type Props = {
  /** An uploaded picture's URL, or a plain emoji the admin typed. */
  source?: string | null;
  size: number;
  /** A box this tall instead of a square. */
  height?: number;
  /** Square with this corner, instead of a circle. */
  rounded?: number;
};

/**
 * Any picture the admin uploaded. Nothing uploaded — and a picture that fails
 * to load — shows a skeleton, never a built-in icon or emoji of ours (the
 * owner's rule), and the host is rewritten so a picture stored as `localhost`
 * still loads on a phone.
 */
export function RemotePicture({ source, size, height, rounded }: Props) {
  const [failed, setFailed] = useState(false);
  const radius = rounded ?? size;
  const box = { width: size, height: height ?? size, borderRadius: radius };
  const uri = source && isPictureUrl(source) ? mediaUrl(source) : null;

  if (!source || (uri && failed)) {
    return <Skeleton className="" style={box} />;
  }

  if (!uri) {
    return (
      <View style={box} className="items-center justify-center bg-surface">
        <AppText variant="heading">{source}</AppText>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={box}
      contentFit="cover"
      transition={150}
      onError={() => setFailed(true)}
    />
  );
}
