import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, View } from 'react-native';
import { AppText, SoftTint, stackedCorners } from '@/components/ui';
import type { RowPlace } from '@/components/ui';
import { formatShortDateTime } from '@/lib/format';
import { colors } from '@/theme';
import type { AppNotification } from '../notifications.types';
import { notificationMark } from './notification-mark';

/** The mark's circle, the size the services and the Inbox give their picture. */
const MARK = 64;

type Props = {
  item: AppNotification;
  onPress: (item: AppNotification) => void;
  /** Which corners this row rounds. The list says, not the row. */
  place?: RowPlace;
  /** The row being opened, so a second tap does not open the same thing twice. */
  busy?: boolean;
};

/**
 * One line of news, in the shape every list in this app uses (`stacked-rows`):
 * white, the mark and the words 14px apart, only the ends of the stack
 * rounded, inside the stack's own 10px gutter. Following the services list
 * was the owner's call (2026-12-31) — before it, these rows were their own
 * design.
 *
 * **Taller than the 92px of a services or Inbox row, and the title takes two
 * lines.** Those rows are headed by a name; this one is headed by the news
 * itself ("Order #QFJ36F: Work finished: payment due 600"), and on one line
 * it was being cut off at the word that matters. Every row is still the same
 * height as the next, which is what the stack actually needs. For the same
 * reason the time sits under the words rather than in a column of its own:
 * a column for it stole a third of the width from the sentence.
 */
export function NotificationRow({ item, onPress, place = 'only', busy = false }: Props) {
  const code = item.order?.referenceCode;
  const unread = !item.readAt;
  // The backend writes the code into an order's title ("Order #QFJ36F: ..."), so repeating it
  // under the words would say the same thing twice. It is only printed when the title lacks it.
  const showCode = Boolean(code && !item.title.includes(code));
  const when = formatShortDateTime(item.createdAt);

  return (
    <Pressable
      onPress={() => onPress(item)}
      disabled={busy}
      className={`h-[104px] flex-row items-center gap-[14px] bg-white px-[10px] ${stackedCorners(place)}`}
    >
      <View
        style={{ width: MARK, height: MARK }}
        className="items-center justify-center overflow-hidden rounded-full"
      >
        <SoftTint className="rounded-full" />
        <HugeiconsIcon
          icon={notificationMark(item.type)}
          size={26}
          color={colors.ink}
          strokeWidth={1.7}
        />
      </View>

      <View className="min-w-0 flex-1 gap-1">
        {/*
          One face for both states. Switching the title between `heading` and `body` for unread
          changed its size *and* its family, so the list jumped as rows were read — the same bug
          the filter chips had. The dot says unread; the words stay still.
        */}
        <AppText variant="heading" numberOfLines={2}>
          {item.title}
        </AppText>

        {item.body ? (
          <AppText variant="caption" numberOfLines={1} className="text-muted">
            {item.body}
          </AppText>
        ) : null}

        <AppText variant="caption" numberOfLines={1} className="text-faint">
          {showCode ? `#${code} · ${when}` : when}
        </AppText>
      </View>

      {/* Unread is said by one dot, as it is everywhere else; the row itself stays white. */}
      {unread ? <View className="size-2 shrink-0 rounded-full bg-primary" /> : null}
    </Pressable>
  );
}
