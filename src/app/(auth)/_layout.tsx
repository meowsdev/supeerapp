import { Stack } from 'expo-router';

/**
 * Signing in sits over whatever asked for it: the sheet draws its own dim and
 * the catalog stays visible behind, so nobody loses their place.
 */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: 'transparent' },
      }}
    />
  );
}
