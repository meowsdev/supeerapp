import { create } from 'zustand';
import { prefKeys } from '@/constants/storage-keys';
import { prefStorage } from '@/lib/storage';
import type { CartLine } from '@/features/catalog/catalog.types';

/** Carts by main service id: AC Doctor's cart never mixes with Plumbing's. */
type Carts = Record<string, CartLine[]>;

/** Which partner a cart is for, by main service id. Missing: nobody in particular, the usual order. */
type CartPartners = Record<string, string>;

type CartState = {
  carts: Carts;
  /**
   * The partner the client picked before filling this cart (owner, 2027-01-01): an option added from
   * somebody's own page is an order for them. Empty for a cart filled from the catalog.
   */
  cartPartners: CartPartners;
  /** Reads the saved carts once, at startup. */
  bootstrap: () => Promise<void>;
  /**
   * `partnerUserId` is who the option was added from. Picking a different partner (or none) for a
   * service the cart already holds starts that cart again: one order goes to one partner, so a cart
   * half theirs and half somebody else's is not an order anybody could take.
   */
  add: (mainServiceId: string, line: CartLine, partnerUserId?: string) => void;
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
  const write = (carts: Carts, cartPartners = get().cartPartners) => {
    set({ carts, cartPartners });
    void prefStorage.set(prefKeys.cart, JSON.stringify(carts));
  };

  return {
    carts: {},
    // Not saved with the carts: who a cart is for is this run's choice, not last week's.
    cartPartners: {},

    bootstrap: async () => {
      try {
        const saved = await prefStorage.get(prefKeys.cart);
        if (saved) set({ carts: JSON.parse(saved) as Carts });
      } catch {
        // A broken or missing cart is simply an empty one.
      }
    },

    add: (mainServiceId, line, partnerUserId) => {
      const sameHands = (get().cartPartners[mainServiceId] ?? '') === (partnerUserId ?? '');
      const current = sameHands ? (get().carts[mainServiceId] ?? []) : [];
      const existing = current.find((item) => item.variantId === line.variantId);
      const lines = existing
        ? current.map((item) =>
            item.variantId === line.variantId
              ? { ...item, quantity: item.quantity + line.quantity }
              : item
          )
        : [...current, line];
      const partners = { ...get().cartPartners };
      if (partnerUserId) partners[mainServiceId] = partnerUserId;
      else delete partners[mainServiceId];
      write({ ...get().carts, [mainServiceId]: lines }, partners);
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
      const partners = { ...get().cartPartners };
      delete partners[mainServiceId];
      write(next, partners);
    },
  };
});

/** What one line costs: a fixed-price option always counts once. */
export const cartLineAmount = (line: CartLine) =>
  line.unitPrice * (line.priceUnit === 'FIXED' ? 1 : line.quantity);

/** One shared empty cart, so an empty one keeps the same reference. */
export const NO_LINES: CartLine[] = [];
