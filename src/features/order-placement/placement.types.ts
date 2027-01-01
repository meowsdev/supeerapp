/** Where and when the work is done, and what the backend answers back. */

export type CartItemRequest = {
  variantId: string;
  quantity: number;
};

export type PlaceCartRequest = {
  categoryId: string;
  items: CartItemRequest[];
  /**
   * The partner whose page this cart was filled from (owner, 2027-01-01). Left out, the order is
   * offered to partners the usual way; given, it is theirs and they must offer every item in it.
   */
  partnerUserId?: string;
  /** Home & Field only: a digital order is delivered online and has no place. */
  districtId?: number;
  upazilaId?: number;
  addressDetail?: string;
  /** YYYY-MM-DD. */
  scheduledDate: string;
  /** "08:00 AM - 10:00 AM"; left out for a digital order, as the backend DTO has it. */
  timeSlot?: string;
  description?: string;
};

/**
 * The where-and-when half of every order form, the shape `useOrderPlaceFields`
 * hands over. A digital job fills in the day alone.
 */
export type OrderPlaceValues = {
  districtId?: number;
  upazilaId?: number;
  addressDetail?: string;
  scheduledDate: string;
  timeSlot?: string;
};

/**
 * A custom request: the problem in words against a main service, with no
 * price. The partner visits (or reads it, when it is digital) and sends a
 * price in the chat; the work goes ahead only once the client accepts it.
 */
export type PlaceCustomRequest = {
  categoryId: string;
  description: string;
  /**
   * The partner the client picked themselves, by their account id (owner, 2027-01-01). Left out, the
   * order is offered to partners the usual way; given, it is that partner's from the start.
   */
  partnerUserId?: string;
  /** Home & Field only: a digital request is delivered online and has no place. */
  districtId?: number;
  upazilaId?: number;
  addressDetail?: string;
  /** YYYY-MM-DD. The visit day, or a digital request's delivery deadline. */
  scheduledDate: string;
  /** "08:00 AM - 10:00 AM"; left out for a digital request. */
  timeSlot?: string;
};

export type PriceLine = {
  label: string;
  unitPrice: number;
  count: number;
  amount: number;
};

export type PriceQuote = {
  lines: PriceLine[];
  total: number;
};

export type PlacedOrder = {
  id: string;
  referenceCode: string;
};

export type DistrictOption = {
  id: number;
  name: string;
  bnName?: string | null;
};

export type UpazilaOption = {
  id: number;
  name: string;
  bnName?: string | null;
};

/** The words of the panel a client reads after confirming, as an admin wrote them. */
export type OrderConfirmNotice = {
  isOn: boolean;
  noticeTitle: string;
  noticeLead: string;
  points: string[];
  digitalPoints: string[];
  agreeLabel: string;
};

/**
 * A Partner's (or Specialist's) own order for a client of theirs, by phone
 * number: the same form an admin fills, less what only the office may send.
 * The service is typed by hand, because it is not in the catalog; the price
 * is optional, and left out the order waits for the price the worker sends
 * after the visit, exactly as a client's custom request does.
 */
export type PartnerOrderRequest = {
  /** E.164, as the backend's validator wants it: +8801712345678. */
  clientPhone: string;
  clientName?: string;
  mainServiceName: string;
  subServiceName: string;
  description?: string;
  /** Optional: the catalog main service it belongs to, so it opens in that chat tab. */
  categoryId?: string;
  /** Left out: the order waits for a price. */
  price?: number;
  districtId: number;
  upazilaId: number;
  addressDetail: string;
  /** YYYY-MM-DD. */
  scheduledDate: string;
  /** "08:00 AM - 10:00 AM". */
  timeSlot: string;
};
