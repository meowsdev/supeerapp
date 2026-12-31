import { View } from 'react-native';
import { Button, Input, SelectField } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { youtubeId } from '@/lib/video-url';
import type { PartnerWork, PartnerWorkKind } from '../marketing.types';

/** The three kinds, in the order a partner reaches for them. */
const KINDS: { id: PartnerWorkKind; label: string }[] = [
  { id: 'VIDEO', label: 'Video' },
  { id: 'AUDIO', label: 'Recording' },
  { id: 'PROJECT', label: 'Project' },
];

/**
 * One piece of work in the editor: what it is, its title, a line about it, and where it lives.
 *
 * A video or a recording takes a **YouTube link only** and says so as it is typed; a project takes any
 * link, or none at all.
 */
export function WorkRow({
  work,
  onChange,
  onRemove,
}: {
  work: PartnerWork;
  onChange: (change: Partial<PartnerWork>) => void;
  onRemove: () => void;
}) {
  const t = useT();
  const isProject = work.kind === 'PROJECT';
  const linkIsWrong = !isProject && Boolean(work.url?.trim()) && !youtubeId(work.url);

  return (
    <View className="gap-2 rounded-2xl border border-line bg-white p-3">
      <SelectField
        label={t('Kind')}
        placeholder={t('Kind')}
        value={work.kind}
        options={KINDS.map((kind) => ({ id: kind.id, label: t(kind.label) }))}
        onSelect={(kind) => onChange({ kind: kind as PartnerWorkKind })}
      />
      <Input value={work.title} onChangeText={(title) => onChange({ title })} placeholder={t('Title')} />
      <Input
        value={work.text}
        onChangeText={(text) => onChange({ text })}
        placeholder={t('One line about it')}
        multiline
        numberOfLines={2}
      />
      <Input
        value={work.url ?? ''}
        onChangeText={(url) => onChange({ url: url || null })}
        placeholder={isProject ? t('A link, if there is one') : 'https://youtu.be/...'}
        autoCapitalize="none"
        error={linkIsWrong ? t('Only a YouTube link works here.') : undefined}
      />
      <Button variant="outline" label={t('Remove')} onPress={onRemove} />
    </View>
  );
}
