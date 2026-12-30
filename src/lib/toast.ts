import { type ToastInput, type ToastKind, useToastStore } from '@/store/useToastStore';

/**
 * Every popup message in the app, in one place — master-web's `toast(...)` with
 * the same brand look (`BrandToaster`): bottom of the screen, a hairline panel,
 * one small status mark, a 14px lead and a 13px grey body.
 *
 * A screen calls `toast.error('The picture could not be sent')`; nothing builds
 * a popup of its own. The text is English, as everywhere in the code, and the
 * host translates it (`useT`) when it is drawn.
 */
const DEFAULT_MS = 4000;
const ERROR_MS = 6000;

let counter = 0;

function push(kind: ToastKind, input: string | ToastInput, fallbackMs: number) {
  const toast: ToastInput = typeof input === 'string' ? { lead: input } : input;
  counter += 1;
  useToastStore.getState().show({
    id: `toast-${counter}`,
    kind,
    duration: toast.duration ?? fallbackMs,
    lead: toast.lead,
    body: toast.body,
    values: toast.values,
    action: toast.action,
  });
  return `toast-${counter}`;
}

export const toast = {
  show: (input: string | ToastInput) => push('default', input, DEFAULT_MS),
  success: (input: string | ToastInput) => push('success', input, DEFAULT_MS),
  error: (input: string | ToastInput) => push('error', input, ERROR_MS),
  warning: (input: string | ToastInput) => push('warning', input, ERROR_MS),
  info: (input: string | ToastInput) => push('info', input, DEFAULT_MS),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
};
