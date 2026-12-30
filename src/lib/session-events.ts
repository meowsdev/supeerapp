type Listener = () => void;

const listeners = new Set<Listener>();

/**
 * The axios layer cannot import the auth store (the store imports axios), so a
 * dead session is announced here and the store listens.
 */
export function onSessionEnded(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitSessionEnded(): void {
  listeners.forEach((listener) => listener());
}
