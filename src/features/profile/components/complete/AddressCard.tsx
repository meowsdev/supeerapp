import { Location01Icon } from '@hugeicons/core-free-icons';
import { Input, SectionCard, SelectField } from '@/components/ui';
import { useLocationOptions } from '@/features/order-placement/hooks/usePlacement';

type Props = {
  districtId: number | null;
  onDistrict: (id: number) => void;
  upazilaId: number | null;
  onUpazila: (id: number) => void;
  address: string;
  onAddress: (value: string) => void;
  /** The profile being looked at rather than filled in. */
  readOnly?: boolean;
};

/** Where they are. The same district and upazila lists the order form uses. */
export function AddressCard(props: Props) {
  const { districts, upazilas } = useLocationOptions(props.districtId);

  return (
    <SectionCard title="Your Address" icon={Location01Icon} tone="warm">
      <SelectField
        label="District"
        placeholder="Select District"
        tone="form"
        value={props.districtId}
        options={districts.map((district) => ({ id: district.id, label: district.name }))}
        onSelect={(id) => props.onDistrict(Number(id))}
        disabled={props.readOnly}
      />

      <SelectField
        label="Upazila"
        placeholder="Select Upazila"
        tone="form"
        value={props.upazilaId}
        options={upazilas.map((upazila) => ({ id: upazila.id, label: upazila.name }))}
        onSelect={(id) => props.onUpazila(Number(id))}
        disabled={props.readOnly || props.districtId === null}
      />

      <Input
        label="Address"
        tone="form"
        value={props.address}
        onChangeText={props.onAddress}
        editable={!props.readOnly}
        placeholder="House, road, area in detail"
      />
    </SectionCard>
  );
}
