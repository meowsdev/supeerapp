/**
 * A list of cards that reads as one block with rounded ends (owner's frames,
 * 2026-12-31): the rows sit 2px apart inside a 10px gutter, and only the two
 * ends of the stack are round — every corner facing another row is nearly
 * square. The list says where a row sits; the row never works it out itself.
 */

/** Where a row sits in the stack, which is all its corners are. */
export type RowPlace = 'first' | 'middle' | 'last' | 'only';

/** The canvas kept down each side of a stack. */
export const ROW_GUTTER = 10;

/** Close enough to read as one block, far enough that each row is its own card. */
export const ROW_GAP = 2;

const CORNERS: Record<RowPlace, string> = {
  first: 'rounded-t-[16px] rounded-b-[4px]',
  middle: 'rounded-[4px]',
  last: 'rounded-t-[4px] rounded-b-[16px]',
  only: 'rounded-[16px]',
};

/** The corner classes one row wears. */
export function stackedCorners(place: RowPlace): string {
  return CORNERS[place];
}

/**
 * Which corners the row at `index` rounds. `pinnedAbove` is for a stack whose
 * first card is not in the list — the Support chat above the services — so
 * the list's own first row stops being the top of the block.
 */
export function placeInStack(index: number, count: number, pinnedAbove = false): RowPlace {
  const isFirst = index === 0 && !pinnedAbove;
  const isLast = index === count - 1;
  if (isFirst && isLast) return 'only';
  if (isFirst) return 'first';
  return isLast ? 'last' : 'middle';
}
