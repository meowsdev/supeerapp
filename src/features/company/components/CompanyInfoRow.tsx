import { Building03Icon } from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { SettingRow } from '@/components/ui';

/** Who the company is, where the web keeps it behind the rail's heart. */
export function CompanyInfoRow() {
  return (
    <SettingRow
      icon={Building03Icon}
      title="Company info"
      hint="Who we are, and how to reach us"
      onPress={() => router.push('/company')}
    />
  );
}
