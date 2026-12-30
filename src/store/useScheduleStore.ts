import { create } from 'zustand';

export type PickedSchedule = {
  /** YYYY-MM-DD. */
  date: string;
  /** "08:00 AM - 10:00 AM", exactly as the backend lists it. Empty for a deadline. */
  timeSlot: string;
};

/**
 * 'slot': a day and a visit window, how a Home & Field job is booked.
 * 'date': the delivery deadline alone — a digital job has no visit.
 */
export type ScheduleMode = 'slot' | 'date';

type OpenOptions = {
  mode?: ScheduleMode;
  /** Confirm opens the order's confirm screen. A form that holds its own picker passes false. */
  goToConfirm?: boolean;
};

type ScheduleState = {
  /** The day and window picked with Tap to Schedule, by main service id. */
  schedules: Record<string, PickedSchedule>;
  /** Which service's picker is open, or null. One host draws it for the app. */
  openFor: string | null;
  mode: ScheduleMode;
  goToConfirm: boolean;
  open: (mainServiceId: string, options?: OpenOptions) => void;
  close: () => void;
  set: (mainServiceId: string, picked: PickedSchedule) => void;
  clear: (mainServiceId: string) => void;
};

/**
 * What Tap to Schedule picked, waiting for the confirm screen to read it.
 * It lives only for this run of the app: a day chosen last week is no use.
 */
export const useScheduleStore = create<ScheduleState>((set, get) => ({
  schedules: {},
  openFor: null,
  mode: 'slot',
  goToConfirm: true,
  open: (mainServiceId, options) =>
    set({
      openFor: mainServiceId,
      mode: options?.mode ?? 'slot',
      goToConfirm: options?.goToConfirm ?? true,
    }),
  close: () => set({ openFor: null }),
  set: (mainServiceId, picked) => set({ schedules: { ...get().schedules, [mainServiceId]: picked } }),
  clear: (mainServiceId) => {
    const next = { ...get().schedules };
    delete next[mainServiceId];
    set({ schedules: next });
  },
}));

/**
 * The custom request form is not one main service — the service is picked
 * inside it — so its day and window hang on this one key instead.
 */
export const CUSTOM_SCHEDULE_KEY = 'custom-request';
