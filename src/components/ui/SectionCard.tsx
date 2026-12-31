import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { View } from 'react-native';
import { AppText } from './AppText';
import { SoftTint } from './SoftTint';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';

type Props = {
  title: string;
  icon: IconSvgElement;
  children: React.ReactNode;
  /** 'warm' is the pink mark the sign-up forms wear; everything else is the brand tint. */
  tone?: 'brand' | 'warm';
  /** Sits at the end of the heading row: the one button that section owns. */
  action?: React.ReactNode;
  className?: string;
};

/**
 * One white panel of a detail page: an airy brand-tinted icon square, the heading, and
 * whatever the section shows. Every section on a detail page is one of these,
 * so the page reads as a stack of parts and never as one long wall.
 */
export function SectionCard({ title, icon, children, tone = 'brand', action, className = '' }: Props) {
  const t = useT();

  return (
    <View className={`gap-3 rounded-2xl bg-white p-4 ${className}`}>
      <View className="flex-row items-center gap-2.5">
        <View
          className={`size-9 items-center justify-center overflow-hidden rounded-xl ${
            tone === 'warm' ? 'bg-brand-pink/10' : 'bg-white'
          }`}
        >
          {tone === 'brand' ? <SoftTint className="rounded-xl" /> : null}
          <HugeiconsIcon
            icon={icon}
            size={18}
            color={tone === 'warm' ? colors.brandRed : colors.ink}
            strokeWidth={2}
          />
        </View>
        <AppText variant="heading" className="flex-1">
          {t(title)}
        </AppText>
        {action}
      </View>
      {children}
    </View>
  );
}
