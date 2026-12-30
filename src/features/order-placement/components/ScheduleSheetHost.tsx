import { useScheduleStore } from '@/store/useScheduleStore';
import { SchedulePickerSheet } from './SchedulePickerSheet';

/**
 * The app's one schedule picker, mounted by the root layout. Any screen opens
 * it with `useScheduleStore().open(mainServiceId)`, so no screen carries a
 * dialog of its own.
 */
export function ScheduleSheetHost() {
  const mainServiceId = useScheduleStore((state) => state.openFor);
  if (!mainServiceId) return null;
  return <SchedulePickerSheet key={mainServiceId} mainServiceId={mainServiceId} />;
}
