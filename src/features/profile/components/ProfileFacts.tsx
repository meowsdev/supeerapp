import { Location01Icon, UserCircleIcon } from '@hugeicons/core-free-icons';
import { FactRows, SectionCard } from '@/components/ui';
import { useLocationOptions } from '@/features/order-placement/hooks/usePlacement';
import { maskPhone } from '@/lib/format';
import type { useProfileForm } from '../hooks/useProfileForm';

/**
 * The person's own details as they are **looked at** (owner's screen, 2026-12-31): the same two
 * sections and the same labels as the form, drawn as facts instead of fields.
 *
 * The form is `ProfileForm` and it is untouched — Edit still opens exactly the inputs it always had.
 * What changed is that the profile at rest no longer shows those inputs locked: a box with a label
 * floating in it, holding a placeholder where a name should be, reads as a form nobody can fill in.
 */
export function ProfileFacts({ form }: { form: ReturnType<typeof useProfileForm> }) {
  const { districts, upazilas } = useLocationOptions(form.values.districtId);
  const nameOf = (list: { id: number; name: string }[], id: number | null) =>
    list.find((item) => item.id === id)?.name ?? '';

  return (
    <>
      <SectionCard title="Personal Information" icon={UserCircleIcon} tone="warm">
        <FactRows
          facts={[
            { label: 'Name', value: form.values.name },
            { label: 'User name', value: form.values.username ? `@${form.values.username}` : '' },
            { label: 'Phone Number', value: maskPhone(form.user?.mobileNumber ?? '') },
          ]}
        />
      </SectionCard>

      <SectionCard title="Your Address" icon={Location01Icon} tone="warm">
        <FactRows
          facts={[
            { label: 'District', value: nameOf(districts, form.values.districtId) },
            { label: 'Upazila', value: nameOf(upazilas, form.values.upazilaId) },
            { label: 'Address', value: form.values.address },
          ]}
        />
      </SectionCard>
    </>
  );
}
