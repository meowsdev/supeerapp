import { useMemo } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Header, Screen } from '@/components/layout';
import { AppText } from '@/components/ui';
import { PartnerOrderRow } from '@/features/partners/components/PartnerOrderRow';
import { usePartnerPage } from '@/features/partners/hooks/usePartners';
import { toApiFailure } from '@/lib/api-error';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useCustomProblem } from '../../hooks/useCustomProblem';
import { usePlaceCustom } from '../../hooks/usePlaceCustom';
import { useOrderNotice } from '../../hooks/usePlacement';
import { placementService } from '../../placement.service';
import type { PlacedOrder } from '../../placement.types';
import { AddressSection } from '../AddressSection';
import { ConfirmAction } from '../ConfirmAction';
import { OrderNoticeSheet } from '../OrderNoticeSheet';
import { ScheduleRow } from '../ScheduleRow';
import { CustomProblemSection } from './CustomProblemSection';

/**
 * A custom request: what the packages do not cover, told in the person's own
 * words. It costs nothing to place — the partner sees the job and sends a
 * price in the chat, and the work goes ahead only if the client accepts it.
 *
 * Signed in, the form ends with Confirm; a guest fills in the same form and
 * their number instead, and verifying it places the order in one step.
 *
 * `withPartner` is a partner the client picked on their page first (owner, 2027-01-01). Nothing else
 * about the form changes: the order is still a custom request with no price, still placed here, still
 * quoted in the chat. It simply goes to that partner instead of being offered around — and the Service
 * list is narrowed to the work they do, so it can never ask them for something they do not offer.
 */
export function CustomOrderScreen({
  openedFor,
  withPartner,
}: {
  openedFor?: string;
  withPartner?: string;
}) {
  const t = useT();
  const signedIn = useAuthStore((state) => state.status === 'signedIn');
  const partner = usePartnerPage(withPartner ?? '');
  const limitTo = useMemo(
    () =>
      partner.data
        ? {
            kind: partner.data.kind,
            categoryIds: [...new Set(partner.data.skills.map((skill) => skill.categoryId))],
          }
        : undefined,
    [partner.data]
  );
  const problem = useCustomProblem(openedFor, limitTo);
  const order = usePlaceCustom(problem, partner.data?.userId);
  const notice = useOrderNotice(Boolean(order.placed));

  return (
    <Screen padded={false} edges={['top']} scroll>
      <Header title="Custom Request" showBack />

      <View className="gap-2.5 px-3 pb-6">
        {/* Who it is going to, said once at the top: the rest of the form is the same as always. */}
        {withPartner ? <PartnerOrderRow partnerUserId={withPartner} /> : null}

        <CustomProblemSection problem={problem} />

        {/* A digital job is delivered online: it has no place at all. */}
        {problem.isDigital ? null : (
          <AddressSection
            districtId={order.place.districtId}
            upazilaId={order.place.upazilaId}
            addressDetail={order.place.addressDetail}
            onDistrict={order.place.selectDistrict}
            onUpazila={order.place.setUpazilaId}
            onAddress={order.place.setAddressDetail}
          />
        )}

        <View className="rounded-2xl bg-white p-2.5">
          <ScheduleRow
            date={order.picked?.date}
            timeSlot={order.picked?.timeSlot}
            dateOnly={problem.isDigital}
            emptyLabel={problem.isDigital ? 'Tap to set a deadline' : 'Tap to Schedule'}
            onChange={order.openSchedule}
          />
        </View>

        {order.submit.error ? (
          <AppText variant="caption" className="px-1 text-danger">
            {toApiFailure(order.submit.error).message}
          </AppText>
        ) : null}

        <ConfirmAction
          signedIn={signedIn}
          ready={order.ready}
          placing={order.submit.isPending}
          missing={order.missing.map((field) => t(field)).join(', ')}
          onPlace={async () => {
            await order.submit.mutateAsync();
          }}
        />
      </View>

      <OrderNoticeSheet
        open={Boolean(order.placed)}
        notice={notice.data}
        kind={problem.kind}
        onAgree={() => {
          if (order.placed) {
            void placementService.agreeToNotice(order.placed.id).catch(() => undefined);
          }
          goToOrder(order.placed);
        }}
        onClose={() => goToOrder(order.placed)}
      />
    </Screen>
  );
}

/** Either way the order stands, and its own screen opens next. */
function goToOrder(order: PlacedOrder | null) {
  if (!order) return;
  router.replace({ pathname: '/order/[id]', params: { id: order.id } });
}
