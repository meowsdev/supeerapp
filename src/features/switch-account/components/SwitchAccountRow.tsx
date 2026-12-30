import { UserSwitchIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, SettingRow, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useSwitchAccount } from '../hooks/useSwitchAccount';

/**
 * Switch Account in the profile's list, where the web keeps it beside the
 * person's own details. With one other side the row simply goes there; with
 * three places to be it opens the sheet and nothing moves until a line is
 * picked (owner, 2026-12-29).
 */
export function SwitchAccountRow({ onBecomePartner }: { onBecomePartner: () => void }) {
  const t = useT();
  const { isBusy, options, start, choose, close } = useSwitchAccount(onBecomePartner);

  return (
    <>
      <SettingRow
        icon={UserSwitchIcon}
        title="Switch Account"
        hint="Move to your other side of this number"
        disabled={isBusy}
        onPress={() => void start()}
      />

      <SheetShell open={Boolean(options)} onClose={close}>
        <AppText variant="heading" className="pb-3">
          {t('Switch Account')}
        </AppText>

        <View className="gap-1 pb-2">
          {options?.map((option) => (
            <Pressable
              key={option.target}
              disabled={isBusy}
              onPress={() => void choose(option)}
              className="rounded-xl bg-surface px-3 py-3.5"
            >
              <AppText variant="label">{t(option.label)}</AppText>
            </Pressable>
          ))}
        </View>
      </SheetShell>
    </>
  );
}
