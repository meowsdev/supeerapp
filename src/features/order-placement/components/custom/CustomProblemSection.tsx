import { View } from 'react-native';
import { ChipRow, Input, RemotePicture, SegmentedTabs, SelectField } from '@/components/ui';
import type { ServiceKind } from '@/features/catalog/catalog.types';
import { useT } from '@/lib/i18n';
import type { CustomProblem } from '../../hooks/useCustomProblem';

const KINDS: readonly { id: ServiceKind; label: string }[] = [
  { id: 'HOME', label: 'Home & Field Service' },
  { id: 'DIGITAL', label: 'Digital Service' },
];

/**
 * What the person needs: the kind of service, the category, the main service
 * it belongs to, and the problem in their own words. The picture above it is
 * the chosen service's, so the form shows what it is about.
 */
export function CustomProblemSection({ problem }: { problem: CustomProblem }) {
  const t = useT();

  return (
    <View className="gap-2.5">
      <View className="items-center py-2">
        <RemotePicture source={problem.picture} size={116} />
      </View>

      {/* A partner picked first decides both: only the work they do is on offer (`locked`). */}
      {problem.locked ? null : (
        <>
          <SegmentedTabs items={KINDS} active={problem.kind} onSelect={problem.selectKind} />

          <ChipRow
            items={problem.groups.map((group) => ({
              id: group.id,
              label: group.name,
              leading: group.iconUrl ? (
                <RemotePicture source={group.iconUrl} size={22} rounded={6} />
              ) : undefined,
            }))}
            loading={problem.groupsLoading}
            activeId={problem.groupId}
            allLabel={null}
            onSelect={(id) => id && problem.selectGroup(id)}
          />
        </>
      )}

      <View className="gap-4 rounded-2xl bg-white p-4">
        <SelectField
          label="Service"
          placeholder="Select Service"
          value={problem.chosenId || null}
          options={problem.services.map((service) => ({ id: service.id, label: service.name }))}
          onSelect={(id) => problem.setChosenId(String(id))}
          disabled={problem.servicesLoading}
        />

        <Input
          tone="filled"
          multiline
          value={problem.description}
          onChangeText={problem.setDescription}
          placeholder={t(
            problem.isDigital ? 'What do you need built?' : 'What type of issue is it?'
          )}
          maxLength={1000}
          className="h-24"
        />
      </View>
    </View>
  );
}
