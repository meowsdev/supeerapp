import { Gradient } from './Gradient';
import { gradients } from '@/theme';

type Props = {
  /** The pink → red tint. Only inside Tap to Schedule and the calendar it opens. */
  warm?: boolean;
  /** Match the rounding of the thing it fills, e.g. 'rounded-full'. */
  className?: string;
};

/**
 * The airy brand tint — master-web's `chip-soft` / `chip-soft-warm`: what a
 * picked chip, pill, day or row wears. It fills its parent, so the parent is
 * white (or `bg-white`) and the content sits above it.
 *
 * It is deliberately faint: the full gradient marks an action, this marks a
 * choice. Never use it on a button.
 */
export function SoftTint({ warm = false, className = '' }: Props) {
  return (
    <Gradient
      colors={warm ? [...gradients.softWarm] : [...gradients.soft]}
      start={gradients.softStart}
      end={gradients.softEnd}
      pointerEvents="none"
      className={`absolute inset-0 ${className}`}
    />
  );
}
