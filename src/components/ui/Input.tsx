import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { AppText } from './AppText';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

export type FieldTone = 'outline' | 'filled' | 'form';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  /**
   * 'outline': white with a hairline. 'filled': the quiet grey field of the
   * order form. 'form': the sign-up look — a tall pill that is white while it
   * is empty and fills as soon as it holds something.
   */
  tone?: FieldTone;
  /** Drawn inside the field, before the text: an @, a unit, a currency sign. */
  leading?: React.ReactNode;
  /** Drawn inside the field, at its end: a tick, a unit, a small action. */
  trailing?: React.ReactNode;
  className?: string;
};

/** One text field. The focused state is the brand green, nothing louder. */
export function Input({
  label,
  error,
  tone = 'outline',
  leading,
  trailing,
  className = '',
  ...rest
}: Props) {
  const t = useT();
  const [focused, setFocused] = useState(false);
  const multiline = Boolean(rest.multiline);
  const hasText = Boolean(rest.value);

  const shape =
    tone === 'form'
      ? `rounded-full ${multiline ? 'py-4' : 'h-14'} px-5`
      : `rounded-xl ${multiline ? 'py-3' : 'h-12'} px-4`;

  const look =
    tone === 'filled'
      ? `bg-surface ${focused ? 'border-primary' : 'border-transparent'}`
      : tone === 'form'
        ? error
          ? 'border-danger bg-white'
          : focused || hasText
            ? 'border-transparent bg-field'
            : 'border-line bg-white'
        : `bg-white ${error ? 'border-danger' : focused ? 'border-primary' : 'border-line'}`;

  return (
    <View className="gap-2">
      {label ? <AppText variant="label">{t(label)}</AppText> : null}

      <View className={`flex-row items-center border ${shape} ${look}`}>
        {leading}
        <TextInput
          {...rest}
          onFocus={(event) => {
            setFocused(true);
            rest.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            rest.onBlur?.(event);
          }}
          placeholderTextColor={colors.muted}
          textAlignVertical={multiline ? 'top' : 'center'}
          className={`type-body h-full flex-1 p-0 ${className}`}
        />
        {trailing}
      </View>

      {error ? (
        <AppText variant="caption" className="text-danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
