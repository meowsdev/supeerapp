/**
 * The public catalog, the same shapes master-web reads from `/catalog`:
 * Group (the chips) → Main service (one row, one chat) → sub-services → options.
 */

/** HOME: a partner comes to the address. DIGITAL: delivered online. */
export type ServiceKind = 'HOME' | 'DIGITAL';

export type CatalogGroup = {
  id: string;
  name: string;
  nameBn?: string | null;
  slug: string;
  iconUrl?: string | null;
  mainServiceCount: number;
  /** Missing on an older backend, which only had Home & Field. */
  kind?: ServiceKind;
};

export type RatingBrief = {
  average: number | null;
  count: number;
};

export type CatalogMainService = {
  id: string;
  name: string;
  nameBn?: string | null;
  kind?: ServiceKind;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  /** An uploaded picture, or an emoji. Nothing uploaded shows a skeleton. */
  iconUrl?: string | null;
  imageUrl?: string | null;
  isPopular: boolean;
  groupId: string | null;
  group: { id: string; name: string; nameBn?: string | null } | null;
  subServiceCount: number;
  startsFrom: number | null;
  rating?: RatingBrief;
  servedCount?: number;
};

export type PriceUnit = 'FIXED' | 'PER_UNIT' | 'PER_SQFT';

/** One priced option inside a package. */
export type CatalogVariant = {
  /** null for an old package with no option yet: it cannot go in the cart. */
  id: string | null;
  name: string;
  nameBn?: string | null;
  /** Its own picture; empty means it shows the package's, never a copy. */
  imageUrl?: string | null;
  price: string | number;
  originalPrice?: string | number | null;
  priceUnit: PriceUnit;
  durationMin?: number | null;
  /** Digital only: the free revisions this option includes. */
  freeRevisions?: number | null;
};

/** A package (the web calls it a sub-service): the card holding the options. */
export type CatalogSubServiceCard = {
  id: string;
  name: string;
  nameBn?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  isPopular: boolean;
  variants: CatalogVariant[];
  startsFrom: number;
  startsFromOriginal: number | null;
  /** Whole-taka saving for the badge, null without a discount. */
  discount: number | null;
  rating: RatingBrief;
};

export type CatalogFaq = {
  id: string;
  question: string;
  questionBn?: string | null;
  answer: string;
  answerBn?: string | null;
};

export type CatalogReview = {
  id: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  takenOn?: string | null;
  reviewerName: string;
  reviewerPicture?: string | null;
};

export type CatalogReviewPage = {
  summary: RatingBrief & { breakdown: [number, number, number, number, number] };
  page: number;
  pageSize: number;
  totalItems?: number;
  items: CatalogReview[];
};

/** What `/catalog/sub-services/:id` answers: one package, with everything its page shows. */
export type CatalogSubServiceDetail = {
  id: string;
  name: string;
  nameBn?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  priceUnit: PriceUnit;
  features: string[];
  /** The main service it belongs to: its id is the cart's and the order's category. */
  categoryId: string;
  variants: CatalogVariant[];
  mainService: { id: string; name: string; nameBn?: string | null };
  overview: { included: string[]; excluded: string[] };
  faqs: CatalogFaq[];
  howToOrder: string[];
  details: string | null;
  /** The package's own notes; no fallback to the main service. */
  packageDetails?: string | null;
  servedCount: number;
  reviews: CatalogReviewPage;
};

/** One option in the cart, with what the card showed, so the cart draws itself. */
export type CartLine = {
  variantId: string;
  subServiceId: string;
  subServiceName: string;
  variantName: string;
  unitPrice: number;
  priceUnit: PriceUnit;
  quantity: number;
  imageUrl?: string | null;
};

/** What `/catalog/main-services/:id` answers: the service and its packages. */
export type CatalogMainServiceDetail = Omit<
  CatalogMainService,
  'subServiceCount' | 'startsFrom' | 'isPopular' | 'shortDescription'
> & {
  services: CatalogSubServiceCard[];
  included: string[];
  excluded: string[];
  /** Never empty: the standard three steps stand in. */
  howToOrder: string[];
  faqs: CatalogFaq[];
  details?: string | null;
};

/** Anything made before the two kinds existed is Home & Field. */
export const kindOf = (entry: { kind?: ServiceKind | null }): ServiceKind => entry.kind ?? 'HOME';
