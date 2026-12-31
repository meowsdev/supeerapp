import { View } from 'react-native';
import { AppText, RemotePicture, Skeleton } from '@/components/ui';
import { SitePagesSection } from '@/features/site-pages/components/SitePagesSection';
import { useSitePage } from '@/features/site-pages/hooks/useSitePage';
import { showcaseOf } from '../company.service';
import { useCompanyProfile, useCompanyReviews } from '../hooks/useCompanyProfile';
import { SectionHeading } from './sections/SectionHeading';
import {
  CompanyContactActions,
  CompanyContactCard,
  CompanyReviews,
  CompanySocialLinks,
  ShowcaseHotline,
} from './sections/CompanyContactSections';
import {
  ShowcaseHowItWorks,
  ShowcaseStats,
  ShowcaseStories,
  ShowcaseWhyUs,
} from './sections/ShowcaseSections';

/**
 * Who the company is, exactly as master-web's Company Info drawer tells it,
 * top to bottom in the order a visitor decides to trust a service: the mark
 * and the name → how to reach us → the written pages → our numbers → why us →
 * how it works → client stories → store reviews → about us → the contact
 * details → the hotline.
 *
 * Everything is an admin's own words from Settings. A section nobody filled
 * in is left out, and a picture that was never uploaded is a skeleton —
 * never a stand-in picture or wording of ours.
 *
 * It is the whole of both ways in: the `/company` screen and the drawer the
 * heart on the header opens draw this one component.
 */
export function CompanyInfoContent() {
  const { data: company, isLoading } = useCompanyProfile();
  const { data: reviews = [] } = useCompanyReviews();
  const { data: about } = useSitePage('ABOUT');
  const showcase = showcaseOf(company?.showcase);
  const aboutText = about?.intro.trim() || company?.bio?.trim() || '';

  return (
    <View className="gap-6">
      <View className="items-center gap-2">
        {isLoading ? (
          <Skeleton className="size-20 rounded-2xl" />
        ) : (
          <RemotePicture source={company?.logoUrl} size={80} height={80} rounded={16} />
        )}

        {isLoading ? (
          <Skeleton className="h-6 w-40 rounded-lg" />
        ) : company?.name ? (
          <AppText variant="heading">{company.name}</AppText>
        ) : null}

        {company?.tagline ? (
          <AppText variant="caption" className="text-center">
            {company.tagline}
          </AppText>
        ) : null}

        <CompanySocialLinks social={showcase.social} />
      </View>

      <CompanyContactActions
        phone={showcase.hotline.phone}
        whatsapp={showcase.social.whatsapp ?? null}
      />

      {/* The written pages, the same rows the profile lists them in. */}
      <SitePagesSection />

      <ShowcaseStats stats={showcase.stats} />
      <ShowcaseWhyUs whyUs={showcase.whyUs} />
      <ShowcaseHowItWorks howItWorks={showcase.howItWorks} />
      <ShowcaseStories stories={showcase.stories} />
      <CompanyReviews reviews={reviews} />

      {aboutText ? (
        <View className="gap-2">
          <SectionHeading eyebrow="About us" />
          <AppText variant="body">{aboutText}</AppText>
        </View>
      ) : null}

      <CompanyContactCard />
      <ShowcaseHotline hotline={showcase.hotline} whatsapp={showcase.social.whatsapp ?? null} />

      {company?.name ? (
        <AppText variant="caption" className="text-center">
          {`© ${new Date().getFullYear()} ${company.name}`}
        </AppText>
      ) : null}
    </View>
  );
}
