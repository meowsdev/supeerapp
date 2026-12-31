import { Pressable } from 'react-native';
import { AppText } from './AppText';

export const CHIP_HEIGHT = 44;

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** Drawn before the label: an emoji, or a small picture. It pulls the left
   *  padding in, so the picture sits where the words would otherwise start. */
  leading?: React.ReactNode;
};

/**
 * Filter chip, one look everywhere (owner's screen, 2026-12-31): the picked
 * one is a solid ink pill with white words, the rest are white with a
 * hairline. The airy tint the picked chip used to wear is gone — half the
 * app's rows were already ink, and two kinds of filter chip is one too many.
 *
 * The weight never changes: the pill says which one is picked, so the words
 * stay the same size and face whether a chip is chosen or not.
 */
export function Chip({ label, selected = false, onPress, leading }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={{ height: CHIP_HEIGHT }}
      className={`flex-row items-center gap-2 rounded-full border ${
        leading ? 'pl-2 pr-5' : 'px-5'
      } ${selected ? 'border-ink bg-ink' : 'border-line bg-white'}`}
    >
      {leading}
      <AppText variant="bodyStrong" className={selected ? 'text-white' : 'text-ink'}>
        {label}
      </AppText>
    </Pressable>
  );
}
