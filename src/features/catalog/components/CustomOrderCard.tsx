import { HugeiconsIcon } from '@hugeicons/react-native';
import { Calendar03Icon, HeartHandshakeIcon, Note04Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

/**
 * The last card on a service's page: what the packages do not cover. The
 * price is agreed in the chat, so the card says Custom instead of an amount.
 */
export function CustomOrderCard({ mainServiceId }: { mainServiceId: string }) {
  const t = useT();
  // No login here: the form ends with the number and its code for a guest.
  const open = () => router.push({ pathname: '/order/new', params: { serviceId: mainServiceId } });

  return (
    <Pressable onPress={open} className="flex-row gap-2.5 rounded-2xl bg-white p-2.5">
      <View className="size-[92px] items-center justify-center rounded-2xl bg-surface">
        <HugeiconsIcon icon={Note04Icon} size={40} color={colors.muted} strokeWidth={1.6} />
      </View>

      <View className="min-w-0 flex-1 gap-2">
        <View className="flex-row items-start gap-2">
          <AppText variant="heading" numberOfLines={2} className="flex-1">
            {t('Custom Service Order')}
          </AppText>
          <AppText variant="heading" className="text-muted">
            {t('Custom')}
          </AppText>
        </View>

        <AppText variant="caption" numberOfLines={2}>
          {t('Something bigger or not listed here? Tell us and we will price it.')}
        </AppText>

        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 shrink flex-row items-center gap-1.5">
            <HugeiconsIcon
              icon={HeartHandshakeIcon}
              size={16}
              color={colors.muted}
              strokeWidth={1.7}
            />
            <AppText variant="caption">{t('Negotiable')}</AppText>
          </View>

          <Button
            label={t('Tap to Schedule')}
            variant="outlineWarm"
            size="xs"
            icon={Calendar03Icon}
            fullWidth={false}
            onPress={open}
          />
        </View>
      </View>
    </Pressable>
  );
}
