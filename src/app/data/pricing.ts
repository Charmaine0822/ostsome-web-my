// ─── FOST MEMBER PRICING ──────────────────────────────────────────────────────
// FOST members (anyone logged in) get an extra 5% off every product, stacked
// on top of any existing sale/discount price.

export const FOST_DISCOUNT_RATE = 0.05; // 5%

// IMPORTANT: this must match the code of an active discount in Shopify Admin
// (Discounts → Create discount → Percentage → 5% off → Applies to: All products
// → Discount code: FOST5). Without that discount code existing in Shopify, the
// price shown on-site will be 5% lower than what Shopify actually charges at
// checkout. See note in CartContext.tsx for how this gets applied automatically.
export const FOST_DISCOUNT_CODE = 'FOST5';

// Products the site should never show a FOST 5% price for. Currently EMPTY on
// purpose: FOST5 in Shopify is an "Amount off order" discount (so it can stack
// with product-specific KOL codes), and order discounts can't exclude
// individual products — so Season Off Clearance items DO get the 5% at
// checkout, and the site shows it too. Only add handles here if Shopify is
// changed so FOST5 really skips them, otherwise site and checkout disagree.
const FOST_EXCLUDED_HANDLES = new Set<string>([]);

export function isFostExcluded(handle: string): boolean {
  return FOST_EXCLUDED_HANDLES.has(handle);
}

export function getFostPrice(price: number): number {
  return Math.round(price * (1 - FOST_DISCOUNT_RATE) * 100) / 100;
}