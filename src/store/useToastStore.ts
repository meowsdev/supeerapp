import { create } from 'zustand';

export type ToastKind = 'default' | 'success' | 'error' | 'warning' | 'info';

export type ToastAction = {
  label: string;
  onPress: () => void;
};

export type ToastItem = {
  id: string;
  kind: ToastKind;
  /** The one line that carries the point. */
  lead: string;
  /** The quiet second line, when there is more to say. */
  body?: string;
  /**
   * What `{name}`-style places in the lead or the body are filled with. The
   * sentence itself stays translatable (it is the i18n key); a name, a title or
   * an amount is data and is put in after it is translated.
   */
  values?: Record<string, string>;
  action?: ToastAction;
  /** Milliseconds before it goes on its own; 0 keeps it until it is closed. */
  duration: number;
};

export type ToastInput = Omit<ToastItem, 'id' | 'kind' | 'duration'> & {
  kind?: ToastKind;
  duration?: number;
};

type ToastState = {
  toasts: ToastItem[];
  show: (toast: ToastItem) => void;
  dismiss: (id: string) => void;
};

/** Three at a time: a fourth pushes the oldest out, so the screen never fills with popups. */
const MAX_ON_SCREEN = 3;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (toast) =>
    set((state) => ({ toasts: [...state.toasts, toast].slice(-MAX_ON_SCREEN) })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
}));
