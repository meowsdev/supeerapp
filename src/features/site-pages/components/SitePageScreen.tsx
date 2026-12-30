import { View } from 'react-native';
import { Header, Refreshable, Screen } from '@/components/layout';
import { AppText, EmptyState, Skeleton } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { useT } from '@/lib/i18n';
import { useSitePage } from '../hooks/useSitePage';
import { SITE_PAGE_LABEL, type SitePageKey } from '../site-pages';

/** The Contact Us page's own block: the four lines the office wrote. */
function Contact({ address, phone, email, hours }: Record<string, string>) {
  const t = useT();
  const lines: [string, string][] = [
    ['Address', address],
    ['Phone', phone],
    ['Email', email],
    ['Hours', hours],
  ];

  return (
    <View className="gap-2 rounded-2xl bg-white p-4">
      {lines
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <View key={label} className="gap-0.5">
            <AppText variant="caption" className="text-muted">
              {t(label)}
            </AppText>
            <AppText variant="body">{value}</AppText>
          </View>
        ))}
    </View>
  );
}

/**
 * One of the site's written pages — terms, privacy, refund and the rest —
 * exactly as the office wrote it in Settings. Nothing is written in the app:
 * a page that was never written says so and shows nothing of its own.
 */
export function SitePageScreen({ pageKey }: { pageKey: SitePageKey }) {
  const t = useT();
  const { data: page, isLoading, refetch } = useSitePage(pageKey);

  return (
    <Screen padded={false} background="bg-field">
      <Header title={page?.title || SITE_PAGE_LABEL[pageKey]} showBack />

      <Refreshable
        onRefresh={async () => {
          await refetch();
        }}
        contentContainerClassName="gap-3 px-4 pb-10 pt-2"
      >
        {isLoading ? (
          <>
            <Skeleton className="h-5 w-48 rounded-lg" />
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </>
        ) : !page ? (
          <EmptyState title="This page has not been written yet" />
        ) : (
          <>
            {page.intro ? (
              <AppText variant="body" className="text-muted">
                {page.intro}
              </AppText>
            ) : null}

            {page.sections.map((section, index) => (
              <View key={`${index}-${section.heading}`} className="gap-1.5 rounded-2xl bg-white p-4">
                {section.heading ? <AppText variant="heading">{section.heading}</AppText> : null}
                {section.body ? <AppText variant="body">{section.body}</AppText> : null}
              </View>
            ))}

            {page.contact ? <Contact {...page.contact} /> : null}

            {page.updatedAt ? (
              <AppText variant="caption" className="text-muted">
                {`${t('Last changed')}: ${formatDate(page.updatedAt)}`}
              </AppText>
            ) : null}
          </>
        )}
      </Refreshable>
    </Screen>
  );
}
