import { TextInput, View } from 'react-native';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Told when the field is being typed in, so a header can make room for it. */
  onFocusChange?: (focused: boolean) => void;
};

/**
 * The search pill. One shape, wherever something is searched.
 * The owner's mockup measures it: 70px tall, 36px corners, 20px of side
 * padding and 25px above and below the words (2026-12-31).
 */
export function SearchField({ value, onChange, placeholder = 'Search', onFocusChange }: Props) {
  const t = useT();

  return (
    <View className="bg-white px-5 h-[70px] rounded-[36px] flex-row items-center">
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={t(placeholder)}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        onFocus={() => onFocusChange?.(true)}
        onBlur={() => onFocusChange?.(false)}
        textAlign="center"
        className="type-body h-full flex-1 p-0"
      />
    </View>
  );
}
