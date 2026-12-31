import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Input, SheetShell } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { youtubeId } from '@/lib/video-url';
import {
  EMPTY_PARTNER_SHOWCASE,
  type PartnerShowcase,
  type PartnerWork,
} from '../marketing.types';
import { usePartnerShowcase, useSavePartnerShowcase } from '../hooks/useProfileMarketing';
import { WorkRow } from './WorkRow';

/**
 * What a partner writes on their own public page (owner, 2027-01-01): the page their share link opens.
 *
 * One sheet over the profile, saved whole on one button -- the same contract the server has, so what the
 * partner sees here is what a visitor reads, with nothing kept half-saved in between.
 *
 * A video or a recording **must** be a YouTube link; the field says so while it is being typed, because
 * the server drops such a row on save and a link that looked accepted and then vanished is worse than one
 * refused straight away.
 */
export function MyPageEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT();
  const { data: saved } = usePartnerShowcase(open);
  const save = useSavePartnerShowcase();
  const [draft, setDraft] = useState<PartnerShowcase | null>(null);
  const page = draft ?? saved ?? EMPTY_PARTNER_SHOWCASE;
  const edit = (change: Partial<PartnerShowcase>) => setDraft({ ...page, ...change });

  const introIsWrong = Boolean(page.introVideoUrl?.trim()) && !youtubeId(page.introVideoUrl);

  const close = () => {
    setDraft(null);
    onClose();
  };

  return (
    <SheetShell
      open={open}
      onClose={close}
      footer={
        <Button
          label={save.isPending ? t('Saving...') : t('Save my page')}
          onPress={() => save.mutate(page, { onSuccess: close })}
          disabled={save.isPending}
        />
      }
    >
      <View>
        <AppText variant="title">{t('My public page')}</AppText>
        <AppText variant="body" className="mt-1 text-muted">
          {t('What visitors read on the page your share link opens.')}
        </AppText>

        <View className="mt-4 gap-3">
          <Input
            label={t('About')}
            value={page.about}
            onChangeText={(about) => edit({ about })}
            placeholder={t('Tell people about your work')}
            multiline
            numberOfLines={4}
          />
          <Input
            label={t('My introduction video')}
            value={page.introVideoUrl ?? ''}
            onChangeText={(url) => edit({ introVideoUrl: url || null })}
            placeholder="https://youtu.be/..."
            autoCapitalize="none"
            error={introIsWrong ? t('Only a YouTube link works here.') : undefined}
          />
        </View>

        <AppText variant="label" className="mt-6 text-muted">
          {t('Work and projects')}
        </AppText>
        <View className="mt-2 gap-3">
          {page.works.map((work, index) => (
            <WorkRow
              key={index}
              work={work}
              onChange={(change) =>
                edit({ works: page.works.map((row, at) => (at === index ? { ...row, ...change } : row)) })
              }
              onRemove={() => edit({ works: page.works.filter((_, at) => at !== index) })}
            />
          ))}
        </View>
        <Button
          variant="outline"
          label={t('Add work')}
          className="mt-3"
          onPress={() => edit({ works: [...page.works, newWork()] })}
        />

        <AppText variant="label" className="mt-6 text-muted">
          {t('Links')}
        </AppText>
        <View className="mt-2 gap-3">
          {page.links.map((link, index) => (
            <View key={index} className="gap-2 rounded-2xl border border-line bg-white p-3">
              <Input
                value={link.label}
                onChangeText={(label) =>
                  edit({ links: page.links.map((row, at) => (at === index ? { ...row, label } : row)) })
                }
                placeholder={t('Name')}
              />
              <Input
                value={link.url}
                onChangeText={(url) =>
                  edit({ links: page.links.map((row, at) => (at === index ? { ...row, url } : row)) })
                }
                placeholder="https://"
                autoCapitalize="none"
              />
              <Button
                variant="outline"
                label={t('Remove')}
                onPress={() => edit({ links: page.links.filter((_, at) => at !== index) })}
              />
            </View>
          ))}
        </View>
        <Button
          variant="outline"
          label={t('Add link')}
          className="mt-3"
          onPress={() => edit({ links: [...page.links, { label: '', url: '' }] })}
        />
      </View>
    </SheetShell>
  );
}

/** A new row starts as a video: that is what a partner adds most, and the kind can be changed in the row. */
const newWork = (): PartnerWork => ({ kind: 'VIDEO', title: '', text: '', url: null });
