import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';

/** The day a moment belongs to, in the reader's own time (midnight to midnight). */
const dayOf = (at: number) => {
  const date = new Date(at);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday", then the date itself — master-web's `dayLabel`, word for word. */
export function dayLabel(at: number, now = Date.now()): string {
  const today = dayOf(now);
  const day = dayOf(at);
  if (day === today) return 'Today';
  if (day === today - DAY_MS) return 'Yesterday';
  const sameYear = new Date(day).getFullYear() === new Date(today).getFullYear();
  return new Date(day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

/** Does this moment start a new day after the one before it? */
export const startsNewDay = (at: string, previous?: string) =>
  !previous || dayOf(new Date(at).getTime()) !== dayOf(new Date(previous).getTime());

/** The pill in the middle of the chat that starts a new day. */
export function DaySeparator({ at }: { at: string }) {
  const t = useT();

  return (
    <View className="items-center py-1">
      <AppText variant="caption" className="text-muted">
        {t(dayLabel(new Date(at).getTime()))}
      </AppText>
    </View>
  );
}
