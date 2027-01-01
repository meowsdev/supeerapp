import { create } from 'zustand';
import { prefKeys } from '@/constants/storage-keys';
import { prefStorage } from '@/lib/storage';
import type { CartLine } from '@/features/catalog/catalog.types';

/** Carts by main service id: AC Doctor's cart never mixes with Plumbing's. */
type Carts = Record<string, CartLine[]>;

type CartState = {
  carts: Carts;
  /** Reads the saved carts once, at startup. */
  bootstrap: () => Promise<void>;
  /** Adds an option, or raises its quantity if the cart already holds it. */
  add: (mainServiceId: string, line: CartLine) => void;
  setQuantity: (mainServiceId: string, variantId: string, quantity: number) => void;
  remove: (mainServiceId: string, variantId: string) => void;
  clear: (mainServiceId: string) => void;
};

/**
 * The client's carts, kept on the phone so a guest can fill one and log in at
 * the order, exactly as the web does it. The prices here are only what the
 * card showed: the backend prices the order itself.
 */
export const useCartStore = create<CartState>((set, get) => {
  const write = (carts: Carts) => {
    set({ carts });
    void prefStorage.set(prefKeys.cart, JSON.stringify(carts));
  };

  return {
    carts: {},

    bootstrap: async () => {
      try {
        const saved = await prefStorage.get(prefKeys.cart);
        if (saved) set({ carts: JSON.parse(saved) as Carts });
      } catch {
        // A broken or missing cart is simply an empty one.
      }
    },

    add: (mainServiceId, line) => {
      const current = get().carts[mainServiceId] ?? [];
      const existing = current.find((item) => item.variantId === line.variantId);
      const lines = existing
        ? current.map((item) =>
            item.variantId === line.variantId
              ? { ...item, quantity: item.quantity + line.quantity }
              : item
          )
        : [...current, line];
      write({ ...get().carts, [mainServiceId]: lines });
    },

    setQuantity: (mainServiceId, variantId, quantity) => {
      const lines = (get().carts[mainServiceId] ?? []).map((item) =>
        item.variantId === variantId ? { ...item, quantity: Math.max(1, quantity) } : item
      );
      write({ ...get().carts, [mainServiceId]: lines });
    },

    remove: (mainServiceId, variantId) => {
      const lines = (get().carts[mainServiceId] ?? []).filter(
        (item) => item.variantId !== variantId
      );
      write({ ...get().carts, [mainServiceId]: lines });
    },

    clear: (mainServiceId) => {
      const next = { ...get().carts };
      delete next[mainServiceId];
      write(next);
    },
  };
});

/** What one line costs: a fixed-price option always counts once. */
export const cartLineAmount = (line: CartLine) =>
  line.unitPrice * (line.priceUnit === 'FIXED' ? 1 : line.quantity);

/** One shared empty cart, so an empty one keeps the same reference. */
export const NO_LINES: CartLine[] = [];
