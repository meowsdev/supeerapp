import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors } from '@/theme';

export const PHONE_LENGTH = 11;

/** Bangladesh only: +88 is fixed, the person types 11 digits starting with 0. */
export function isCompletePhone(value: string): boolean {
  return /^01\d{9}$/.test(value);
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** Off while a code is out: the number is locked until they ask to change it. */
  editable?: boolean;
};

/**
 * The number row: the fixed +88 beside the field. An empty, untouched field is
 * white with a hairline; the moment it holds something or is being typed into,
 * it fills, which is how every field in this flow says "this one is done".
 */
export function PhoneField({ value, onChange, editable = true }: Props) {
  const [focused, setFocused] = useState(false);
  const filled = focused || value.length > 0 || !editable;

  return (
    <View className="flex-row items-center gap-2">
      <View className="h-14 justify-center rounded-full bg-field px-5">
        <AppText variant="bodyStrong" className="text-muted">
          +88
        </AppText>
      </View>

      <TextInput
        value={value}
        onChangeText={(next) => onChange(next.replace(/\D/g, '').slice(0, PHONE_LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={editable}
        keyboardType="number-pad"
        maxLength={PHONE_LENGTH}
        placeholder="01xxxxxxxxx"
        placeholderTextColor={colors.faint}
        className={`type-body h-14 flex-1 rounded-full border px-5 ${
          filled ? 'border-transparent bg-field' : 'border-line bg-white'
        } ${editable ? 'text-ink' : 'text-muted'}`}
      />
    </View>
  );
}
