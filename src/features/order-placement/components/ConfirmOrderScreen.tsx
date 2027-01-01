import { router } from 'expo-router';
import { View } from 'react-native';
import { Header, Screen } from '@/components/layout';
import { AppText, EmptyState } from '@/components/ui';
import { kindOf } from '@/features/catalog/catalog.types';
import { useMainService } from '@/features/catalog/hooks/useCatalog';
import { PartnerOrderRow } from '@/features/partners/components/PartnerOrderRow';
import { toApiFailure } from '@/lib/api-error';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { useScheduleStore } from '@/store/useScheduleStore';
import { useOrderNotice } from '../hooks/usePlacement';
import { usePlaceCart } from '../hooks/usePlaceCart';
import { placementService } from '../placement.service';
import type { PlacedOrder } from '../placement.types';
import { AddressSection } from './AddressSection';
import { CartLinesSection } from './CartLinesSection';
import { ConfirmAction } from './ConfirmAction';
import { OrderNoticeSheet } from './OrderNoticeSheet';
import { PriceSummary } from './PriceSummary';
import { ScheduleRow } from './ScheduleRow';

/**
 * The last screen before an order exists: what is being ordered, where, when,
 * what it costs, and — for someone not signed in yet — their number. The
 * order is placed only once every one of those is answered.
 */
export function ConfirmOrderScreen({ serviceId }: { serviceId: string }) {
  const t = useT();
  const signedIn = useAuthStore((state) => state.status === 'signedIn');
  const openSchedule = useScheduleStore((state) => state.open);
  const { data: service } = useMainService(serviceId);
  const cart = usePlaceCart(serviceId);
  const forPartner = useCartStore((state) => state.cartPartners[serviceId]);
  const notice = useOrderNotice(Boolean(cart.placed));

  const missing = cart.place.missing.map((field) => t(field)).join(', ');

  if (cart.lines.length === 0 && !cart.placed) {
    return (
      <Screen padded={false} edges={['top']}>
        <Header title="Confirm Order" showBack />
        <EmptyState
          title="Your cart is empty"
          hint="Add an option from a package first."
          actionLabel="Back to the service"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top']} scroll>
      <Header title="Confirm Order" showBack />

      <View className="gap-2.5 px-3 pb-6">
        {/* Filled from somebody's own page: their name, before anything is confirmed. */}
        {forPartner ? <PartnerOrderRow partnerUserId={forPartner} /> : null}

        <CartLinesSection
          serviceName={service?.name ?? t('Service')}
          mainServiceId={serviceId}
          lines={cart.lines}
          description={cart.description}
          onDescription={cart.setDescription}
        />

        <AddressSection
          districtId={cart.place.districtId}
          upazilaId={cart.place.upazilaId}
          addressDetail={cart.place.addressDetail}
          onDistrict={cart.place.selectDistrict}
          onUpazila={cart.place.setUpazilaId}
          onAddress={cart.place.setAddressDetail}
        />

        <ScheduleRow
          date={cart.picked?.date}
          timeSlot={cart.picked?.timeSlot}
          onChange={() => openSchedule(serviceId)}
        />

        <PriceSummary
          quote={cart.quote.data}
          loading={cart.quote.isLoading}
          error={cart.quote.error ? toApiFailure(cart.quote.error).message : null}
        />

        {cart.submit.error ? (
          <AppText variant="caption" className="px-1 text-danger">
            {toApiFailure(cart.submit.error).message}
          </AppText>
        ) : null}

        <ConfirmAction
          signedIn={signedIn}
          ready={cart.ready}
          placing={cart.submit.isPending}
          missing={missing}
          onPlace={async () => {
            await cart.submit.mutateAsync();
          }}
        />
      </View>

      <OrderNoticeSheet
        open={Boolean(cart.placed)}
        notice={notice.data}
        kind={service ? kindOf(service) : 'HOME'}
        onAgree={() => {
          if (cart.placed) {
            void placementService.agreeToNotice(cart.placed.id).catch(() => undefined);
          }
          goToOrder(cart.placed);
        }}
        onClose={() => goToOrder(cart.placed)}
      />
    </Screen>
  );
}

/** Either way the order stands, and its own screen opens next. */
function goToOrder(order: PlacedOrder | null) {
  if (!order) return;
  router.replace({ pathname: '/order/[id]', params: { id: order.id } });
}
