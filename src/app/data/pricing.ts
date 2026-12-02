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
// No prices are hardcoded here. A product's FOST member price is either:
//   1. the value of its Shopify metafield `custom.member_price`, if set
//      (Shopify Admin → product → Metafields → "Member price"), or
//   2. the standard 5% off, if that metafield is empty.
// Use (1) when a product has its own member discount in Shopify (e.g. a
// discount code), so the site shows the same price the customer will pay.
// To change or end it, edit or clear the metafield in Shopify — no code
// change or redeploy needed.
//
// The metafield values are loaded from Shopify (useProducts.ts and the
// product page) and kept here, so every component that shows a price
// reads the same number.
const memberPriceRegistry = new Map<string, number>();

function parseMetafieldPrice(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  let n = NaN;
  try {
    const parsed = JSON.parse(value);
    // "money" type metafields come as {"amount":"369.00","currency_code":"SGD"}
    n = typeof parsed === 'object' && parsed !== null ? parseFloat(parsed.amount) : parseFloat(String(parsed));
  } catch {
    n = parseFloat(value);
  }
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function setMemberPriceFromShopify(handle: string, metafieldValue: string | null | undefined): void {
  const price = parseMetafieldPrice(metafieldValue);
  if (price !== undefined) memberPriceRegistry.set(handle, price);
  else memberPriceRegistry.delete(handle);
}

// Hardcoded member prices. Matched by keywords in the product handle, so
// a small handle difference in Shopify doesn't break it. These win over
// the metafield. Delete the entry when the discount ends.
const HARDCODED_MEMBER_PRICES: { keywords: string[]; price: number }[] = [
  // TDM. Neo 2-in-1 Wireless Bluetooth Headphones & Portable Speaker (Pre-Order)
  // SRP SGD 419 → member price SGD 369 (discount code in Shopify)
  { keywords: ['tdm', 'neo'], price: 369 },
];

export function getMemberPriceOverride(handle: string): number | undefined {
  const h = handle.toLowerCase();
  const hardcoded = HARDCODED_MEMBER_PRICES.find(o => o.keywords.every(k => h.includes(k)));
  return hardcoded?.price ?? memberPriceRegistry.get(handle);
}

export function getMemberPrice(handle: string, price: number): number {
  return getMemberPriceOverride(handle) ?? getFostPrice(price);
}

// Guests are shown member prices too (as a sign-up hook, same as the MY
// site); checkout itself requires signing up / logging in, so the price a
// customer sees is always the member price they actually pay.
export const SHOW_MEMBER_PRICE_TO_GUESTS = true;