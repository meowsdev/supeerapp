import { View } from 'react-native';

/** The one hairline. Every border in the app is 1px. */
export function Divider() {
  return <View className="h-px bg-line" />;
}
