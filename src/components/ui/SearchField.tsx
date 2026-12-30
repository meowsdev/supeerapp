import { TextInput, View } from 'react-native';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

/** The search pill. One shape, wherever something is searched. */
export function SearchField({ value, onChange, placeholder = 'Search' }: Props) {
  const t = useT();

  return (
    <View className="h-14 flex-1 justify-center rounded-full bg-white px-5">
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={t(placeholder)}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        textAlign="center"
        className="type-body h-14 p-0"
      />
    </View>
  );
}
