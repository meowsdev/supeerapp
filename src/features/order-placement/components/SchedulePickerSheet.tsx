import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Calendar03Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Button, SheetShell, Skeleton, SoftTint } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useScheduleStore } from '@/store/useScheduleStore';
import { useTimeSlots } from '../hooks/usePlacement';
import { upcomingDays } from '../schedule-days';
import { ScheduleDayStrip } from './ScheduleDayStrip';
import { ScheduleSlotGrid } from './ScheduleSlotGrid';

/**
 * Tap to Schedule: which day, then which window. Confirm keeps the choice and
 * opens the order's confirm screen. It is mounted fresh each time it opens,
 * so it always starts from what was picked for that service.
 */
export function SchedulePickerSheet({ mainServiceId }: { mainServiceId: string }) {
  const t = useT();
  const close = useScheduleStore((state) => state.close);
  const keep = useScheduleStore((state) => state.set);
  const mode = useScheduleStore((state) => state.mode);
  const goToConfirm = useScheduleStore((state) => state.goToConfirm);
  // A digital job is delivered online: the day is its deadline and there is no visit window.
  const needsSlot = mode === 'slot';

  const { data: slots = [], isLoading } = useTimeSlots();
  const [days] = useState(() => upcomingDays());
  const [date, setDate] = useState(() => {
    const picked = useScheduleStore.getState().schedules[mainServiceId];
    return picked && days.some((day) => day.iso === picked.date) ? picked.date : '';
  });
  const [timeSlot, setTimeSlot] = useState(() =>
    date ? (useScheduleStore.getState().schedules[mainServiceId]?.timeSlot ?? '') : ''
  );

  const confirm = () => {
    if (!date || (needsSlot && !timeSlot)) return;
    keep(mainServiceId, { date, timeSlot: needsSlot ? timeSlot : '' });
    close();
    // A form that holds its own picker keeps the person where they were.
    if (goToConfirm) {
      router.push({ pathname: '/order/confirm', params: { serviceId: mainServiceId } });
    }
  };

  return (
    <SheetShell
      open
      onClose={close}
      footer={
        <View className="flex-row gap-3">
          <Button label={t('Cancel')} variant="outline" onPress={close} className="flex-1" />
          <Button
            label={t('Confirm')}
            variant="warm"
            disabled={!date || (needsSlot && !timeSlot)}
            onPress={confirm}
            className="flex-1"
          />
        </View>
      }
    >
      <View className="gap-4 rounded-2xl border border-line p-3.5">
        <View className="flex-row items-center gap-2.5">
          <View className="size-9 items-center justify-center overflow-hidden rounded-xl bg-white">
            <SoftTint warm className="rounded-xl" />
            <HugeiconsIcon icon={Calendar03Icon} size={18} color={colors.brandRed} strokeWidth={2} />
          </View>
          <AppText variant="heading" className="flex-1">
            {t(needsSlot ? 'When do you want the service?' : 'When do you need it delivered?')}
          </AppText>
        </View>

        <ScheduleDayStrip
          days={days}
          value={date}
          onPick={(iso) => {
            setDate(iso);
            // A new day has windows of its own: the old pick may be gone or over.
            setTimeSlot('');
          }}
        />

        {!needsSlot ? null : isLoading ? (
          <View className="flex-row flex-wrap gap-2.5">
            {[0, 1, 2, 3].map((key) => (
              <Skeleton key={key} className="h-14 flex-1 basis-[46%] rounded-full" />
            ))}
          </View>
        ) : date ? (
          <ScheduleSlotGrid slots={slots} dayIso={date} value={timeSlot} onPick={setTimeSlot} />
        ) : (
          <AppText variant="caption" className="py-2 text-center">
            {t('Pick a day first')}
          </AppText>
        )}
      </View>
    </SheetShell>
  );
}
