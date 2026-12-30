import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

/**
 * A tab's body. Opening a tab fades its content in — the **one** animated
 * thing in the app, together with the tab bar itself. Nothing else moves
 * unless the owner asks for it.
 */
export function TabScreen({ children }: { children: React.ReactNode }) {
  const [visit, setVisit] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setVisit((count) => count + 1);
    }, [])
  );

  return (
    <Animated.View key={visit} entering={FadeIn.duration(220)} className="flex-1">
      {children}
    </Animated.View>
  );
}
