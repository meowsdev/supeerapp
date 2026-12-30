import { HugeiconsIcon } from '@hugeicons/react-native';
import { CallIcon, Link01Icon } from '@hugeicons/core-free-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';
import { Header, Refreshable, Screen } from '@/components/layout';
import { AppText, RemotePicture, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useCompanyProfile } from '../hooks/useCompanyProfile';
import { SOCIAL_NETWORKS } from '../company.service';

/** What each link is called; the key itself is never shown. */
const NETWORK_LABEL: Record<string, string> = {
  facebook: 'Facebook',
  youtube: 'YouTube',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  x: 'X',
  whatsapp: 'WhatsApp',
  telegram: 'Telegram',
  website: 'Website',
};

/**
 * Who the company is, as an admin wrote it in Settings: the mark, the name,
 * what they do, the hotline and the pages they can be found on. Nothing is
 * written here, and a field nobody filled in simply is not shown — never a
 * default picture or wording in its place.
 */
export function CompanyInfoScreen() {
  const t = useT();
  const { data: company, isLoading, refetch } = useCompanyProfile();
  const hotline = company?.showcase?.hotline;
  const social = company?.showcase?.social ?? {};

  return (
    <Screen padded={false} background="bg-field">
      <Header title="Company info" showBack />

      <Refreshable
        onRefresh={async () => {
          await refetch();
        }}
        contentContainerClassName="gap-3 px-4 pb-10 pt-2"
      >
        <View className="items-center gap-2 rounded-2xl bg-white p-5">
          {isLoading ? (
            <Skeleton className="size-20 rounded-2xl" />
          ) : company?.logoUrl ? (
            <RemotePicture source={company.logoUrl} size={80} height={80} rounded={16} />
          ) : (
            <Skeleton className="size-20 rounded-2xl" />
          )}

          {isLoading ? (
            <Skeleton className="h-6 w-40 rounded-lg" />
          ) : company?.name ? (
            <AppText variant="heading">{company.name}</AppText>
          ) : null}

          {company?.tagline ? (
            <AppText variant="caption" className="text-center text-muted">
              {company.tagline}
            </AppText>
          ) : null}
        </View>

        {company?.bio ? (
          <View className="rounded-2xl bg-white p-4">
            <AppText variant="body">{company.bio}</AppText>
          </View>
        ) : null}

        {hotline?.phone ? (
          <Pressable
            onPress={() => void Linking.openURL(`tel:${hotline.phone}`)}
            className="flex-row items-center gap-3 rounded-2xl bg-white p-4"
          >
            <HugeiconsIcon icon={CallIcon} size={20} color={colors.primary} strokeWidth={2} />
            <View className="min-w-0 flex-1">
              <AppText variant="bodyStrong">{hotline.phone}</AppText>
              {hotline.text ? (
                <AppText variant="caption" className="text-muted">
                  {hotline.text}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        ) : null}

        {SOCIAL_NETWORKS.some((network) => social[network]) ? (
          <View className="gap-2 rounded-2xl bg-white p-4">
            <AppText variant="label">{t('Find us')}</AppText>
            {SOCIAL_NETWORKS.filter((network) => social[network]).map((network) => (
              <Pressable
                key={network}
                onPress={() => void WebBrowser.openBrowserAsync(social[network]!)}
                className="flex-row items-center gap-2.5"
              >
                <HugeiconsIcon icon={Link01Icon} size={17} color={colors.muted} strokeWidth={1.9} />
                <AppText variant="body" className="text-primary">
                  {NETWORK_LABEL[network] ?? network}
                </AppText>
              </Pressable>
            ))}
          </View>
        ) : null}
      </Refreshable>
    </Screen>
  );
}
