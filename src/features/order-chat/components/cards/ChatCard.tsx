import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';

/**
 * The shell every card inside a chat wears — the price, the clock, the extra
 * charge, the completed job, the revision. One white panel with a heading and
 * a quiet state word on the right, so a chat full of cards reads as one
 * family (master-web's own order-chat cards).
 *
 * `live` is the card the chat is waiting on: it keeps the brand border, while
 * one that has been answered steps back.
 */
export function ChatCard({
  title,
  state,
  live = false,
  children,
}: {
  title: string;
  /** The small word on the right: what this card is waiting for, or how it ended. */
  state?: string | null;
  live?: boolean;
  children: React.ReactNode;
}) {
  const t = useT();

  return (
    <View
      className={`gap-2 rounded-2xl bg-white p-3.5 ${
        live ? 'hairline border-primary' : 'hairline border-line opacity-90'
      }`}
    >
      <View className="flex-row items-center justify-between gap-2">
        <AppText variant="bodyStrong" className="shrink">
          {t(title)}
        </AppText>
        {state ? (
          <AppText variant="caption" className="shrink-0 text-muted">
            {t(state)}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
  );
}
