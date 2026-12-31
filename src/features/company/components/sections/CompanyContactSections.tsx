import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import {
  Call02Icon,
  Clock01Icon,
  Location01Icon,
  Mail01Icon,
} from '@hugeicons/core-free-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';
import { AppText, Button, StarRow } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { colors } from '@/theme';
import { useSitePage } from '@/features/site-pages/hooks/useSitePage';
import type { CompanyReview, CompanyShowcase } from '../../company.service';
import { SectionHeading } from './SectionHeading';

/** A Bangladeshi mobile as WhatsApp's own number, or null — master-web's rule. */
function whatsappNumber(phone: string | null): string | null {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (/^8801\d{9}$/.test(digits)) return digits;
  if (/^01\d{9}$/.test(digits)) return `88${digits}`;
  return null;
}

/** The link an admin saved, or else a chat with the hotline number. */
export function whatsappLink(saved: string | null | undefined, phone: string | null): string | null {
  const number = whatsappNumber(phone);
  return saved?.trim() || (number ? `https://wa.me/${number}` : null);
}

/** Call us and WhatsApp side by side: the two ways to reach the office at once. */
export function CompanyContactActions({ phone, whatsapp }: { phone: string | null; whatsapp: string | null }) {
  const t = useT();
  const chat = whatsappLink(whatsapp, phone);
  if (!phone && !chat) return null;

  return (
    <View className="flex-row gap-2">
      {phone ? (
        <Button
          label={t('Call us')}
          onPress={() => void Linking.openURL(`tel:${phone}`)}
          className="flex-1"
        />
      ) : null}
      {chat ? (
        <Button
          label={t('WhatsApp')}
          variant="outline"
          onPress={() => void WebBrowser.openBrowserAsync(chat)}
          className="flex-1"
        />
      ) : null}
    </View>
  );
}

function ContactRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: IconSvgElement;
  label: string;
  value: string;
  onPress?: () => void;
}) {
  const t = useT();
  return (
    <Pressable onPress={onPress} disabled={!onPress} className="flex-row items-start gap-3 px-4 py-3">
      <HugeiconsIcon icon={icon} size={18} color={colors.muted} strokeWidth={1.8} />
      <View className="min-w-0 flex-1">
        <AppText variant="caption">{t(label)}</AppText>
        <AppText variant="bodyStrong">{value}</AppText>
      </View>
    </Pressable>
  );
}

/** Contact Us at a glance: office, phone, email and the hours, as Settings has them. */
export function CompanyContactCard() {
  const { data: page } = useSitePage('CONTACT');
  const contact = page?.contact;
  if (!contact) return null;

  const rows = [
    { icon: Location01Icon, label: 'Office', value: contact.address.trim(), press: undefined },
    {
      icon: Call02Icon,
      label: 'Phone',
      value: contact.phone.trim(),
      press: contact.phone.trim() ? () => void Linking.openURL(`tel:${contact.phone.trim()}`) : undefined,
    },
    {
      icon: Mail01Icon,
      label: 'Email',
      value: contact.email.trim(),
      press: contact.email.trim() ? () => void Linking.openURL(`mailto:${contact.email.trim()}`) : undefined,
    },
    { icon: Clock01Icon, label: 'Support hours', value: contact.hours.trim(), press: undefined },
  ].filter((row) => row.value);
  if (rows.length === 0) return null;

  return (
    <View className="gap-3">
      <SectionHeading eyebrow="Contact" />
      <View className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {rows.map((row) => (
          <ContactRow
            key={row.label}
            icon={row.icon}
            label={row.label}
            value={row.value}
            onPress={row.press}
          />
        ))}
      </View>
    </View>
  );
}

/** The store reviews an admin copied in, with their average above them. */
export function CompanyReviews({ reviews }: { reviews: CompanyReview[] }) {
  if (reviews.length === 0) return null;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  return (
    <View className="gap-3">
      <View className="flex-row items-end justify-between gap-2">
        <SectionHeading eyebrow="App reviews" />
        <View className="flex-row items-center gap-1.5">
          <StarRow rating={average} />
          <AppText variant="bodyStrong">{`${average.toFixed(1)} (${reviews.length})`}</AppText>
        </View>
      </View>
      {reviews.map((review) => (
        <View key={review.id} className="gap-2 rounded-2xl border border-line bg-white p-4">
          <View className="flex-row items-center gap-2">
            <AppText variant="bodyStrong" numberOfLines={1} className="flex-1">
              {review.reviewerName}
            </AppText>
            <StarRow rating={review.rating} size={12} />
          </View>
          <AppText variant="body">{review.text}</AppText>
        </View>
      ))}
    </View>
  );
}

/** The hotline at the very end: the admin's own line and the two buttons again. */
export function ShowcaseHotline({
  hotline,
  whatsapp,
}: {
  hotline: CompanyShowcase['hotline'];
  whatsapp: string | null;
}) {
  if (!hotline.phone) return null;
  return (
    <View className="items-center gap-3 rounded-2xl border border-line bg-white p-4">
      {hotline.text ? (
        <AppText variant="bodyStrong" className="text-center">
          {hotline.text}
        </AppText>
      ) : null}
      <View className="w-full">
        <CompanyContactActions phone={hotline.phone} whatsapp={whatsapp} />
      </View>
    </View>
  );
}

/** The pages an admin links the company from: one tappable name each. */
export function CompanySocialLinks({ social }: { social: CompanyShowcase['social'] }) {
  const entries = Object.entries(social).filter(([, url]) => Boolean(url)) as [string, string][];
  if (entries.length === 0) return null;

  return (
    <View className="flex-row flex-wrap justify-center gap-2">
      {entries.map(([network, url]) => (
        <Pressable
          key={network}
          onPress={() => void WebBrowser.openBrowserAsync(url)}
          className="rounded-full border border-chip bg-white px-3 py-1.5"
        >
          <AppText variant="label" className="capitalize text-ink">
            {network === 'x' ? 'X' : network}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}
