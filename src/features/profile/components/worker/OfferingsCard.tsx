import { useState } from 'react';
import {
  CustomerService01Icon,
  Location01Icon,
  PencilEdit02Icon,
} from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useAuthStore } from '@/store/useAuthStore';
import { useMyOfferings } from '../../hooks/useMyOfferings';
import { PanelIconButton } from '../PanelIconButton';
import { AreasEditorSheet } from './AreasEditorSheet';
import { SkillsEditorSheet } from './SkillsEditorSheet';
import { TagRow } from './TagRow';

/** Nothing chosen means no new orders reach them, so it is said in warning. */
function Missing({ text }: { text: string }) {
  const t = useT();
  return (
    <AppText variant="caption" className="text-warning">
      {t(text)}
    </AppText>
  );
}

/**
 * What a Partner or Specialist offers and where they work — the web's two
 * profile sections, and since 2026-12-31 editable here too: the pencil at the
 * end of each heading opens the same picker the web has. A Specialist has no
 * areas of their own (they go where their partner's orders are), so only the
 * services section is theirs.
 */
export function OfferingsCard() {
  const t = useT();
  const role = useAuthStore((state) => state.activeRole);
  const { services, areaGroups, hasAreas, isLoading } = useMyOfferings();
  const [editing, setEditing] = useState<'services' | 'areas' | null>(null);

  if (isLoading) return <Skeleton className="h-40 w-full rounded-2xl" />;

  const servicesTitle = role === 'SPECIALIST' ? 'Work I can do' : 'Services I offer';

  return (
    <View className="gap-4">
      <SectionCard
        title={servicesTitle}
        icon={CustomerService01Icon}
        action={
          <PanelIconButton
            icon={PencilEdit02Icon}
            label={t('Edit')}
            onPress={() => setEditing('services')}
          />
        }
      >
        {services.length === 0 ? (
          <Missing text="No service chosen yet, so no new orders reach you." />
        ) : (
          <TagRow labels={services.map((service) => service.name)} />
        )}
      </SectionCard>

      {hasAreas ? (
        <SectionCard
          title="Where I work"
          icon={Location01Icon}
          action={
            <PanelIconButton
              icon={PencilEdit02Icon}
              label={t('Edit')}
              onPress={() => setEditing('areas')}
            />
          }
        >
          {areaGroups.length === 0 ? (
            <Missing text="No area chosen yet, so no new orders reach you." />
          ) : (
            areaGroups.map((group) => (
              <View key={group.districtId} className="gap-2">
                <AppText variant="label">{group.district}</AppText>
                <TagRow labels={group.upazilas} />
              </View>
            ))
          )}
        </SectionCard>
      ) : null}

      <SkillsEditorSheet
        open={editing === 'services'}
        onClose={() => setEditing(null)}
        title={servicesTitle}
      />
      <AreasEditorSheet open={editing === 'areas'} onClose={() => setEditing(null)} />
    </View>
  );
}
