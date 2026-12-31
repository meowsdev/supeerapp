import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  CallIncoming01Icon,
  CallMissed01Icon,
  CallOutgoing01Icon,
  Call02Icon,
} from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { describeCallLog, type CallLog } from '@/features/chat/call-log';

/**
 * A call that has ended, on the timeline: what kind it was, how long it ran,
 * and the button to ring back. The wording is `describeCallLog`, shared with
 * the web, so one call reads the same in both.
 */
export function CallLogBubble({
  log,
  isMine,
  viewerId,
  at,
  onCall,
}: {
  log: CallLog;
  isMine: boolean;
  viewerId?: string;
  at: string;
  onCall?: () => void;
}) {
  const t = useT();
  const isCaller = log.caller.userId === viewerId;
  const view = describeCallLog(log, {
    isCaller,
    wasIn: log.joined.some((person) => person.userId === viewerId),
  });
  const icon = view.isMissed
    ? CallMissed01Icon
    : isCaller
      ? CallOutgoing01Icon
      : CallIncoming01Icon;

  return (
    <View
      className={`max-w-[85%] gap-2 rounded-2xl p-3 ${isMine ? 'self-end bg-ink' : 'self-start bg-white'}`}
    >
      {/* The text shrinks, never grows: a bubble is as wide as what is in it, and a
          flex-grow column inside one measures to nothing and wraps a letter a line. */}
      <View className="flex-row items-center gap-2.5">
        <View className="size-10 items-center justify-center rounded-full bg-field">
          <HugeiconsIcon
            icon={icon}
            size={20}
            color={view.isMissed ? colors.danger : colors.primary}
            strokeWidth={2}
          />
        </View>
        <View className="shrink">
          <AppText variant="bodyStrong" className={isMine ? 'text-white' : ''}>
            {t(view.title)}
          </AppText>
          <AppText variant="caption" className={isMine ? 'text-faint' : 'text-muted'}>
            {view.detail}
          </AppText>
        </View>
      </View>

      <Button
        label={t(view.actionLabel)}
        variant="outline"
        size="xs"
        icon={Call02Icon}
        onPress={onCall}
        disabled={!onCall}
      />

      <AppText variant="caption" className={`text-right ${isMine ? 'text-faint' : 'text-muted'}`}>
        {formatTime(at)}
      </AppText>
    </View>
  );
}
