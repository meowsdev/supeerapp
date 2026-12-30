import { Note01Icon, UserIcon, UserStar01Icon, Wrench01Icon } from '@hugeicons/core-free-icons';
import { AppText } from '@/components/ui';
import { DetailSection } from './DetailSection';
import { useT } from '@/lib/i18n';
import type { ApiOrder } from '@/features/orders/orders.types';
import { DetailNote, DetailRow } from './DetailRow';
import { CREATED_HOW, formatDateTime, personName } from './order-details';

/** A quiet sentence where a section has nobody to name yet. */
function NoOne({ text }: { text: string }) {
  const t = useT();
  return (
    <AppText variant="body" className="text-muted">
      {t(text)}
    </AppText>
  );
}

/**
 * Who made the order, and the three people on it — the web's first four
 * sections of the Order details panel, for the Client, Partner and
 * Specialist alike. The office's own sections (counselor, who took the
 * money) stay on the web: they are staff information.
 */
export function OrderPeopleSections({ order }: { order: ApiOrder }) {
  const t = useT();
  const client = order.client?.user;
  const partner = order.partner;
  const specialist = order.specialist?.user;
  const rating = Number(partner?.rating ?? 0);
  // Until a partner accepts, the partner on the row is only a stand-in.
  const taken = order.isAccepted !== false;
  const cancelled = order.orderStatus === 'CANCELLED';

  return (
    <>
      <DetailSection title="Created by" icon={Note01Icon}>
        <DetailRow label="Who" value={order.createdBy?.name ?? personName(client)} />
        <DetailRow label="How" value={t(CREATED_HOW[order.createdByRole ?? 'CLIENT'])} />
        <DetailRow label="When" value={formatDateTime(order.createdAt)} />
      </DetailSection>

      <DetailSection title="Client" icon={UserIcon}>
        <DetailRow label="Name" value={personName(client)} />
        {client?.username && client.name ? (
          <DetailRow label="Username" value={`@${client.username}`} />
        ) : null}
        <DetailRow label="Phone" value={order.clientPhoneForWorker ?? client?.mobileNumber} />
        {order.clientPhoneForWorker ? (
          <DetailNote text="The client has not verified by OTP, so their number is shown." />
        ) : null}
      </DetailSection>

      <DetailSection title="Partner" icon={UserStar01Icon}>
        {taken ? (
          <>
            <DetailRow label="Name" value={partner?.companyName || personName(partner?.user)} />
            {partner?.user?.username ? (
              <DetailRow label="Username" value={`@${partner.user.username}`} />
            ) : null}
            <DetailRow label="Rating" value={rating > 0 ? `★ ${rating.toFixed(1)}` : t('New')} />
            <DetailRow label="Phone" value={partner?.user?.mobileNumber} />
          </>
        ) : (
          <NoOne
            text={
              cancelled ? 'No partner took this order.' : 'Waiting for a partner to accept.'
            }
          />
        )}
      </DetailSection>

      {taken ? (
        <DetailSection title="Specialist" icon={Wrench01Icon}>
          {specialist ? (
            <>
              <DetailRow label="Name" value={personName(specialist)} />
              <DetailRow label="Phone" value={specialist.mobileNumber} />
            </>
          ) : (
            <NoOne text="The partner is doing the work; no specialist assigned." />
          )}
        </DetailSection>
      ) : null}
    </>
  );
}
