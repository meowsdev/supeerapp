import { HugeiconsIcon } from '@hugeicons/react-native';
import { CursorMagicSelection01Icon, UserCircleIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, BrandGradient, SegmentedTabs, type SegmentItem } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { ServiceKind } from '../catalog.types';

/** What the first tab is listing: the catalog, or the people who work through it. */
export type CatalogMode = 'SERVICES' | 'PARTNERS';

/**
 * The two kinds of service (docs/digital-service.md), one level above the category chips.
 * Home & Field: a partner comes to the address. Digital: delivered online.
 */
const KINDS: readonly SegmentItem<ServiceKind>[] = [
  { id: 'HOME', label: 'Home & Field' },
  { id: 'DIGITAL', label: 'Digital Service' },
];

/**
 * The one band that steers the first tab (owner, 2027-01-01): on the left the toggle between the
 * services and the partners, and beside it the kind of work, which narrows whichever of the two is
 * open. Services is where it starts; tapping the toggle turns it into Partners and the same filters
 * then find people instead of work.
 *
 * The toggle is the one thing here that wears a colour: as Services it is quiet, part of the white
 * track, and as Partners it is the warm pink → red, so the screen says at a glance that it is not
 * showing the catalog any more.
 */
export function CatalogModeTabs({
  mode,
  onMode,
  kind,
  onKind,
}: {
  mode: CatalogMode;
  onMode: (mode: CatalogMode) => void;
  kind: ServiceKind;
  onKind: (kind: ServiceKind) => void;
}) {
  return (
    <SegmentedTabs
      items={KINDS}
      active={kind}
      onSelect={onKind}
      leading={
        <ModeToggle
          mode={mode}
          onPress={() => onMode(mode === 'SERVICES' ? 'PARTNERS' : 'SERVICES')}
        />
      }
    />
  );
}

/** One button holding both words: it shows what is open, and tapping it opens the other. */
function ModeToggle({ mode, onPress }: { mode: CatalogMode; onPress: () => void }) {
  const t = useT();
  const partners = mode === 'PARTNERS';

  const face = (
    <View className="h-full flex-row items-center justify-center gap-1.5 px-4">
      <HugeiconsIcon
        icon={partners ? UserCircleIcon : CursorMagicSelection01Icon}
        size={18}
        color={partners ? colors.white : colors.ink}
        strokeWidth={2}
      />
      <AppText variant="bodyStrong" numberOfLines={1} className={partners ? 'text-white' : 'text-ink'}>
        {t(partners ? 'Partners' : 'Services')}
      </AppText>
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: partners }}
      className="h-full shrink-0 overflow-hidden rounded-full"
    >
      {partners ? <BrandGradient warm className="h-full">{face}</BrandGradient> : face}
    </Pressable>
  );
}
