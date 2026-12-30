import { HugeiconsIcon } from '@hugeicons/react-native';
import { Alert02Icon, CheckmarkCircle02Icon, Clock01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { formatAmount } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { OnlinePaymentStatus } from '../payment.types';

/**
 * How the last online attempt ended, as the backend saw it — the only answer
 * that counts (docs/online-payment.md). A page closed half-way leaves the
 * attempt INITIATED, which is not a failure: the office can see it and call.
 */
export function OnlineOutcomeNote({ outcome }: { outcome: OnlinePaymentStatus }) {
  const t = useT();

  if (outcome.status === 'PAID') {
    return (
      <Note tone="ok" icon={CheckmarkCircle02Icon} colour={colors.primary}>
        {`${formatAmount(outcome.amount)} ${t('was paid. It comes off the bill now.')}`}
      </Note>
    );
  }

  if (outcome.status === 'INITIATED') {
    return (
      <Note tone="warn" icon={Clock01Icon} colour={colors.warning}>
        {t('The payment was not finished. Nothing has been taken; you can try again.')}
      </Note>
    );
  }

  return (
    <Note tone="bad" icon={Alert02Icon} colour={colors.danger}>
      {outcome.failReason?.trim() || t('The payment did not go through. Nothing has been taken.')}
    </Note>
  );
}

const TONES = {
  ok: { box: 'bg-surface', text: 'text-ink' },
  warn: { box: 'bg-warning-soft', text: 'text-warning' },
  bad: { box: 'bg-danger-soft', text: 'text-danger' },
} as const;

function Note({
  tone,
  icon,
  colour,
  children,
}: {
  tone: keyof typeof TONES;
  icon: React.ComponentProps<typeof HugeiconsIcon>['icon'];
  colour: string;
  children: string;
}) {
  return (
    <View className={`flex-row items-start gap-2 rounded-xl p-3 ${TONES[tone].box}`}>
      <HugeiconsIcon icon={icon} size={16} color={colour} strokeWidth={1.8} />
      <AppText variant="caption" className={`flex-1 ${TONES[tone].text}`}>
        {children}
      </AppText>
    </View>
  );
}
