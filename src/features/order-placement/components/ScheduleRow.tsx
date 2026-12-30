import { HugeiconsIcon } from '@hugeicons/react-native';
import { Calendar03Icon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, SoftTint } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { scheduleLabel } from '../schedule-days';

type Props = {
  date?: string;
  timeSlot?: string;
  onChange: () => void;
  /** What it says before anything is picked. */
  emptyLabel?: string;
  /** A digital job has a deadline day and no visit window. */
  dateOnly?: boolean;
};

/** When the partner comes. Warm, like everything the schedule touches. */
export function ScheduleRow({
  date,
  timeSlot,
  onChange,
  emptyLabel = 'Pick a day and time',
  dateOnly = false,
}: Props) {
  const t = useT();
  const picked = Boolean(date) && (dateOnly || Boolean(timeSlot));

  return (
    <Pressable
      onPress={onChange}
      className="h-14 flex-row items-center gap-2.5 overflow-hidden rounded-2xl border border-brand-red bg-white px-4"
    >
      <SoftTint warm className="rounded-2xl" />
      <HugeiconsIcon icon={Calendar03Icon} size={18} color={colors.brandRed} strokeWidth={1.9} />

      <View className="min-w-0 flex-1">
        <AppText variant="bodyStrong" numberOfLines={1} className="text-brand-red">
          {picked ? scheduleLabel(date as string, timeSlot ?? '') : t(emptyLabel)}
        </AppText>
      </View>

      {picked ? (
        <AppText variant="body" className="text-brand-red underline">
          {t('Change')}
        </AppText>
      ) : null}
    </Pressable>
  );
}
