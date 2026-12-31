import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { AppText, Gradient } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { gradients } from '@/theme';

/**
 * The header's guest action: the one way into an account from the catalog.
 *
 * 60px tall, 12px corners, 24px of side padding, hugging its words, and the
 * only thing on this screen wearing a warm pink → red gradient. The mockup
 * drew it at 43px and the owner asked twice for a solider button (2026-12-31):
 * the words keep their 20px, the box grows around them. The height is held
 * rather than left to padding, so the button is the same size whatever the
 * words say in either language.
 *
 * It wears its **own** sweep, not `BrandGradient warm` (owner's Figma,
 * 2026-12-31): #FF63A0 → #EA4335 at 45°, pink on top. The brand's warm pair ends on
 * #FC413D and runs the other way, and it belongs to Tap to Schedule and the +,
 * which this must not disturb — so the stops live in `gradients.joinNow` and
 * are used here and nowhere else.
 */
export function JoinNowButton() {
  const t = useT();

  return (
    <Pressable onPress={() => router.push('/(auth)/login')} accessibilityRole="button">
      <Gradient
        colors={[...gradients.joinNow]}
        start={gradients.joinNowStart}
        end={gradients.joinNowEnd}
        className="items-center justify-center rounded-xl px-5 py-2.5"
      >
        <AppText variant="action" numberOfLines={1} className="text-center text-white">
          {t('Join Now')}
        </AppText>
      </Gradient>
    </Pressable>
  );
}
