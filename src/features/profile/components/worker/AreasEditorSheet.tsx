import { Pressable, View } from 'react-native';
import { AppText, Button, Chip, SelectField, SheetShell, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useAreasEditor } from '../../hooks/useAreasEditor';

type Props = {
  open: boolean;
  onClose: () => void;
};

/**
 * The upazilas a partner takes orders in, picked here instead of on the
 * website (owner, 2026-12-31): a district, then the upazilas inside it. The
 * rules are master-web's own and live in `useAreasEditor`.
 */
export function AreasEditorSheet({ open, onClose }: Props) {
  const t = useT();
  const editor = useAreasEditor();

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
          <AppText variant="heading">{t('Where I work')}</AppText>
          <AppText variant="caption">{t('Orders come to you from these upazilas only.')}</AppText>
        </View>

        {editor.isLoading ? (
          <Skeleton className="h-40 w-full rounded-2xl" />
        ) : (
          <>
            <SelectField
              label="District"
              placeholder="Choose a district"
              value={editor.districtId}
              options={editor.districts.map((district) => ({
                id: district.id,
                label: district.name,
              }))}
              onSelect={(id) => editor.setDistrictId(Number(id))}
            />

            {editor.districtId === null ? null : (
              <>
                <Pressable onPress={editor.toggleAllShown} hitSlop={6} className="self-start">
                  <AppText variant="bodyStrong" className="text-primary">
                    {t(editor.allShownOn ? 'Clear this district' : 'Select the whole district')}
                  </AppText>
                </Pressable>

                <View className="flex-row flex-wrap gap-2">
                  {editor.upazilas.map((upazila) => (
                    <Chip
                      key={upazila.id}
                      label={upazila.name}
                      selected={editor.isOn(upazila.id)}
                      onPress={() => editor.toggleUpazila(upazila.id)}
                    />
                  ))}
                </View>
              </>
            )}

            <AppText variant="caption">
              {editor.chosenCount === 0
                ? t('No area chosen yet, so no new orders reach you.')
                : `${editor.chosenCount} ${t('upazila(s) chosen')}`}
            </AppText>
          </>
        )}
      </View>
    </SheetShell>
  );
}
