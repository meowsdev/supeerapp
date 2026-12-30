import { HugeiconsIcon } from '@hugeicons/react-native';
import { Clock01Icon } from '@hugeicons/core-free-icons';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors } from '@/theme';

/** Seconds left, never below zero. */
const secondsTo = (deadline: string, now: number) =>
  Math.max(0, Math.floor((new Date(deadline).getTime() - now) / 1000));

/** `24:56:12`. Hours are not wrapped at 24: a two-day job reads 48:00:00. */
function clock(total: number): string {
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${hours}:${pad(minutes)}:${pad(seconds)}`;
}

const HOUR = 3600;

/**
 * The time left on an order, ticking once a second: quiet while there is
 * plenty, amber inside the last hour, red once it has run out.
 */
export function OrderCountdown({ deadlineAt }: { deadlineAt: string }) {
  // One clock for the component; the time left is read off it, so a new
  // deadline is picked up without having to reset any state.
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const left = secondsTo(deadlineAt, now);

  const tone =
    left === 0
      ? { fill: 'bg-danger-soft', text: 'text-danger', icon: colors.danger }
      : left <= HOUR
        ? { fill: 'bg-warning-soft', text: 'text-warning', icon: colors.warning }
        : { fill: 'bg-field', text: 'text-muted', icon: colors.muted };

  return (
    <View className={`h-6 flex-row items-center gap-1 rounded-full px-2 ${tone.fill}`}>
      <HugeiconsIcon icon={Clock01Icon} size={12} color={tone.icon} strokeWidth={2} />
      <AppText variant="caption" className={tone.text}>
        {clock(left)}
      </AppText>
    </View>
  );
}
