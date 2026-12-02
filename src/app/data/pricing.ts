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

export function getFostPrice(price: number): number {
  return Math.round(price * (1 - FOST_DISCOUNT_RATE) * 100) / 100;
}

// ─── MEMBER PRICE ───────────────────────────────────────────────────────
// Single entry point for the FOST member price shown on-site (standard 5%).
// Product-specific discount codes set in Shopify Admin are NOT visible to
// the website (the Storefront API can't read discount codes), so they only
// show up at Shopify checkout. No prices are hardcoded here on purpose.
export function getMemberPriceOverride(_handle: string): number | undefined {
  return undefined;
}

export function getMemberPrice(_handle: string, price: number): number {
  return getFostPrice(price);
}

// Guests are shown member prices too (as a sign-up hook, same as the MY
// site); checkout itself requires signing up / logging in, so the price a
// customer sees is always the member price they actually pay.
export const SHOW_MEMBER_PRICE_TO_GUESTS = true;