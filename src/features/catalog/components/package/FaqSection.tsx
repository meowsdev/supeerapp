import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Cancel01Icon, HelpCircleIcon, PlusSignIcon } from '@hugeicons/core-free-icons';
import { Pressable, View } from 'react-native';
import { AppText, SectionCard } from '@/components/ui';
import { colors } from '@/theme';
import type { CatalogFaq } from '../../catalog.types';

/** The questions people ask about this service. One opens at a time. */
export function FaqSection({ faqs }: { faqs: CatalogFaq[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <SectionCard title="FAQ" icon={HelpCircleIcon}>
      {faqs.map((faq) => {
        const open = faq.id === openId;

        return (
          <Pressable
            key={faq.id}
            onPress={() => setOpenId(open ? null : faq.id)}
            className={`gap-2 rounded-xl p-3 ${open ? 'bg-surface' : ''}`}
          >
            <View className="flex-row items-start gap-3">
              <AppText variant="bodyStrong" className="flex-1">
                {faq.question}
              </AppText>
              <HugeiconsIcon
                icon={open ? Cancel01Icon : PlusSignIcon}
                size={17}
                color={colors.muted}
                strokeWidth={2}
              />
            </View>

            {open ? (
              <AppText variant="body" className="text-muted">
                {faq.answer}
              </AppText>
            ) : null}
          </Pressable>
        );
      })}
    </SectionCard>
  );
}
