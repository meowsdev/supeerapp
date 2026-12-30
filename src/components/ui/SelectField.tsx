import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { SheetShell } from './SheetShell';
import type { FieldTone } from './Input';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

export type SelectOption = {
  id: number | string;
  label: string;
};

type Props = {
  label: string;
  placeholder: string;
  value: number | string | null;
  options: SelectOption[];
  onSelect: (id: number | string) => void;
  disabled?: boolean;
  /** Matches `<Input tone>`, so a form's fields all look like one family. */
  tone?: FieldTone;
};

/** A choice from a list: a quiet grey field that opens the list in a sheet. */
export function SelectField({
  label,
  placeholder,
  value,
  options,
  onSelect,
  disabled,
  tone = 'filled',
}: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const picked = options.find((option) => option.id === value);

  const look =
    tone === 'form'
      ? `h-14 rounded-full border px-5 ${picked ? 'border-transparent bg-field' : 'border-line bg-white'}`
      : 'h-12 rounded-xl px-4 bg-surface';

  return (
    <View className="gap-2">
      <AppText variant="label">{t(label)}</AppText>

      <Pressable
        onPress={() => !disabled && setOpen(true)}
        className={`flex-row items-center justify-between ${look} ${
          disabled ? 'opacity-50' : ''
        }`}
      >
        <AppText variant="body" className={picked ? 'text-ink' : 'text-muted'}>
          {picked ? picked.label : t(placeholder)}
        </AppText>
        <HugeiconsIcon icon={ArrowDown01Icon} size={18} color={colors.muted} strokeWidth={2} />
      </Pressable>

      <SheetShell open={open} onClose={() => setOpen(false)}>
        <AppText variant="heading" className="pb-2">
          {t(label)}
        </AppText>
        {options.map((option) => (
          <Pressable
            key={option.id}
            onPress={() => {
              onSelect(option.id);
              setOpen(false);
            }}
            className="h-12 flex-row items-center justify-between"
          >
            <AppText variant="body">{option.label}</AppText>
            {option.id === value ? (
              <HugeiconsIcon icon={Tick02Icon} size={18} color={colors.primary} strokeWidth={2.2} />
            ) : null}
          </Pressable>
        ))}
      </SheetShell>
    </View>
  );
}
