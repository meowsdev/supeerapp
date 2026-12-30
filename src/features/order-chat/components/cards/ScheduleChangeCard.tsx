import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { dayLabel } from '@/features/order-placement/schedule-days';
import { formatDhakaTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import {
  SCHEDULE_STATE_LABEL,
  type OrderScheduleChange,
} from '../../schedule-change.types';
import { ChatCard } from './ChatCard';

const when = (date: string, slot: string) => (slot ? `${dayLabel(date)} · ${slot}` : dayLabel(date));

/**
 * One asked-for change of the visit time: from when to when, why, and — for
 * the side it waits on — Yes or No. Nobody answering means yes, which the
 * line says, so neither side is caught out by it.
 */
export function ScheduleChangeCard({
  change,
  isAnswering,
  onAnswer,
}: {
  change: OrderScheduleChange;
  isAnswering: boolean;
  onAnswer: (approve: boolean) => void;
}) {
  const t = useT();
  const isOpen = change.state === 'PENDING';

  return (
    <ChatCard
      title={change.isMine ? 'You asked for another time' : 'A new time was asked for'}
      state={SCHEDULE_STATE_LABEL[change.state]}
      live={isOpen}
    >
      <AppText variant="body">
        {`${when(change.fromDate, change.fromSlot)} → ${when(change.toDate, change.toSlot)}`}
      </AppText>

      {change.reason ? (
        <AppText variant="caption" className="text-muted">
          {`“${change.reason}”${change.requestedByName ? ` — ${change.requestedByName}` : ''}`}
        </AppText>
      ) : null}

      {isOpen && change.autoApproveAt ? (
        <AppText variant="caption" className="text-muted">
          {`${t('Stands on its own if nobody answers by')} ${formatDhakaTime(change.autoApproveAt)}`}
        </AppText>
      ) : null}

      {change.isAutoApproved ? (
        <AppText variant="caption" className="text-muted">
          {t('Nobody answered in time, so it stands.')}
        </AppText>
      ) : null}

      {isOpen && change.canAnswer ? (
        <View className="flex-row gap-2 pt-1">
          <Button
            label={t('No')}
            variant="outline"
            size="xs"
            className="flex-1"
            disabled={isAnswering}
            onPress={() => onAnswer(false)}
          />
          <Button
            label={t('Yes')}
            size="xs"
            className="flex-1"
            disabled={isAnswering}
            onPress={() => onAnswer(true)}
          />
        </View>
      ) : null}
    </ChatCard>
  );
}
