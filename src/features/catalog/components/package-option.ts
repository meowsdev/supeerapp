import type { CartLine, CatalogSubServiceCard, CatalogVariant } from '../catalog.types';

/** How an option's price reads under its amount: nothing, "per unit", "per sq ft". */
export const UNIT_LABEL: Record<string, string> = {
  PER_UNIT: 'per unit',
  PER_SQFT: 'per sq ft',
};

/** Most of one option that may be ordered at once, by how it is priced. */
export const MAX_QUANTITY: Record<string, number> = {
  FIXED: 1,
  PER_UNIT: 10,
  PER_SQFT: 10_000,
};

/** What the card knew, kept with the line so the cart draws itself. */
export function toCartLine(
  pack: Pick<CatalogSubServiceCard, 'id' | 'name' | 'imageUrl'>,
  option: CatalogVariant,
  quantity = 1
): CartLine | null {
  // An old package with no option of its own cannot be ordered.
  if (!option.id) return null;

  return {
    variantId: option.id,
    subServiceId: pack.id,
    subServiceName: pack.name,
    variantName: option.name,
    unitPrice: Number(option.price),
    priceUnit: option.priceUnit,
    quantity,
    imageUrl: option.imageUrl ?? pack.imageUrl,
  };
}
