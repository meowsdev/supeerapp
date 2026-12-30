import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { useNow } from '@/hooks/useNow';
import type { ApiOrder } from '@/features/orders/orders.types';
import { formatDhakaTime, formatDuration } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useOrderTiming } from '../../hooks/useOrderTiming';
import { ChatCard } from './ChatCard';
import { TimeExtensionRow } from './TimeExtensionRow';

/** The client may say "they never came" for a day after the arrival was marked. */
const DISPUTE_WINDOW_MS = 24 * 60 * 60 * 1000;

const minutesSince = (iso: string, now: number) =>
  Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
const minutesUntil = (iso: string, now: number) =>
  Math.max(0, Math.round((new Date(iso).getTime() - now) / 60_000));

/** One fact of the clock: the quiet label, then the time itself. */
function Fact({ label, value, tone }: { label: string; value: string; tone?: 'late' }) {
  const t = useT();
  return (
    <View className="flex-row flex-wrap gap-1">
      <AppText variant="body" className="text-muted">
        {`${t(label)}:`}
      </AppText>
      <AppText variant="body" className={tone === 'late' ? 'text-danger' : ''}>
        {value}
      </AppText>
    </View>
  );
}

/**
 * When the worker must come and by when the work must be done — master-web's
 * `OrderTimingCard` for the client. The lateness moves on its own (`useNow`),
 * the asks for more time are answered here, and a day after an arrival the
 * client can still say nobody came.
 */
export function OrderTimingCard({ order, canAnswer }: { order: ApiOrder; canAnswer: boolean }) {
  const t = useT();
  const now = useNow();
  const timing = order.timing;
  const { extensions, respond, disputeArrival } = useOrderTiming(order.id, Boolean(timing));

  if (!timing) return null;

  const isRunning = order.orderStatus === 'ACCEPTED' || order.orderStatus === 'IN_PROGRESS';
  const isOnHold = Boolean(order.isOnHold);
  const isDone = timing.phase === 'DONE';
  const live = isRunning && !isOnHold && !isDone;

  // The server's numbers are as of the last fetch; while it runs, the clock here keeps counting.
  const arrivalLate = !timing.arrivedAt && live ? minutesSince(timing.arriveBy, now) : timing.arrivalLateMin;
  const workLate =
    timing.finishBy && timing.arrivedAt && live ? minutesSince(timing.finishBy, now) : timing.workLateMin;

  const state = isDone
    ? arrivalLate > 0 || workLate > 0
      ? 'Finished late'
      : 'On time'
    : isOnHold
      ? 'Hold: the clock is stopped'
      : !timing.arrivedAt && arrivalLate > 0
        ? `${formatDuration(arrivalLate)} ${t('late to arrive')}`
        : timing.arrivedAt && workLate > 0
          ? `${formatDuration(workLate)} ${t('late on the work')}`
          : timing.arrivedAt
            ? 'Work in progress'
            : 'Waiting for arrival';

  const canDispute =
    canAnswer &&
    Boolean(timing.arrivedAt) &&
    !timing.arrivalDisputedAt &&
    now - new Date(timing.arrivedAt!).getTime() < DISPUTE_WINDOW_MS;

  return (
    <ChatCard title="Schedule" state={state} live={live}>
      <Fact
        label="Arrival window"
        value={`${formatDhakaTime(timing.slotStart)} – ${formatDhakaTime(timing.slotEnd, false)}`}
      />

      {!timing.arrivedAt && timing.arriveBy !== timing.slotEnd ? (
        <Fact label="Must arrive by" value={formatDhakaTime(timing.arriveBy)} />
      ) : null}

      {timing.arrivedAt ? (
        <Fact
          label="Arrived"
          value={
            timing.arrivalLateMin > 0
              ? `${formatDhakaTime(timing.arrivedAt)} (${formatDuration(timing.arrivalLateMin)} ${t('late')})`
              : formatDhakaTime(timing.arrivedAt)
          }
          tone={timing.arrivalLateMin > 0 ? 'late' : undefined}
        />
      ) : null}

      <Fact
        label="Work time"
        value={
          timing.finishBy
            ? `${formatDuration(timing.workMinutes)}, ${t('must finish by')} ${formatDhakaTime(timing.finishBy)}${
                live && workLate === 0 ? ` (${formatDuration(minutesUntil(timing.finishBy, now))} ${t('left')})` : ''
              }`
            : formatDuration(timing.workMinutes)
        }
      />

      {extensions.length > 0 ? (
        <View className="gap-2 border-t border-line pt-2">
          {extensions.map((extension) => (
            <TimeExtensionRow
              key={extension.id}
              extension={extension}
              canAnswer={canAnswer && isRunning}
              isAnswering={respond.isPending}
              onAnswer={(accept) => respond.mutate({ id: extension.id, accept })}
            />
          ))}
        </View>
      ) : null}

      {timing.arrivalDisputedAt ? (
        <AppText variant="caption" className="text-warning">
          {t(
            timing.arrivalDisputeConfirmed === null
              ? 'You reported that the partner did not come. An admin is looking into it.'
              : timing.arrivalDisputeConfirmed
                ? 'An admin confirmed: the partner did not come.'
                : 'An admin found that the partner did come.'
          )}
        </AppText>
      ) : canDispute ? (
        <Button
          label={t('The partner did not come?')}
          variant="danger"
          size="xs"
          disabled={disputeArrival.isPending}
          onPress={() => disputeArrival.mutate()}
        />
      ) : null}
    </ChatCard>
  );
}
