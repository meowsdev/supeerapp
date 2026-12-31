import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import {
  CheckmarkBadge01Icon,
  Clock01Icon,
  CustomerSupportIcon,
  GloveIcon,
  HandSanitizerIcon,
  Home01Icon,
  MedicalMaskIcon,
  QuoteDownIcon,
  Shield01Icon,
  StarIcon,
  ThumbsUpIcon,
  Wallet01Icon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { Avatar, AppText, RemotePicture } from '@/components/ui';
import { colors } from '@/theme';
import type { CompanyShowcase } from '../../company.service';
import { SectionHeading } from './SectionHeading';
import { VideoCard } from './VideoCard';

/*
 * The showcase sections of the company drawer, each shown only once an admin
 * has filled it — master-web's `CompanyShowcaseView` on a phone, in the same
 * order a visitor decides to trust a service: our numbers → why us → how it
 * works → what clients say.
 */

/** The icons an admin may pick for a "why us" point; the key itself is never shown. */
const POINT_ICON: Record<string, IconSvgElement> = {
  mask: MedicalMaskIcon,
  support: CustomerSupportIcon,
  sanitizer: HandSanitizerIcon,
  glove: GloveIcon,
  shield: Shield01Icon,
  verified: CheckmarkBadge01Icon,
  clock: Clock01Icon,
  wallet: Wallet01Icon,
  star: StarIcon,
  home: Home01Icon,
  tools: Wrench01Icon,
  thumbsUp: ThumbsUpIcon,
};

/** The big numbers, two to a row in one panel cut by hairlines. */
export function ShowcaseStats({ stats }: { stats: CompanyShowcase['stats'] }) {
  if (stats.length === 0) return null;
  return (
    <View className="flex-row flex-wrap overflow-hidden rounded-2xl border border-line bg-white">
      {stats.map((stat, index) => (
        <View
          key={`${stat.label}-${index}`}
          className={`w-1/2 items-center gap-1 border-line px-3 py-4 ${
            index % 2 === 0 ? 'border-r' : ''
          } ${index > 1 ? 'border-t' : ''}`}
        >
          <AppText variant="heading">{stat.value}</AppText>
          <AppText variant="caption" className="text-center">
            {stat.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

/** Why choose us: the points, then the picture. */
export function ShowcaseWhyUs({ whyUs }: { whyUs: CompanyShowcase['whyUs'] }) {
  if (whyUs.items.length === 0 && !whyUs.imageUrl) return null;
  return (
    <View className="gap-3">
      <SectionHeading eyebrow="Why us" title={whyUs.title || undefined} />
      {whyUs.items.length > 0 ? (
        <View className="gap-3 rounded-2xl border border-line bg-white p-4">
          {whyUs.items.map((item, index) => (
            <View key={`${item.label}-${index}`} className="flex-row items-start gap-2.5">
              <HugeiconsIcon
                icon={POINT_ICON[item.icon] ?? CheckmarkBadge01Icon}
                size={18}
                color={colors.muted}
                strokeWidth={1.8}
              />
              <AppText variant="body" className="flex-1">
                {item.label}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
      {whyUs.imageUrl ? <RemotePicture source={whyUs.imageUrl} size={320} height={180} rounded={16} /> : null}
    </View>
  );
}

/** How it works: the numbered steps, then the walkthrough video. */
export function ShowcaseHowItWorks({ howItWorks }: { howItWorks: CompanyShowcase['howItWorks'] }) {
  if (howItWorks.steps.length === 0 && !howItWorks.videoUrl) return null;
  return (
    <View className="gap-3">
      <SectionHeading eyebrow="How it works" title={howItWorks.title || undefined} />
      {howItWorks.steps.map((step, index) => (
        <View key={`${step.title}-${index}`} className="flex-row gap-3">
          <View className="size-7 items-center justify-center rounded-full border border-line bg-white">
            <AppText variant="label" className="text-muted">
              {String(index + 1)}
            </AppText>
          </View>
          <View className="flex-1 gap-0.5">
            <AppText variant="bodyStrong">{step.title}</AppText>
            {step.text ? <AppText variant="caption">{step.text}</AppText> : null}
          </View>
        </View>
      ))}
      {howItWorks.videoUrl ? (
        <VideoCard
          id="how-it-works"
          url={howItWorks.videoUrl}
          label={howItWorks.title || 'How it works'}
        />
      ) : null}
    </View>
  );
}

/** What clients say: every story, one card each, their video playing under it. */
export function ShowcaseStories({ stories }: { stories: CompanyShowcase['stories'] }) {
  if (stories.items.length === 0) return null;
  return (
    <View className="gap-3">
      <SectionHeading eyebrow="What clients say" title={stories.title || undefined} />
      {stories.items.map((story, index) => (
        <View
          key={`${story.name}-${index}`}
          className="gap-2.5 rounded-2xl border border-line bg-white p-4"
        >
          <HugeiconsIcon icon={QuoteDownIcon} size={16} color={colors.faint} strokeWidth={1.8} />
          <AppText variant="body">{story.quote}</AppText>
          <View className="flex-row items-center gap-2.5">
            <Avatar name={story.name} photoUrl={story.photoUrl} seed={story.name} size={36} />
            <View className="min-w-0 flex-1">
              <AppText variant="bodyStrong" numberOfLines={1}>
                {story.name}
              </AppText>
              {story.role ? (
                <AppText variant="caption" numberOfLines={1}>
                  {story.role}
                </AppText>
              ) : null}
            </View>
          </View>
          {story.videoUrl ? (
            <VideoCard id={`story-${index}`} url={story.videoUrl} label={story.name} />
          ) : null}
        </View>
      ))}
    </View>
  );
}
