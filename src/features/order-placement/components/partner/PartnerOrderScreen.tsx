import { router } from 'expo-router';
import { View } from 'react-native';
import { Header, Screen } from '@/components/layout';
import { AppText, Button } from '@/components/ui';
import { toApiFailure } from '@/lib/api-error';
import { useT } from '@/lib/i18n';
import { usePartnerOrder } from '../../hooks/usePartnerOrder';
import { AddressSection } from '../AddressSection';
import { ScheduleRow } from '../ScheduleRow';
import { ClientSection } from './ClientSection';
import { WorkSection } from './WorkSection';

/**
 * A Partner or Specialist booking a job for one of their own clients. The
 * order is theirs the moment it is placed — it is never offered to another
 * partner — and its chat opens straight away, which is where the price is
 * agreed if none was given here.
 */
export function PartnerOrderScreen() {
  const t = useT();
  const order = usePartnerOrder();

  return (
    <Screen padded={false} edges={['top']} scroll>
      <Header title="New order" showBack />

      <View className="gap-2.5 px-3 pb-6">
        <ClientSection order={order} />
        <WorkSection order={order} />

        <AddressSection
          districtId={order.place.districtId}
          upazilaId={order.place.upazilaId}
          addressDetail={order.place.addressDetail}
          onDistrict={order.place.selectDistrict}
          onUpazila={order.place.setUpazilaId}
          onAddress={order.place.setAddressDetail}
        />

        <View className="rounded-2xl bg-white p-2.5">
          <ScheduleRow
            date={order.picked?.date}
            timeSlot={order.picked?.timeSlot}
            onChange={order.openSchedule}
          />
        </View>

        {order.submit.error ? (
          <AppText variant="caption" className="px-1 text-danger">
            {toApiFailure(order.submit.error).message}
          </AppText>
        ) : null}

        <View className="gap-2 pt-1">
          <Button
            label={t('Place the order')}
            variant="warm"
            disabled={!order.ready}
            loading={order.submit.isPending}
            // mutate, not mutateAsync: a refused order is drawn above the button,
            // and an awaited rejection here would be an unhandled one.
            onPress={() =>
              order.submit.mutate(undefined, {
                onSuccess: ({ order: placed }) =>
                  router.replace({ pathname: '/order/[id]', params: { id: placed.id } }),
              })
            }
          />
          {order.missing.length > 0 ? (
            <AppText variant="caption" className="text-center">
              {`${t('Still needed')}: ${order.missing.map((field) => t(field)).join(', ')}`}
            </AppText>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}
