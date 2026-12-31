import { Header, Refreshable, Screen } from '@/components/layout';
import { useCompanyProfile, useCompanyReviews } from '../hooks/useCompanyProfile';
import { CompanyInfoContent } from './CompanyInfoContent';

/**
 * Who the company is, as its own screen. The same content as the drawer the
 * header's heart opens (`CompanyInfoContent`), so neither can fall behind
 * the other; only the frame around it is different.
 */
export function CompanyInfoScreen() {
  const company = useCompanyProfile();
  const reviews = useCompanyReviews();

  return (
    <Screen padded={false}>
      <Header title="Company info" showBack />

      <Refreshable
        onRefresh={async () => {
          await Promise.all([company.refetch(), reviews.refetch()]);
        }}
        contentContainerClassName="px-4 pb-10 pt-2"
      >
        <CompanyInfoContent />
      </Refreshable>
    </Screen>
  );
}
