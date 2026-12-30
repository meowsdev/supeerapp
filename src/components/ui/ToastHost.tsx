import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '@/lib/i18n';
import { type ToastItem, useToastStore } from '@/store/useToastStore';
import { colors } from '@/theme/colors';
import { AppText } from './AppText';
import { Button } from './Button';
import { ToastMark } from './ToastMark';

/** Clear of the tab bar and of a chat's message box, as the web keeps it clear of the composer. */
const BOTTOM_GAP = 96;

/** The sentence is translated first, then the data is put into its `{name}` places. */
function fill(text: string, values: Record<string, string> | undefined) {
  if (!values) return text;
  return Object.entries(values).reduce((line, [key, value]) => line.split(`{${key}}`).join(value), text);
}

function Toast({ toast }: { toast: ToastItem }) {
  const t = useT();
  const dismiss = useToastStore((state) => state.dismiss);

  // It goes on its own, unless it was given no time (a popup that waits to be answered).
  useEffect(() => {
    if (toast.duration <= 0) return;
    const timer = setTimeout(() => dismiss(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.duration, toast.id, dismiss]);

  return (
    <View className="w-full flex-row items-start gap-2.5 rounded-xl bg-white py-3 pl-3.5 pr-9 hairline shadow-sm">
      <View className="mt-0.5">
        <ToastMark kind={toast.kind} />
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <AppText variant="bodyStrong" className="text-[14px] leading-5">
          {fill(t(toast.lead), toast.values)}
        </AppText>
        {toast.body ? <AppText variant="label">{fill(t(toast.body), toast.values)}</AppText> : null}
      </View>
      {toast.action ? (
        <Button
          label={t(toast.action.label)}
          variant="warm"
          size="xs"
          fullWidth={false}
          onPress={() => {
            dismiss(toast.id);
            toast.action?.onPress();
          }}
        />
      ) : null}
      {/* Quiet until it is wanted: the mark alone, no circle behind it. */}
      <Pressable
        accessibilityLabel={t('Close')}
        onPress={() => dismiss(toast.id)}
        hitSlop={10}
        className="absolute right-2.5 top-3"
      >
        <HugeiconsIcon icon={Cancel01Icon} size={14} color={colors.faint} />
      </Pressable>
    </View>
  );
}

/**
 * Every popup message in the app, drawn once, at the bottom of the screen in
 * the brand's own shape (`lib/toast.ts`; master-web's `BrandToaster`). Mounted
 * a single time in `app/_layout.tsx`, above every screen and sheet — never a
 * second one, and never a popup built inside a screen.
 */
export function ToastHost() {
  const toasts = useToastStore((state) => state.toasts);
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 z-50 gap-2 px-4"
      style={{ paddingBottom: insets.bottom + BOTTOM_GAP }}
    >
      {toasts.map((item) => (
        <Toast key={item.id} toast={item} />
      ))}
    </View>
  );
}
