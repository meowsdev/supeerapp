import { useCallback } from 'react';
import { File01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { Header, Refreshable, Screen } from '@/components/layout';
import { AppText, EmptyState, SectionCard, Skeleton } from '@/components/ui';
import { ScheduleBar } from '@/features/order-placement/components/ScheduleBar';
import { useMainService, usePackage, useServiceReviews } from '../hooks/useCatalog';
import { AboutPackage } from './package/AboutPackage';
import { FaqSection } from './package/FaqSection';
import { HowToOrderSection } from './package/HowToOrderSection';
import { OptionsRow } from './package/OptionsRow';
import { OverviewSection } from './package/OverviewSection';
import { ReviewsSection } from './package/ReviewsSection';

/**
 * One package, top to bottom: its options to order, then everything about it
 * and the service it belongs to. Tap to Schedule stays pinned at the bottom.
 *
 * `partnerUserId` is set when the page was opened from a partner's own list of work (owner,
 * 2027-01-01): the package is the same, the order simply goes to them.
 */
export function PackageDetailScreen({
  id,
  partnerUserId,
}: {
  id: string;
  partnerUserId?: string;
}) {
  const { data: pack, isLoading, isError, refetch } = usePackage(id);
  // The service's own rating, packages and pictures, for the row and the headings.
  const { data: service, refetch: refetchService } = useMainService(pack?.categoryId ?? '');
  // "Review of <service>": the service's reviews, not this one package's.
  const { data: serviceReviews, refetch: refetchReviews } = useServiceReviews(pack?.categoryId ?? '');

  const reload = useCallback(
    () => Promise.all([refetch(), refetchService(), refetchReviews()]),
    [refetch, refetchService, refetchReviews]
  );

  if (isLoading) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Package" showBack />
        <View className="gap-3 p-3">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </View>
      </Screen>
    );
  }

  if (isError || !pack) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Package" showBack />
        <EmptyState title="Could not load this package" actionLabel="Try again" onAction={reload} />
      </Screen>
    );
  }

  const serviceName = pack.mainService.name;

  return (
    <Screen padded={false} edges={['top']}>
      <Header title={pack.name} showBack />

      <Refreshable onRefresh={reload} contentContainerStyle={{ paddingBottom: 16, gap: 10 }}>
        <OptionsRow
          mainServiceId={pack.categoryId}
          pack={pack}
          partnerUserId={partnerUserId}
        />

        <View className="gap-2.5 px-3">
          <AboutPackage
            pack={pack}
            service={
              service && {
                name: serviceName,
                picture: service.iconUrl ?? service.imageUrl,
                rating: service.rating?.average ?? null,
                reviews: service.rating?.count ?? 0,
                packages: service.services.length,
                served: service.servedCount ?? 0,
              }
            }
          />

          <OverviewSection
            serviceName={serviceName}
            included={pack.overview.included}
            excluded={pack.overview.excluded}
          />

          <FaqSection faqs={pack.faqs} />

          <HowToOrderSection steps={pack.howToOrder} />

          {serviceReviews ? (
            <ReviewsSection serviceName={serviceName} reviews={serviceReviews} />
          ) : null}

          {pack.details ? (
            <SectionCard title="Details" icon={File01Icon}>
              <AppText variant="body" className="text-muted">
                {pack.details}
              </AppText>
            </SectionCard>
          ) : null}
        </View>
      </Refreshable>

      <View className="px-3 pb-2">
        <ScheduleBar mainServiceId={pack.categoryId} />
      </View>
    </Screen>
  );
}
