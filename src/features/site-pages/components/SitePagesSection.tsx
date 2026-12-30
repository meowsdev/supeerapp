import {
  DeletePutBackIcon,
  InformationCircleIcon,
  SecurityCheckIcon,
  TaskDone01Icon,
} from '@hugeicons/core-free-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { SettingRow } from '@/components/ui';
import { SITE_PAGE_LABEL, type SitePageKey } from '../site-pages';

/** The pages worth a row of their own in the profile, in the web's order. */
const ROWS: { key: SitePageKey; icon: typeof TaskDone01Icon }[] = [
  { key: 'TERMS', icon: TaskDone01Icon },
  { key: 'PRIVACY', icon: SecurityCheckIcon },
  { key: 'REFUND', icon: DeletePutBackIcon },
  { key: 'ABOUT', icon: InformationCircleIcon },
];

/**
 * The site's own pages in the profile's list: terms, privacy, refund and
 * about, each opening what the office wrote in Settings. SSLCommerz asks for
 * them, and a client should be able to read them from the app too.
 */
export function SitePagesSection() {
  return (
    <View className="gap-2">
      {ROWS.map((row) => (
        <SettingRow
          key={row.key}
          icon={row.icon}
          title={SITE_PAGE_LABEL[row.key]}
          onPress={() => router.push({ pathname: '/page/[key]', params: { key: row.key } })}
        />
      ))}
    </View>
  );
}
