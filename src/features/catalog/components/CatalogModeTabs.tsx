import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  CursorMagicSelection01Icon,
  UserCircleIcon,
} from '@hugeicons/core-free-icons';
import { Pressable } from 'react-native';
import { AppText, SegmentedTabs, type SegmentItem } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import type { ServiceKind } from '../catalog.types';

/** What the first tab is listing: the catalog, or the people who work through it. */
export type CatalogMode = 'SERVICES' | 'PARTNERS';

/**
 * The two kinds of work (docs/digital-service.md), one level above the category chips.
 * Home & Field: a partner comes to the address. Digital: delivered online.
 *
 * **The second one is named after what is in the list** (owner, 2027-01-01): the same tab narrows the
 * catalog one moment and the partner directory the next, and "Digital Service" over a list of people
 * named the wrong thing. "Home & Field" names the kind alone, so it stays true on either list.
 */
const SERVICE_KINDS: readonly SegmentItem<ServiceKind>[] = [
  { id: 'HOME', label: 'Home & Field' },
  { id: 'DIGITAL', label: 'Digital Service' },
];

const PARTNER_KINDS: readonly SegmentItem<ServiceKind>[] = [
  { id: 'HOME', label: 'Home & Field' },
  { id: 'DIGITAL', label: 'Digital Partner' },
];

/**
 * The band that steers the first tab (owner, 2027-01-01): on the left the toggle between the services
 * and the partners, and beside it the kind of work, which narrows whichever of the two is open.
 * Services is where it starts; tapping the toggle turns it into Partners and the same filters then
 * find people instead of work.
 *
 * **Two separate parts** (owner's drawing, 2027-01-01): the toggle is its own pill, outside the track
 * the two kinds share. They are not one question -- one swaps what the list is, the other narrows it --
 * and one strip of three made them read as equals.
 *
 * The same control, part for part, as the website's `components/super-app/CatalogModeTabs.tsx`: the
 * owner's rule is one design pattern in both places, so a change here is made there in the same breath.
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
      items={mode === 'PARTNERS' ? PARTNER_KINDS : SERVICE_KINDS}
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

/**
 * One button holding both words: it shows what is open, and tapping it opens the other.
 *
 * **White in both states** (owner's drawing, 2027-01-01). It used to turn warm pink → red once the
 * partners were up, which made it the loudest thing on the screen over the list it had just opened.
 * The chevron is what says it can be pressed -- down while the catalog is up, up once the partners
 * are -- and the word says which of the two that is.
 */
function ModeToggle({ mode, onPress }: { mode: CatalogMode; onPress: () => void }) {
  const t = useT();
  const partners = mode === 'PARTNERS';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: partners }}
      className="h-[52px] shrink-0 flex-row items-center gap-1.5 rounded-full border border-chip bg-white px-4"
    >
      <HugeiconsIcon
        icon={partners ? UserCircleIcon : CursorMagicSelection01Icon}
        size={18}
        color={colors.ink}
        strokeWidth={2}
      />
      <AppText variant="bodyStrong" numberOfLines={1} className="text-ink">
        {t(partners ? 'Partners' : 'Services')}
      </AppText>
      <HugeiconsIcon
        icon={partners ? ArrowUp01Icon : ArrowDown01Icon}
        size={18}
        color={colors.ink}
        strokeWidth={2}
      />
    </Pressable>
  );
}
