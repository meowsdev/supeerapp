import { Pressable, View } from 'react-native';
import { AppText, Avatar, Button, SheetShell, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOrderSpecialist } from '../../hooks/useOrderSpecialist';

/**
 * Which of the partner's own team works this order. Only a partner opens it:
 * a specialist does not choose who does the job, and the backend agrees.
 */
export function AssignSpecialistSheet({
  open,
  orderId,
  assignedUserId,
  onClose,
}: {
  open: boolean;
  orderId: string;
  /** Who is on the order now, so their row can say so. */
  assignedUserId?: string | null;
  onClose: () => void;
}) {
  const t = useT();
  const { options, isLoading, assign } = useOrderSpecialist(orderId, open);

  return (
    <SheetShell open={open} onClose={onClose}>
      <View className="gap-3 pb-4">
        <AppText variant="heading">{t('Who is doing this job?')}</AppText>

        {isLoading ? (
          <>
            <Skeleton className="h-14 w-full rounded-2xl" />
            <Skeleton className="h-14 w-full rounded-2xl" />
          </>
        ) : options.length === 0 ? (
          <AppText variant="caption" className="text-muted">
            {t('You have no specialists on your team yet.')}
          </AppText>
        ) : (
          options.map((option) => {
            const picked = option.isAssigned || option.userId === assignedUserId;
            return (
              <Pressable
                key={option.id}
                disabled={assign.isPending}
                onPress={() => assign.mutate(option.id, { onSuccess: onClose })}
                className={`flex-row items-center gap-3 rounded-2xl p-3 ${
                  picked ? 'bg-surface hairline border-primary' : 'bg-surface'
                }`}
              >
                <Avatar name={option.name ?? ''} photoUrl={option.profilePhoto} size={40} />
                <View className="min-w-0 flex-1">
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {option.name ?? t('No name')}
                  </AppText>
                  {option.expertise ? (
                    <AppText variant="caption" className="text-muted" numberOfLines={1}>
                      {option.expertise}
                    </AppText>
                  ) : null}
                </View>
                {picked ? (
                  <AppText variant="caption" className="text-primary">
                    {t('On the job')}
                  </AppText>
                ) : null}
              </Pressable>
            );
          })
        )}

        {assignedUserId ? (
          <Button
            label={t('Take them off the order')}
            variant="danger"
            disabled={assign.isPending}
            onPress={() => assign.mutate(null, { onSuccess: onClose })}
          />
        ) : null}
      </View>
    </SheetShell>
  );
}
