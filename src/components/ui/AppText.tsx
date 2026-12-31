import { Text, type TextProps } from 'react-native';
import { useLanguageStore } from '@/store/useLanguageStore';

const VARIANTS = {
  title: 'type-title',
  heading: 'type-heading',
  body: 'type-body',
  bodyStrong: 'type-body-strong',
  action: 'type-action',
  tab: 'type-tab',
  label: 'type-label',
  caption: 'type-caption',
  price: 'type-price',
} as const;

export type TypographyVariant = keyof typeof VARIANTS;

/**
 * The steps written in Roboto, which carries no Bangla. In Bangla these wear
 * Noto Sans Bengali instead; every other step is Google Sans, which has both
 * scripts and so needs no swap.
 */
const READING_VARIANTS = new Set<TypographyVariant>(['body', 'caption']);

type Props = TextProps & {
  variant?: TypographyVariant;
  className?: string;
};

/**
 * The only way text is drawn. A screen picks a variant, never a font size, so
 * headings never end up looking like body text. The scale lives in global.css.
 */
export function AppText({ variant = 'body', className = '', ...rest }: Props) {
  const language = useLanguageStore((state) => state.language);
  const bangla = language === 'bn' && READING_VARIANTS.has(variant) ? 'font-long-bn' : '';

  return <Text {...rest} className={`${VARIANTS[variant]} ${bangla} ${className}`} />;
}
