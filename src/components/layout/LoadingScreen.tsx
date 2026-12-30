import { View } from 'react-native';
import { LoadingState } from '@/components/ui';

/** Shown while the stored session is read, before the first screen is decided. */
export function LoadingScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-surface">
      <LoadingState size={56} />
    </View>
  );
}
