import { UserIcon } from '@hugeicons/core-free-icons';
import { AppText, Input, SectionCard } from '@/components/ui';
import { PhoneField } from '@/features/auth/components/PhoneField';
import { useT } from '@/lib/i18n';
import type { PartnerOrder } from '../../hooks/usePartnerOrder';

/**
 * Who the order is for. The number is all the backend needs — a number it has
 * never seen becomes a client account — so the name is there to help, not to
 * be asked for. Nothing about the client is looked up: a worker may not read
 * other people's details.
 */
export function ClientSection({ order }: { order: PartnerOrder }) {
  const t = useT();

  return (
    <SectionCard title="Who is it for" icon={UserIcon} className="gap-4">
      <PhoneField
        value={order.work.clientPhone}
        onChange={(clientPhone) => order.setWork({ clientPhone })}
      />

      <Input
        label="Client's name"
        tone="filled"
        value={order.work.clientName}
        onChangeText={(clientName) => order.setWork({ clientName })}
        placeholder={t('Optional')}
        maxLength={100}
      />

      <AppText variant="caption" className="text-muted">
        {t('A new number becomes a client account.')}
      </AppText>
    </SectionCard>
  );
}
