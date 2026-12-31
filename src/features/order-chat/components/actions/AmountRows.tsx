import { Delete02Icon, PlusSignIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, View } from 'react-native';
import { AppText, Input } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/** One line being written: the words, and the taka as typed (so "" is allowed). */
export type AmountRow = { label: string; amount: string };

export const emptyRow: AmountRow = { label: '', amount: '' };

/** The lines that are worth sending: both halves filled in and a real amount. */
export function filledRows(rows: AmountRow[]): { label: string; amount: number }[] {
  return rows
    .map((row) => ({ label: row.label.trim(), amount: Number(row.amount) }))
    .filter((row) => row.label.length >= 2 && Number.isFinite(row.amount) && row.amount > 0);
}

export const rowsTotal = (rows: AmountRow[]) =>
  filledRows(rows).reduce((sum, row) => sum + row.amount, 0);

/** Lines that already exist, ready to be edited: a claim sent back, a price being raised. */
export function rowsFrom(items: { label: string; amount: number | string }[]): AmountRow[] {
  if (items.length === 0) return [{ ...emptyRow }];
  return items.map((item) => ({ label: item.label, amount: String(item.amount) }));
}

type Props = {
  rows: AmountRow[];
  onChange: (rows: AmountRow[]) => void;
  labelPlaceholder: string;
  /** The most lines the backend takes for this list. */
  max: number;
  addLabel?: string;
};

/**
 * The repeating "what, and how much" list: a price's lines, an extra charge's
 * and the costs on a finished job are all written here, so the three forms
 * never grow three copies of the same editor.
 */
export function AmountRows({ rows, onChange, labelPlaceholder, max, addLabel = 'Add a line' }: Props) {
  const t = useT();
  const total = rowsTotal(rows);

  const set = (index: number, patch: Partial<AmountRow>) =>
    onChange(rows.map((row, at) => (at === index ? { ...row, ...patch } : row)));

  return (
    <View className="gap-2">
      {rows.map((row, index) => (
        <View key={index} className="flex-row items-center gap-2">
          <View className="flex-1">
            <Input
              tone="filled"
              value={row.label}
              onChangeText={(label) => set(index, { label })}
              placeholder={labelPlaceholder}
              maxLength={100}
            />
          </View>
          <View className="w-28">
            <Input
              tone="filled"
              value={row.amount}
              onChangeText={(amount) => set(index, { amount: amount.replace(/[^0-9.]/g, '') })}
              placeholder="0"
              keyboardType="number-pad"
            />
          </View>
          <Pressable
            hitSlop={8}
            disabled={rows.length === 1}
            onPress={() => onChange(rows.filter((_, at) => at !== index))}
            className={rows.length === 1 ? 'opacity-30' : ''}
          >
            <HugeiconsIcon icon={Delete02Icon} size={18} color={colors.muted} strokeWidth={1.9} />
          </Pressable>
        </View>
      ))}

      <View className="flex-row items-center justify-between gap-3">
        <Pressable
          disabled={rows.length >= max}
          onPress={() => onChange([...rows, { ...emptyRow }])}
          className={`flex-row items-center gap-1.5 ${rows.length >= max ? 'opacity-30' : ''}`}
        >
          <HugeiconsIcon icon={PlusSignIcon} size={16} color={colors.ink} strokeWidth={2} />
          <AppText variant="label">{t(addLabel)}</AppText>
        </Pressable>

        <AppText variant="bodyStrong" className="text-primary">
          {formatAmount(total)}
        </AppText>
      </View>
    </View>
  );
}
