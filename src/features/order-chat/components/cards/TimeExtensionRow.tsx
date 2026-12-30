import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { formatDhakaTime, formatDuration } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { EXTENSION_STATUS_LABEL, type OrderTimeExtension } from '../../timing.types';

/**
 * One ask for more time inside the schedule card: how much, what for, why,
 * and — for the client, while it is open — Accept or No. No answer in half
 * an hour is a yes, which the line says so nobody is caught out by it.
 */
export function TimeExtensionRow({
  extension,
  canAnswer,
  isAnswering,
  onAnswer,
}: {
  extension: OrderTimeExtension;
  canAnswer: boolean;
  isAnswering: boolean;
  onAnswer: (accept: boolean) => void;
}) {
  const t = useT();
  const isOpen = extension.status === 'PENDING';

  return (
    <View className={`gap-1.5 rounded-xl p-2.5 ${isOpen ? 'hairline border-primary' : 'hairline border-line'}`}>
      <View className="flex-row items-center justify-between gap-2">
        <AppText variant="label" className="shrink">
          {`${t('Asking for')} ${formatDuration(extension.minutes)} ${t('more')} ${t(
            extension.kind === 'ARRIVAL' ? 'to arrive' : 'to finish the work'
          )}`}
        </AppText>
        <AppText variant="caption" className="shrink-0 text-muted">
          {t(EXTENSION_STATUS_LABEL[extension.status])}
        </AppText>
      </View>

      <AppText variant="caption" className="text-muted">
        {`“${extension.reason}”${extension.requestedByName ? ` — ${extension.requestedByName}` : ''}`}
      </AppText>

      {isOpen ? (
        <AppText variant="caption" className="text-muted">
          {`${t('Accepted automatically if nobody answers by')} ${formatDhakaTime(extension.autoAcceptAt, false)}`}
        </AppText>
      ) : null}

      {canAnswer && isOpen ? (
        <View className="flex-row gap-2 pt-1">
          <Button
            label={t('No')}
            variant="outline"
            size="xs"
            className="flex-1"
            disabled={isAnswering}
            onPress={() => onAnswer(false)}
          />
          <Button
            label={t('Accept')}
            size="xs"
            className="flex-1"
            disabled={isAnswering}
            onPress={() => onAnswer(true)}
          />
        </View>
      ) : null}
    </View>
  );
}
