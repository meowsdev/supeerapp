import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import type {
  ExpenseClaim,
  ExpenseClaimStatus,
  ExpenseClaimStep,
  ExpenseItem,
} from '../../expense-claim.types';

/** Where the claim is now, in the payer's own words. The colour says it once. */
const STATUS_LABEL: Record<ExpenseClaimStatus, { text: string; tone: string }> = {
  PARTNER_REVIEW: { text: 'Waiting for the partner to check it', tone: 'text-warning' },
  RETURNED_TO_SPECIALIST: { text: 'Sent back to the specialist', tone: 'text-warning' },
  PENDING: { text: 'Waiting for an admin to check it', tone: 'text-warning' },
  APPROVED: { text: 'Approved', tone: 'text-primary' },
  REJECTED: { text: 'Sent back', tone: 'text-danger' },
};

const STEP_TEXT: Record<ExpenseClaimStep['action'], string> = {
  SUBMITTED: 'sent it',
  RESUBMITTED: 'fixed it and sent it again',
  PARTNER_ACCEPTED: 'accepted it and sent it to an admin',
  PARTNER_RETURNED: 'sent it back to the specialist',
  ADMIN_RETURNED: 'sent it back to the partner',
  ADMIN_APPROVED: 'approved it',
};

const ROLE_TEXT: Record<ExpenseClaimStep['byRole'], string> = {
  SPECIALIST: 'Specialist',
  PARTNER: 'Partner',
  ADMIN: 'Admin',
};

function ItemList({ items }: { items: ExpenseItem[] }) {
  return (
    <View className="gap-1">
      {items.map((item, index) => (
        <View key={`${item.label}-${index}`} className="flex-row justify-between gap-3">
          <AppText variant="body" className="shrink">
            {item.label}
          </AppText>
          <AppText variant="body">{formatAmount(Number(item.amount))}</AppText>
        </View>
      ))}
    </View>
  );
}

function MoneyLine({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  const t = useT();
  return (
    <View className="flex-row justify-between gap-3">
      <AppText variant={strong ? 'bodyStrong' : 'body'} className={strong ? '' : 'text-muted'}>
        {t(label)}
      </AppText>
      <AppText variant={strong ? 'bodyStrong' : 'body'}>{formatAmount(value)}</AppText>
    </View>
  );
}

/** Who did what, with the total at each step, so a changed amount is never a surprise. */
function ClaimHistory({ steps }: { steps: ExpenseClaimStep[] }) {
  const t = useT();
  if (steps.length < 2) return null;

  return (
    <View className="gap-1 border-l border-line pl-2.5">
      {steps.map((step, index) => (
        <View key={`${step.at}-${index}`}>
          <AppText variant="caption" className="text-muted">
            {step.action === 'ADMIN_APPROVED' && step.byId === ''
              ? `${t('Approved on its own after an hour')} · ${formatAmount(step.total)}`
              : `${t(ROLE_TEXT[step.byRole])} ${t(STEP_TEXT[step.action])} · ${formatAmount(step.total)}`}
          </AppText>
          {step.note ? (
            <AppText variant="caption" className="text-muted">
              {`“${step.note}”`}
            </AppText>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/**
 * One claim as the worker sees it: where it stands, the costs themselves, and
 * — once an admin has approved it — what was actually allowed and what that
 * did to the commission. master-web's `ClaimSummary`, without the admin's
 * own controls.
 */
export function ClaimSummary({ claim }: { claim: ExpenseClaim }) {
  const t = useT();
  const status = STATUS_LABEL[claim.status];
  const isApproved = claim.status === 'APPROVED';
  const shown = isApproved && claim.approvedItems ? claim.approvedItems : claim.items;

  return (
    <View className="gap-2">
      <AppText variant="label" className={status.tone}>
        {t(status.text)}
      </AppText>

      <ItemList items={shown} />

      <View className="gap-1 border-t border-line pt-2">
        <MoneyLine
          label={isApproved ? 'Costs claimed' : 'Costs now'}
          value={Number(claim.claimedTotal)}
        />
        {isApproved ? (
          <>
            <MoneyLine label="Approved costs" value={Number(claim.approvedTotal ?? 0)} strong />
            <AppText variant="caption" className="text-muted">
              {`${t('Commission')}: ${formatAmount(Number(claim.commissionBefore ?? 0))} → ${formatAmount(
                Number(claim.commissionAfter ?? 0)
              )}`}
            </AppText>
          </>
        ) : null}
      </View>

      <ClaimHistory steps={claim.history ?? []} />

      {/* Older claims carry no history: their note is all there is to show. */}
      {(claim.history ?? []).length < 2 && claim.reviewNote ? (
        <AppText variant="caption" className="text-muted">
          {`${t('Admin’s note')}: ${claim.reviewNote}`}
        </AppText>
      ) : null}
    </View>
  );
}
