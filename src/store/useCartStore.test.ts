import { useCartStore } from './useCartStore';
import type { CartLine } from '@/features/catalog/catalog.types';

// The store writes every change to the phone's preferences; a unit test has no phone.
jest.mock('@/lib/storage', () => ({
  prefStorage: { get: jest.fn(), set: jest.fn() },
}));

const line = (variantId: string): CartLine => ({
  variantId,
  subServiceId: 'pkg-1',
  subServiceName: 'AC Check Up',
  variantName: variantId,
  unitPrice: 500,
  priceUnit: 'FIXED',
  quantity: 1,
});

const reset = () => useCartStore.setState({ carts: {} });
const cart = () => useCartStore.getState().carts['cat-1'] ?? [];

describe('the cart of one service', () => {
  beforeEach(reset);

  it('holds the options added to it, in the order they were added', () => {
    useCartStore.getState().add('cat-1', line('v1'));
    useCartStore.getState().add('cat-1', line('v2'));
    expect(cart().map((item) => item.variantId)).toEqual(['v1', 'v2']);
  });

  it('raises the quantity instead of holding the same option twice', () => {
    useCartStore.getState().add('cat-1', line('v1'));
    useCartStore.getState().add('cat-1', line('v1'));
    expect(cart()).toHaveLength(1);
    expect(cart()[0].quantity).toBe(2);
  });

  it('empties on clear', () => {
    useCartStore.getState().add('cat-1', line('v1'));
    useCartStore.getState().clear('cat-1');
    expect(cart()).toEqual([]);
  });

  /* One cart per main service: an order is one service's worth of work, never two. */
  it("leaves another service's cart alone", () => {
    useCartStore.getState().add('cat-1', line('v1'));
    useCartStore.getState().add('cat-2', line('v9'));
    expect(cart()).toHaveLength(1);
    expect(useCartStore.getState().carts['cat-2']).toHaveLength(1);
  });
});
