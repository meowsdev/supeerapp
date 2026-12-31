/**
 * A JS mirror of the tokens in `global.css`, for the few APIs that cannot take
 * a className: gradient stops, ActivityIndicator, placeholderTextColor, the
 * tab bar's tint. Everything else is styled with Tailwind classes.
 *
 * `global.css` is the source of truth: change a colour there first, then here.
 */
export const colors = {
  primary: '#38C792',
  brandPink: '#FF63A0',
  brandRed: '#FC413D',
  /** Join Now's own red, from the owner's Figma (2026-12-31). Nothing else uses it. */
  joinNowRed: '#EA4335',
  brandYellow: '#FFD60C',
  brandGreen: '#38C792',
  brandBlue: '#3388FE',
  secondary: '#ADE3CF',
  ink: '#202939',
  muted: '#697586',
  faint: '#B4BAC2',
  line: '#E5E5E5',
  chip: '#CECECE',
  danger: '#D64545',
  dangerSoft: '#FDECEC',
  warning: '#B7791F',
  warningSoft: '#FFF4E5',
  star: '#F5A524',
  /** Payment brand marks only (master-web's exception), never as decoration. */
  bkash: '#E2136E',
  nagad: '#F6921E',
  /** The app's background: every screen's canvas. */
  canvas: '#EEF0F9',
  surface: '#F7F5F3',
  field: '#EEF0F9',
  panel: '#FFFFFF',
  white: '#FFFFFF',
} as const;

/** Every gradient runs corner to corner: yellow top-left, blue bottom-right. */
export const gradients = {
  /** The primary action: every filled brand button. */
  primary: [colors.brandYellow, colors.brandGreen, colors.brandBlue] as const,
  /** The highlighted action (schedule, payment accents). */
  warm: [colors.brandPink, colors.brandRed] as const,
  /**
   * Join Now alone (owner's Figma, 2026-12-31): #FF63A0 → #EA4335 at 45°, the
   * pink at the top and the red at the bottom. It keeps its own red rather
   * than the brand's #FC413D, and its own stops rather than `warm`, so Tap to
   * Schedule and the + are left exactly as they were.
   *
   * The end is `x: 0.45`, not the far corner: these two numbers are fractions
   * of the button, so a corner-to-corner line across a button twice as wide as
   * it is tall comes out at 27°, which sweeps left to right instead. 0.45
   * holds the sweep near 45° in real pixels for both the English button and
   * the wider Bangla one — that is why it is not a round number.
   */
  joinNow: [colors.brandPink, colors.joinNowRed] as const,
  joinNowStart: { x: 0, y: 0 },
  joinNowEnd: { x: 0.45, y: 1 },
  /**
   * The airy tint a picked chip, pill or row wears over white — master-web's
   * `chip-soft` (`--gradient-soft`). It is not an action, so it stays faint.
   */
  soft: [
    'rgba(255, 214, 12, 0.28)',
    'rgba(56, 199, 146, 0.24)',
    'rgba(51, 136, 254, 0.28)',
  ] as const,
  /**
   * The canvas coming up out of nothing: the soft scrim under the floating tab
   * bar (owner, 2026-12-31), so a list does not read sharply right up to the
   * bar's edge. `canvas` is #EEF0F9; the two faded stops are the same colour,
   * which is why they are written out here rather than mixed in a component.
   */
  canvasFade: [
    'rgba(238, 240, 249, 0)',
    'rgba(238, 240, 249, 0.86)',
    colors.canvas,
  ] as const,
  /** The same tint, warm: `chip-soft-warm`, only inside Tap to Schedule. */
  softWarm: ['rgba(255, 99, 160, 0.20)', 'rgba(252, 65, 61, 0.16)'] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
  /** The soft tints run along the row (the web's 100deg), not corner to corner. */
  softStart: { x: 0, y: 1 },
  softEnd: { x: 1, y: 0 },
} as const;
