import { View } from 'react-native';

/**
 * Green = their app or page is open with working data, so a message reaches them now. Grey = it is not, and
 * an answer will wait (owner, 2026-12-19; the web draws the same dot beside a name).
 *
 * It sits over the bottom-right of an avatar, so the ring is the card's white, not a colour of its own.
 */
export function PresenceDot({ isOnline, size = 14 }: { isOnline: boolean; size?: number }) {
  return (
    <View
      accessibilityLabel={isOnline ? 'Active now' : 'Offline'}
      className={`absolute bottom-0 right-0 rounded-full border-2 border-white ${
        isOnline ? 'bg-primary' : 'bg-faint'
      }`}
      style={{ width: size, height: size }}
    />
  );
}
