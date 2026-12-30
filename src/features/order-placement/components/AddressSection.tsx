import { Location01Icon } from '@hugeicons/core-free-icons';
import { Input, SectionCard, SelectField } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useLocationOptions } from '../hooks/usePlacement';

type Props = {
  districtId: number | null;
  upazilaId: number | null;
  addressDetail: string;
  onDistrict: (id: number) => void;
  onUpazila: (id: number) => void;
  onAddress: (value: string) => void;
};

/** Where the partner is going: district, upazila and the address itself. */
export function AddressSection({
  districtId,
  upazilaId,
  addressDetail,
  onDistrict,
  onUpazila,
  onAddress,
}: Props) {
  const t = useT();
  const { districts, upazilas } = useLocationOptions(districtId);

  return (
    <SectionCard title="Address Information" icon={Location01Icon} className="gap-4">
      <SelectField
        label="District"
        placeholder="Choose a district"
        value={districtId}
        options={districts.map((district) => ({ id: district.id, label: district.name }))}
        onSelect={(id) => onDistrict(Number(id))}
      />

      <SelectField
        label="Upazila"
        placeholder="Choose an upazila"
        value={upazilaId}
        options={upazilas.map((upazila) => ({ id: upazila.id, label: upazila.name }))}
        onSelect={(id) => onUpazila(Number(id))}
        disabled={!districtId}
      />

      <Input
        label="Address"
        tone="filled"
        value={addressDetail}
        onChangeText={onAddress}
        placeholder={t('House, road, area')}
        maxLength={200}
      />
    </SectionCard>
  );
}
