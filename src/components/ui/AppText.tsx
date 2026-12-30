import { Text, type TextProps } from 'react-native';

const VARIANTS = {
  title: 'type-title',
  heading: 'type-heading',
  body: 'type-body',
  bodyStrong: 'type-body-strong',
  label: 'type-label',
  caption: 'type-caption',
  price: 'type-price',
} as const;

export type TypographyVariant = keyof typeof VARIANTS;

type Props = TextProps & {
  variant?: TypographyVariant;
  className?: string;
};

/**
 * The only way text is drawn. A screen picks a variant, never a font size, so
 * headings never end up looking like body text. The scale lives in global.css.
 */
export function AppText({ variant = 'body', className = '', ...rest }: Props) {
  return <Text {...rest} className={`${VARIANTS[variant]} ${className}`} />;
}
