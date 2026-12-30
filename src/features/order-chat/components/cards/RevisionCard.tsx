import { AppText } from '@/components/ui';
import type { ApiOrder } from '@/features/orders/orders.types';
import { useT } from '@/lib/i18n';
import { openRevision, revisionDaysLeft } from '../../revision';
import { ChatCard } from './ChatCard';

/**
 * The revision the worker is on, and — once the job is finished and nothing
 * is running — how long the warranty still has to run. Asking for one is in
 * the message box's +, where every order action lives.
 */
export function RevisionCard({ order }: { order: ApiOrder }) {
  const t = useT();
  const running = openRevision(order);
  const daysLeft = revisionDaysLeft(order);

  if (running) {
    return (
      <ChatCard title="Revision in progress" state="Being put right" live>
        {running.issueDescription ? (
          <AppText variant="body">{`“${running.issueDescription}”`}</AppText>
        ) : null}
      </ChatCard>
    );
  }

  if (daysLeft === null) return null;

  return (
    <ChatCard title="Service warranty">
      <AppText variant="caption" className="text-muted">
        {`${t('Something not right? Send it back within')} ${daysLeft} ${t(daysLeft === 1 ? 'day' : 'days')}. ${t('There is no new charge for it.')}`}
      </AppText>
    </ChatCard>
  );
}
