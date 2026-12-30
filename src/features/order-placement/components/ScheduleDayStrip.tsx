import { Pressable, ScrollView } from 'react-native';
import { AppText, SoftTint } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { ScheduleDay } from '../schedule-days';

type Props = {
  days: ScheduleDay[];
  value: string;
  onPick: (iso: string) => void;
};

/** The row of days. The picked one is warm, like everything in this picker. */
export function ScheduleDayStrip({ days, value, onPick }: Props) {
  const t = useT();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 10, paddingHorizontal: 2 }}
    >
      {days.map((day) => {
        const picked = day.iso === value;
        return (
          <Pressable
            key={day.iso}
            onPress={() => onPick(day.iso)}
            className={`h-[86px] w-[66px] items-center justify-center overflow-hidden rounded-2xl border ${
              picked ? 'border-brand-red bg-white' : 'border-transparent bg-surface'
            }`}
          >
            {picked ? <SoftTint warm className="rounded-2xl" /> : null}
            <AppText
              variant="title"
              className={picked ? 'text-brand-red' : 'text-ink'}
            >
              {day.day}
            </AppText>
            <AppText
              variant="caption"
              className={`mt-1.5 ${picked ? 'text-brand-red' : 'text-muted'}`}
            >
              {day.isToday ? t('Today') : day.weekday}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
