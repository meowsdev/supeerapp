import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowLeft02Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, RemotePicture, Skeleton } from '@/components/ui';
import { colors } from '@/theme';
import type { SupportIdentity } from '../support.types';

/**
 * The top of the Support chat: back, and what Support calls itself — the
 * picture, head and sub-head an admin wrote. A field that has not been written
 * is a skeleton, never the company's logo or name (owner, 2026-12-18).
 *
 * Tapping that picture or name opens the company's own page (`/company`), as
 * master-web's Support header does (`onOpenProfile` -> the company profile
 * panel; owner, 2026-12-31). The two identities stay separate: the header
 * still says what Support calls itself, and the page behind it is the company.
 */
export function SupportHeader({ identity }: { identity: SupportIdentity }) {
  return (
    <View className="h-16 flex-row items-center gap-2.5 bg-white px-3">
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/inbox'))}
        hitSlop={12}
        className="size-10 items-center justify-center"
      >
        <HugeiconsIcon icon={ArrowLeft02Icon} size={24} color={colors.ink} strokeWidth={2} />
      </Pressable>

      <Pressable
        onPress={() => router.push('/company')}
        accessibilityRole="button"
        className="min-w-0 flex-1 flex-row items-center gap-2.5"
      >
        {identity.logoUrl ? (
          <RemotePicture source={identity.logoUrl} size={40} />
        ) : (
          <Skeleton className="size-10 rounded-full" />
        )}

        <View className="min-w-0 flex-1">
          {identity.name ? (
            <AppText variant="bodyStrong" numberOfLines={1}>
              {identity.name}
            </AppText>
          ) : (
            <Skeleton className="h-3.5 w-32 rounded" />
          )}
          {identity.tagline ? (
            <AppText variant="caption" className="text-muted" numberOfLines={1}>
              {identity.tagline}
            </AppText>
          ) : (
            <Skeleton className="mt-1 h-2.5 w-40 rounded" />
          )}
        </View>
      </Pressable>
    </View>
  );
}
