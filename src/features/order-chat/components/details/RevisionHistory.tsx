import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { OrderRevision } from '@/features/orders/orders.types';
import { DetailNote, DetailRow } from './DetailRow';
import { formatDateTime } from './order-details';

/**
 * Every trip back for a fix, oldest first, inside the Timeline: when and why
 * the client sent it, when it was finished, and whether the first job's
 * quality was the cause. Master-web's `RevisionHistoryItem`.
 */
export function RevisionHistory({ revisions }: { revisions?: OrderRevision[] | null }) {
  const t = useT();
  const sorted = [...(revisions ?? [])].sort(
    (first, second) =>
      new Date(first.createdAt ?? 0).getTime() - new Date(second.createdAt ?? 0).getTime()
  );
  if (sorted.length === 0) return null;

  return (
    <>
      {sorted.map((revision, index) => {
        const number = index + 1;
        const done = revision.revisionStatus === 'COMPLETED';

        return (
          <View key={revision.id ?? number} className="my-1.5 gap-1 rounded-xl bg-warning/10 p-2.5">
            <DetailRow
              label={`${t('Revision')} ${number} · ${t('sent')}`}
              value={formatDateTime(revision.createdAt)}
            />
            <DetailNote label="Client" text={revision.issueDescription} />

            {done ? (
              <>
                <DetailRow
                  label={`${t('Revision')} ${number} · ${t('done')}`}
                  value={formatDateTime(revision.completedAt ?? revision.updatedAt)}
                />
                <DetailNote label="Why it came back" text={revision.completionReason} />
                {typeof revision.wasQualityIssue === 'boolean' ? (
                  <AppText
                    variant="caption"
                    className={revision.wasQualityIssue ? 'text-danger' : 'text-ink'}
                  >
                    {t(
                      revision.wasQualityIssue
                        ? 'Quality issue in the first job'
                        : 'Not a quality issue'
                    )}
                  </AppText>
                ) : null}
              </>
            ) : (
              <AppText variant="caption" className="text-warning">
                {t(revision.revisionStatus === 'REJECTED' ? 'Rejected' : 'In revision now')}
              </AppText>
            )}
          </View>
        );
      })}
    </>
  );
}
