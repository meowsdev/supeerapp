import { View } from 'react-native';
import { AppText, Button, Chip, SelectField, SheetShell, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useSkillsEditor } from '../../hooks/useSkillsEditor';

type Props = {
  open: boolean;
  onClose: () => void;
  /** A partner only picks work of their own side of the catalog; a specialist, any. */
  kind?: 'HOME' | 'DIGITAL';
  /** What the sheet is called: a specialist picks work, a partner services. */
  title: string;
};

/**
 * The work this person takes orders for, picked here instead of on the
 * website (owner, 2026-12-31): a category, then the services inside it. The
 * rules are master-web's own and live in `useSkillsEditor`; this draws them.
 */
export function SkillsEditorSheet({ open, onClose, kind, title }: Props) {
  const t = useT();
  const editor = useSkillsEditor(kind);

  return (
    <SheetShell
      open={open}
      onClose={onClose}
      footer={
        <Button
          label={t('Save')}
          size="lg"
          disabled={!editor.hasChanges || editor.isLoading}
          loading={editor.save.isPending}
          onPress={() => editor.save.mutate()}
        />
      }
    >
      <View className="gap-4 pb-2">
        <View className="gap-1">
          <AppText variant="heading">{t(title)}</AppText>
          <AppText variant="caption">{t('Pick a category, tick what you do.')}</AppText>
        </View>

        {editor.isLoading ? (
          <Skeleton className="h-40 w-full rounded-2xl" />
        ) : (
          <>
            <SelectField
              label="Category"
              placeholder="Choose a category"
              value={editor.groupId}
              options={editor.groups.map((group) => ({ id: group.id, label: group.name }))}
              onSelect={(id) => editor.setGroupId(String(id))}
            />

            {editor.groupId === null ? null : editor.mains.length === 0 ? (
              <AppText variant="caption">{t('No service in this category yet.')}</AppText>
            ) : (
              <View className="flex-row flex-wrap gap-2">
                {editor.mains.map((main) => (
                  <Chip
                    key={main.id}
                    label={main.name}
                    selected={editor.isMainOn(main.id)}
                    onPress={editor.canPick(main.id) ? () => editor.toggleMain(main.id) : undefined}
                  />
                ))}
              </View>
            )}

            <AppText variant="caption">
              {editor.chosenCount === 0
                ? t('Nothing chosen yet, so no new orders reach you.')
                : `${editor.chosenCount} ${t('chosen')}`}
            </AppText>
          </>
        )}
      </View>
    </SheetShell>
  );
}
