import { WrenchIcon } from '@hugeicons/core-free-icons';
import { AppText, Input, SectionCard } from '@/components/ui';
import { useT } from '@/lib/i18n';
import type { PartnerOrder } from '../../hooks/usePartnerOrder';

/**
 * The job itself, typed by hand: this is work the catalog does not hold. The
 * price is the one optional line — left empty, the order waits for the price
 * sent in the chat after the visit, like a client's own custom request.
 */
export function WorkSection({ order }: { order: PartnerOrder }) {
  const t = useT();

  return (
    <SectionCard title="The work" icon={WrenchIcon} className="gap-4">
      <Input
        label="Service"
        tone="filled"
        value={order.work.mainServiceName}
        onChangeText={(mainServiceName) => order.setWork({ mainServiceName })}
        placeholder={t('AC, Fridge, Generator...')}
        maxLength={100}
      />

      <Input
        label="What the work is"
        tone="filled"
        value={order.work.subServiceName}
        onChangeText={(subServiceName) => order.setWork({ subServiceName })}
        placeholder={t('Gas refill, servicing...')}
        maxLength={200}
      />

      <Input
        label="Details"
        tone="filled"
        multiline
        value={order.work.description}
        onChangeText={(description) => order.setWork({ description })}
        placeholder={t('Optional')}
        maxLength={1000}
        className="h-20"
      />

      <Input
        label="Price"
        tone="filled"
        keyboardType="number-pad"
        value={order.work.price}
        onChangeText={(price) => order.setWork({ price: price.replace(/\D/g, '').slice(0, 7) })}
        placeholder={t('Empty = send the price later')}
        leading={
          <AppText variant="body" className="mr-1 text-muted">
            ৳
          </AppText>
        }
      />
    </SectionCard>
  );
}
