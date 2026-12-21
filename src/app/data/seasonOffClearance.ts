// src/app/data/seasonOffClearance.ts
//
// Products for the "Season Off Clearance" menu page (/season-off-clearance).
// srp = price of the brand-new product (shown struck-through) — update by hand.
// promo = fallback only: the page shows the LIVE Shopify price of the clearance
// listing, so you only need to change the price in Shopify.
// To add one, append an entry with the Shopify handle, SRP and clearance price, e.g.
//
//   { handle: 'some-product-handle', name: 'Some Product', label: 'Season Off', srp: 299, promo: 199 },
//
// The page shows a "coming soon" state while the list is empty.
//
// FOST5 (first-order 5%) still applies to these items, because it's an
// order-level discount in Shopify.
import type { CampaignDeal } from './campaignDeals';
import type { Product } from './products';

export const SEASON_OFF_CLEARANCE_DEALS: CampaignDeal[] = [
  {
    handle: 'demo-skullcandy-push-720-open-ear-true-wireless-earbuds-with-ip67-waterproof-dustproof',
    name: '[DEMO] Skullcandy Push 720 Open Ear True Wireless Earbuds with IP67 Waterproof & Dustproof',
    label: 'Season Off',
    srp: 499,
    promo: 150,
  },
  {
    handle: 'box-damaged-7-days-warranty-ie-900-audiophile-in-ear-monitor-earbuds',
    name: '[CLEARANCE | 7 Days Warranty] IE 900 Audiophile In-ear Monitor Earbuds',
    label: 'Season Off',
    srp: 5999,
    promo: 2794,
  },
  {
    handle: 'box-damaged-7-days-warranty-sennheiser-momentum-5-wireless-noise-canceling-headphones',
    name: '[BOX DAMAGED | 7 Days Warranty] SENNHEISER MOMENTUM 5 Wireless Noise-Canceling Headphones',
    label: 'Season Off',
    srp: 1999,
    promo: 1284,
  },
  {
    handle: 'box-damaged-7-days-warranty-sennheiser-hdb-630-wireless-audiophile-headphones',
    name: '[CLEARANCE | 7 Days Warranty] Sennheiser HDB 630 Wireless Audiophile Headphones',
    label: 'Season Off',
    srp: 2499,
    promo: 1649,
  },
  {
    handle: 'box-damaged-7-days-warranty-ie-600-audiophile-in-ear-monitor-earbuds',
    name: '[CLEARANCE | 7 Days Warranty] IE 600 Audiophile In-ear Monitor Earbuds',
    label: 'Season Off',
    srp: 3999,
    promo: 2224,
  },
  {
    handle: 'box-damaged-7-days-warranty-sennheiser-accentum-open-true-wireless-earbuds',
    name: '[CLEARANCE | 7 Days Warranty] Sennheiser ACCENTUM Open True Wireless Earbuds',
    label: 'Season Off',
    srp: 499,
    promo: 267, // variants priced differently: page shows the live in-stock price range
  },
  {
    handle: 'clearance-7-days-warranty-sennheiser-ie-200-earphones',
    name: '[CLEARANCE | 7 Days Warranty] Sennheiser IE 200 Earphones',
    label: 'Season Off',
    srp: 599,
    promo: 508,
  },
];

// Everything shown on the Now or Never page (and the homepage section):
// the deals above, plus EVERY Shopify listing whose title starts with a tag
// like [CLEARANCE | ...], [BOX DAMAGED | ...] or [DEMO], so a new listing
// shows up here automatically. For those, the struck-through price is the
// Shopify "Compare at" price if you set one; otherwise no old price is shown.
export function getNowOrNeverDeals(products: Product[]): { deal: CampaignDeal; product: Product }[] {
  const out: { deal: CampaignDeal; product: Product }[] = [];
  const seen = new Set<string>();
  for (const deal of SEASON_OFF_CLEARANCE_DEALS) {
    const product = products.find(p => p.handle === deal.handle);
    if (product && !seen.has(product.handle)) { out.push({ deal, product }); seen.add(product.handle); }
  }
  for (const product of products) {
    if (!product.condition || seen.has(product.handle)) continue;
    out.push({
      deal: { handle: product.handle, name: product.title, label: 'Season Off', srp: product.comparePrice ?? 0, promo: product.price },
      product,
    });
    seen.add(product.handle);
  }
  return out;
}
