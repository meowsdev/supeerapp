import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { Message01Icon, UserCircleIcon } from '@hugeicons/core-free-icons';
import { Header, Screen } from '@/components/layout';
import { AppText, Button, EmptyState, SectionCard, Skeleton } from '@/components/ui';
import { useInboxThreads, useOpenThread } from '@/features/inbox/hooks/useInbox';
import { useMyOrders } from '@/features/orders/hooks/useMyOrders';
import { useT } from '@/lib/i18n';
import { toast } from '@/lib/toast';
import { usePartnerPage } from '../hooks/usePartners';
import { pageName } from '../partner-page.types';
import { PartnerIdentityCard } from './PartnerIdentityCard';
import { PartnerReviewList } from './PartnerReviewList';
import { PartnerWorkSection } from './PartnerWorkSection';

/**
 * One partner's page, the same card the website serves at `supeer.app/pro/<name>` (owner, 2027-01-01).
 *
 * **Tapping a partner opens this, never a chat.** Both the directory on the first tab and the Inbox's own
 * list come here first: a client reads who somebody is before handing them work, which is how the website
 * has always done it.
 *
 * Two ways to give them work, and both end in an ordinary order with their name on it (owner,
 * 2027-01-01): **a package of theirs**, at the price the catalog already shows, tapped in the list; or
 * **Custom order**, for work whose price is talked over in the chat first. The second is the loud button
 * at the bottom, because it is the one that fits anything.
 *
 * **Message is not a way in, it is a way back.** It shows once there is an order between the two of them
 * (or a thread already), and from then on it is the personal thread the Inbox lists. Somebody who has
 * ordered nothing from this partner has nothing to say to them yet.
 */
export function PartnerDetailScreen({ userId }: { userId: string }) {
  const t = useT();
  const { data: page, isLoading, isError, refetch } = usePartnerPage(userId);
  const { threads, withWhom } = useInboxThreads();
  const thread = threads.find((one) => withWhom(one).id === userId);
  const { data: orders } = useMyOrders();
  const hasOrder = (orders ?? []).some((order) => order.counterpartUserId === userId);
  const openThread = useOpenThread();

  const openChat = (conversationId: string) =>
    router.push({ pathname: '/chat/[id]', params: { id: conversationId } });

  /* The thread they already have, or the one this opens: either way it is the Inbox's row from now on. */
  const message = () => {
    if (thread) return openChat(thread.id);
    openThread.mutate(
      { partnerId: userId },
      { onSuccess: (opened) => openChat(opened.id), onError: () => toast.error('Could not open this chat') }
    );
  };

  if (isLoading) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Partner" showBack />
        <View className="gap-2.5 px-3">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </View>
      </Screen>
    );
  }

  if (isError || !page) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Partner" showBack />
        <EmptyState
          title="Could not load this partner"
          actionLabel="Try again"
          onAction={refetch}
        />
      </Screen>
    );
  }

  const name = pageName(page);

  return (
    <Screen padded={false} edges={['top']}>
      <Header title={name} showBack />

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View className="gap-2.5 px-3">
          <PartnerIdentityCard page={page} />

          {page.showcase.about ? (
            <SectionCard title="About" icon={UserCircleIcon}>
              <AppText variant="body" className="text-muted">
                {page.showcase.about}
              </AppText>
            </SectionCard>
          ) : null}

          <PartnerWorkSection page={page} />
          <PartnerReviewList reviews={page.reviews} total={page.reviewCount} />
        </View>
      </ScrollView>

      {/* The action stays on the screen: on a long page the one thing to do must not be scrolled away. */}
      <View className="gap-2 border-t border-line bg-white px-3 pb-6 pt-3">
        <Button
          label={t('Custom order — agree the price in chat')}
          fullWidth
          size="lg"
          onPress={() =>
            router.push({ pathname: '/order/new', params: { partnerId: page.userId } })
          }
        />
        {thread || hasOrder ? (
          <Button
            label={t('Message')}
            variant="outline"
            fullWidth
            icon={Message01Icon}
            loading={openThread.isPending}
            onPress={message}
          />
        ) : null}
      </View>
    </Screen>
  );
}
