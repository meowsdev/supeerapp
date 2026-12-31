import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { AppText, BrandGradient } from '@/components/ui';
import { useT } from '@/lib/i18n';

/**
 * The header's guest action: the one way into an account from the catalog.
 *
 * 60px tall, 12px corners, 24px of side padding, hugging its words, and the
 * only thing on this screen wearing the warm pink → red gradient. The mockup
 * drew it at 43px and the owner asked twice for a solider button (2026-12-31):
 * the words keep their 20px, the box grows around them. The height is held
 * rather than left to padding, so the button is the same size whatever the
 * words say in either language.
 */
export function JoinNowButton() {
  const t = useT();

  return (
    <Pressable onPress={() => router.push('/(auth)/login')} accessibilityRole="button">
      <BrandGradient warm className="items-center justify-center rounded-xl px-5 py-2.5">
        <AppText variant="action" numberOfLines={1} className="text-center text-white">
          {t('Join Now')}
        </AppText>
      </BrandGradient>
    </Pressable>
  );
}
