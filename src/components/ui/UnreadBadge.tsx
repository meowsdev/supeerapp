import { View } from 'react-native';
import { AppText } from './AppText';

type Props = {
  count: number;
  /** Sits on the corner of whatever it is given to (a tab, the bell). */
  floating?: boolean;
};

/**
 * How many are still unread, as a solid count: the bell on the header and the
 * Inbox tab wear the same one. Nothing is drawn at zero.
 */
export function UnreadBadge({ count, floating = true }: Props) {
  if (count <= 0) return null;

  return (
    <View
      className={`min-w-[18px] items-center justify-center rounded-full bg-brand-red px-1.5 py-px ${
        floating ? 'absolute -right-1.5 -top-1' : ''
      }`}
    >
      <AppText variant="caption" className="text-[11px] leading-[14px] text-white">
        {count > 99 ? '99+' : count}
      </AppText>
    </View>
  );
}
