// File: server/src/utils/pricing.js
// What each package size costs, in KOBO (100 kobo = 1 naira). Only the server ever sets prices.
// Distance-based pricing comes later, once addresses have coordinates.

export const PRICE_KOBO = {
  SMALL: 150000, // ₦1,500
  MEDIUM: 250000, // ₦2,500
  LARGE: 400000, // ₦4,000
  EXTRA_LARGE: 800000 // ₦8,000
};

export function priceForSize(size) {
  const price = PRICE_KOBO[size];

  // An unknown size must fail loudly. Never guess a price.
  if (price === undefined) throw new Error(`No price for package size "${size}"`);

  return price;
}