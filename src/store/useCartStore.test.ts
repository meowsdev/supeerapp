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

const reset = () => useCartStore.setState({ carts: {}, cartPartners: {} });
const cart = () => useCartStore.getState().carts['cat-1'] ?? [];
const partnerOf = () => useCartStore.getState().cartPartners['cat-1'];

describe('whose cart it is', () => {
  beforeEach(reset);

  it('is nobody in particular when the option came from the catalog', () => {
    useCartStore.getState().add('cat-1', line('v1'));
    expect(partnerOf()).toBeUndefined();
    expect(cart()).toHaveLength(1);
  });

  it('remembers the partner whose page the option came from', () => {
    useCartStore.getState().add('cat-1', line('v1'), 'u-p');
    expect(partnerOf()).toBe('u-p');
  });

  it('keeps adding to the same cart while it is the same partner', () => {
    useCartStore.getState().add('cat-1', line('v1'), 'u-p');
    useCartStore.getState().add('cat-1', line('v2'), 'u-p');
    expect(cart().map((item) => item.variantId)).toEqual(['v1', 'v2']);
  });

  it('starts the cart again when another partner is picked: one order, one partner', () => {
    useCartStore.getState().add('cat-1', line('v1'), 'u-p');
    useCartStore.getState().add('cat-1', line('v2'), 'u-other');
    expect(cart().map((item) => item.variantId)).toEqual(['v2']);
    expect(partnerOf()).toBe('u-other');
  });

  it('starts it again going back to the catalog, and forgets the partner', () => {
    useCartStore.getState().add('cat-1', line('v1'), 'u-p');
    useCartStore.getState().add('cat-1', line('v2'));
    expect(cart().map((item) => item.variantId)).toEqual(['v2']);
    expect(partnerOf()).toBeUndefined();
  });

  it('forgets the partner when the cart is emptied', () => {
    useCartStore.getState().add('cat-1', line('v1'), 'u-p');
    useCartStore.getState().clear('cat-1');
    expect(partnerOf()).toBeUndefined();
  });

  it('leaves another service\u2019s cart alone', () => {
    useCartStore.getState().add('cat-1', line('v1'), 'u-p');
    useCartStore.getState().add('cat-2', line('v9'));
    expect(partnerOf()).toBe('u-p');
    expect(useCartStore.getState().carts['cat-2']).toHaveLength(1);
  });
});
