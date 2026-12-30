import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { AppText } from './AppText';

const LENGTH = 6;

type Props = {
  value: string;
  onChange: (code: string) => void;
  /** Off until a code has been sent. */
  editable?: boolean;
  /** The code was refused: every box turns red until the next keystroke. */
  invalid?: boolean;
};

/**
 * The six digits of a code. One hidden field holds it and the boxes only draw
 * it, so the keyboard's own SMS autofill and paste keep working.
 *
 * A box says which of four things it is: empty, holding a digit, the one being
 * typed into, or part of a code that was refused.
 */
export function OtpBoxes({ value, onChange, editable = true, invalid = false }: Props) {
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const digits = Array.from({ length: LENGTH }, (_, index) => value[index] ?? '');
  const caret = Math.min(value.length, LENGTH - 1);

  return (
    <Pressable
      onPress={() => field.current?.focus()}
      disabled={!editable}
      className="flex-row gap-2"
    >
      {digits.map((digit, index) => (
        <Box
          key={index}
          digit={digit}
          invalid={invalid}
          active={editable && focused && !invalid && index === caret}
        />
      ))}

      <TextInput
        ref={field}
        value={value}
        onChangeText={(next) => onChange(next.replace(/\D/g, '').slice(0, LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={editable}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={LENGTH}
        className="absolute size-full opacity-0"
      />
    </Pressable>
  );
}

function Box({ digit, active, invalid }: { digit: string; active: boolean; invalid: boolean }) {
  const look = invalid
    ? 'border-danger bg-white'
    : digit || active
      ? 'border-transparent bg-field'
      : 'border-line bg-white';

  return (
    <View className={`h-14 flex-1 items-center justify-center rounded-2xl border ${look}`}>
      <AppText variant="bodyStrong" className={digit ? 'text-ink' : 'text-faint'}>
        {digit || '-'}
      </AppText>
    </View>
  );
}
