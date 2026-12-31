import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatAmount, formatTime } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type { ExtraChargeRequest } from '../../extra-charge.types';
import { ChatCard } from './ChatCard';

const STATE_LABEL: Record<ExtraChargeRequest['status'], string> = {
  PENDING: 'Waiting for your answer',
  APPROVED: 'Added to the bill',
  REJECTED: 'Rejected',
};

/** One money line of the card: the words on the left, the amount on the right. */
function MoneyLine({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  const t = useT();
  return (
    <View className="flex-row justify-between gap-3">
      <AppText variant={strong ? 'bodyStrong' : 'body'} className={strong ? '' : 'text-muted'}>
        {t(label)}
      </AppText>
      <AppText variant={strong ? 'bodyStrong' : 'body'}>{formatAmount(value)}</AppText>
    </View>
  );
}

/**
 * Extra work the worker found on site: what was added, what the bill becomes,
 * and Reject / Approve — master-web's `ExtraChargeCard` for the client. The
 * worker sees the very same card without the buttons.
 */
export function ExtraChargeCard({
  request,
  canAnswer,
  isAnswering,
  onApprove,
  onReject,
}: {
  request: ExtraChargeRequest;
  canAnswer: boolean;
  isAnswering: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  const t = useT();
  const earlier = Number(request.previousTotal);
  const added = Number(request.totalAmount);
  const isOpen = request.status === 'PENDING';

  return (
    <ChatCard
      title="Extra service and parts"
      // The worker raised it, so only the client is being waited on.
      state={isOpen && !canAnswer ? 'Waiting for the client' : STATE_LABEL[request.status]}
      live={isOpen}
    >
      <View className="gap-1">
        {request.items.map((item, index) => (
          <View key={`${item.label}-${index}`} className="flex-row justify-between gap-3">
            <AppText variant="body" className="shrink">
              {item.label}
            </AppText>
            <AppText variant="body">{formatAmount(Number(item.amount))}</AppText>
          </View>
        ))}
      </View>

      <View className="gap-1 border-t border-line pt-2">
        <MoneyLine label="Earlier bill" value={earlier} />
        <MoneyLine label="Newly added cost" value={added} />
        <MoneyLine label="New total bill" value={earlier + added} strong />
      </View>

      {isOpen && request.autoApproveAt ? (
        <AppText variant="caption" className="text-warning">
          {`${t('With no answer by')} ${formatTime(request.autoApproveAt)} ${t('this is approved automatically.')}`}
        </AppText>
      ) : null}

      {request.isAutoApproved ? (
        <AppText variant="caption" className="text-muted">
          {t('Auto-approved: no answer came in time.')}
        </AppText>
      ) : null}

      {canAnswer && isOpen ? (
        <View className="flex-row gap-2 pt-1">
          <Button
            label={t('Reject')}
            variant="danger"
            size="xs"
            className="flex-1"
            disabled={isAnswering}
            onPress={onReject}
          />
          <Button
            label={`${t('Approve')} ${formatAmount(earlier + added)}`}
            size="xs"
            className="flex-1"
            disabled={isAnswering}
            onPress={onApprove}
          />
        </View>
      ) : null}
    </ChatCard>
  );
}
