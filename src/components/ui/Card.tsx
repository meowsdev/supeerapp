import { Pressable, View } from 'react-native';
import { GradientBorder } from './GradientBorder';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  /** A picked card wears the 1px brand frame instead of the hairline. */
  selected?: boolean;
  className?: string;
};

/** White card on the surface, the one container every list item sits in. */
export function Card({ children, onPress, selected = false, className = '' }: Props) {
  const body = <View className={`bg-white p-4 ${className}`}>{children}</View>;

  const framed = selected ? (
    <GradientBorder>{body}</GradientBorder>
  ) : (
    <View className="hairline overflow-hidden rounded-xl">{body}</View>
  );

  return onPress ? <Pressable onPress={onPress}>{framed}</Pressable> : framed;
}
