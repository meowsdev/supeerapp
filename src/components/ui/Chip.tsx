import { Pressable } from 'react-native';
import { AppText } from './AppText';
import { SoftTint } from './SoftTint';

export const CHIP_HEIGHT = 44;

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** Drawn before the label: an emoji, or a small picture. */
  leading?: React.ReactNode;
  /**
   * The picked chip as a solid ink pill with white text, instead of the airy
   * tint. The order list wears these (owner's screen, 2026-12-30).
   */
  solid?: boolean;
};

/**
 * Filter chip. The picked one wears the airy brand tint over white
 * (master-web's `chip-soft`), with the text staying ink — never a solid fill.
 */
export function Chip({ label, selected = false, onPress, leading, solid = false }: Props) {
  const filled = selected && solid;

  return (
    <Pressable
      onPress={onPress}
      style={{ height: CHIP_HEIGHT }}
      className={`flex-row items-center gap-2 overflow-hidden rounded-full border px-5 ${
        filled ? 'border-ink bg-ink' : 'border-chip bg-white'
      }`}
    >
      {selected && !solid ? <SoftTint className="rounded-full" /> : null}
      {leading}
      <AppText
        variant={selected ? 'bodyStrong' : 'body'}
        className={filled ? 'text-white' : 'text-ink'}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
