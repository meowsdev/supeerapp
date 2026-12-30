import { Pressable, View } from 'react-native';
import { AppText, SoftTint } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { isSlotPast, shortSlotLabel } from '../schedule-days';

type Props = {
  slots: readonly string[];
  dayIso: string;
  value: string;
  onPick: (slot: string) => void;
};

/** The windows of the chosen day, two to a row. A window that is over is dim. */
export function ScheduleSlotGrid({ slots, dayIso, value, onPick }: Props) {
  const t = useT();
  const open = slots.filter((slot) => !isSlotPast(slot, dayIso));

  if (open.length === 0) {
    return (
      <View className="rounded-2xl bg-warning-soft p-3">
        <AppText variant="caption" className="text-center text-warning">
          {t('Every window for today has passed. Pick another day.')}
        </AppText>
      </View>
    );
  }

  return (
    <View className="flex-row flex-wrap gap-2.5">
      {open.map((slot) => {
        const picked = slot === value;
        const label = shortSlotLabel(slot);
        return (
          <Pressable
            key={slot}
            onPress={() => onPick(slot)}
            className={`h-14 flex-1 basis-[46%] flex-row items-center justify-center gap-1.5 overflow-hidden rounded-full border ${
              picked ? 'border-brand-red bg-white' : 'border-transparent bg-surface'
            }`}
          >
            {picked ? <SoftTint warm className="rounded-full" /> : null}
            <AppText variant="heading" className={picked ? 'text-brand-red' : 'text-ink'}>
              {label.range}
            </AppText>
            <AppText variant="body" className={picked ? 'text-brand-red' : 'text-muted'}>
              {label.period}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
