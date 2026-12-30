import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { useT } from '@/lib/i18n';
import { useOrderRevision } from '../../hooks/useOrderRevision';
import { freeRevisionsLeft, REVISION_WINDOW_DAYS } from '../../revision';

/**
 * "Send for revision": what is wrong, in the sheet the + opens. Inside the
 * warranty the order goes back to the worker to be put right, and there is
 * no new charge for it.
 */
export function RevisionRequestSheet({
  order,
  open,
  onClose,
}: {
  order: ApiOrder;
  open: boolean;
  onClose: () => void;
}) {
  const t = useT();
  const [issue, setIssue] = useState('');
  const request = useOrderRevision(order.id, () => {
    setIssue('');
    onClose();
  });

  const left = freeRevisionsLeft(order);
  const isReady = issue.trim().length >= 5 && !request.isPending && left !== 0;

  return (
    <SheetShell open={open} onClose={onClose}>
      <AppText variant="heading" className="pb-2">
        {t('Send for revision')}
      </AppText>

      <AppText variant="caption" className="text-muted">
        {order.serviceKind === 'DIGITAL'
          ? t('The work goes back to the partner to be done again. There is no new charge for it.')
          : `${t('Inside the')} ${REVISION_WINDOW_DAYS}${t('-day service warranty the order goes back to the partner. There is no new charge for it.')}`}
      </AppText>

      {left !== null ? (
        <AppText variant="label" className="pt-3">
          {`${t('Free revisions left')}: ${left} / ${order.revisionsAllowed ?? left}`}
        </AppText>
      ) : null}

      {left === 0 ? (
        <AppText variant="caption" className="text-muted">
          {t('All the free revisions are used. Ask support to add more to this order.')}
        </AppText>
      ) : null}

      <View className="gap-2 pb-2 pt-4">
        <AppText variant="label">{t('What is the problem?')}</AppText>
        <Input
          tone="form"
          multiline
          maxLength={1000}
          value={issue}
          onChangeText={setIssue}
          placeholder={t('Write what went wrong')}
        />
        <Button
          label={t('Send for revision')}
          loading={request.isPending}
          disabled={!isReady}
          onPress={() => request.mutate(issue.trim())}
        />
      </View>
    </SheetShell>
  );
}
