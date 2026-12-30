import { CustomerService01Icon, Location01Icon } from '@hugeicons/core-free-icons';
import { View } from 'react-native';
import { AppText, SectionCard, Skeleton } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useMyOfferings } from '../../hooks/useMyOfferings';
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
 * What a Partner or Specialist offers and where they work, read-only — the
 * web's two profile sections. The lists are set on the web (or by the office
 * at verification); the app shows them so a worker can see why orders do or
 * do not reach them.
 */
export function OfferingsCard() {
  const t = useT();
  const { services, areaGroups, hasAreas, isLoading } = useMyOfferings();

  if (isLoading) return <Skeleton className="h-40 w-full rounded-2xl" />;

  return (
    <View className="gap-4">
      <SectionCard title="Services I offer" icon={CustomerService01Icon}>
        {services.length === 0 ? (
          <Missing text="No service chosen yet, so no new orders reach you." />
        ) : (
          <TagRow labels={services.map((service) => service.name)} />
        )}
      </SectionCard>

      {hasAreas ? (
        <SectionCard title="Where I work" icon={Location01Icon}>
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

      <AppText variant="caption" className="px-1">
        {t('Changing these is on the website for now.')}
      </AppText>
    </View>
  );
}
