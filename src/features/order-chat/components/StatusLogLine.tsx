import { View } from 'react-native';
import { AppText } from '@/components/ui';
import type { OrderStatusLogEntry } from '@/features/orders/orders.types';
import { ORDER_STATUS_LABEL } from '@/features/orders/orders.types';
import { formatTime } from '@/lib/format';
import { useT } from '@/lib/i18n';

/** Who made the move, when the name is not this viewer's own. */
const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  COUNSELOR: 'Counselor',
  CLIENT: 'Client',
  PARTNER: 'Partner',
  SPECIALIST: 'Specialist',
};

/**
 * What one status move says: "Active → Cancelled", "Hold", "Resume", or —
 * where neither changed — the first line of the reason, which is its own
 * title (master-web's `OrderStatusHistory`, word for word).
 */
function titleOf(entry: OrderStatusLogEntry, t: (text: string) => string): string {
  if (entry.fromStatus === entry.toStatus) {
    if (entry.wasOnHold !== entry.isOnHold) return t(entry.isOnHold ? 'Hold' : 'Resume');
    return entry.reason.split('\n')[0];
  }
  const from = entry.wasOnHold ? t('Hold') : t(ORDER_STATUS_LABEL[entry.fromStatus]);
  return `${from} → ${t(ORDER_STATUS_LABEL[entry.toStatus])}`;
}

/** The rest of the reason, once its first line has become the title. */
const bodyOf = (entry: OrderStatusLogEntry) =>
  entry.fromStatus === entry.toStatus && entry.wasOnHold === entry.isOnHold
    ? entry.reason.split('\n').slice(1).join('\n')
    : entry.reason;

/**
 * One change of the order's status, among the messages — the owner's rule
 * (2026-12-08): each change is its own small line at the moment it happened,
 * on the mover's own side of the chat.
 */
export function StatusLogLine({ entry }: { entry: OrderStatusLogEntry }) {
  const t = useT();
  const body = bodyOf(entry);
  const by =
    entry.changedByName ?? (ROLE_LABEL[entry.changedByRole] ? t(ROLE_LABEL[entry.changedByRole]) : t('Staff'));

  return (
    <View
      className={`max-w-[85%] gap-0.5 rounded-2xl bg-white p-3 hairline border-line ${
        entry.isMine ? 'self-end' : 'self-start'
      }`}
    >
      {entry.isMine ? null : (
        <AppText variant="caption" className="text-muted">
          {by}
        </AppText>
      )}
      <AppText variant="label">{titleOf(entry, t)}</AppText>
      {body ? <AppText variant="caption" className="text-muted">{body}</AppText> : null}
      {entry.approvedByName ? (
        <AppText variant="caption" className="text-muted">
          {`${entry.approvedByName} ${t('approved it')}`}
        </AppText>
      ) : null}
      <AppText variant="caption" className="text-muted">
        {formatTime(entry.createdAt)}
      </AppText>
    </View>
  );
}
