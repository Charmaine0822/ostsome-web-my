// src/app/data/seasonOffClearance.ts
//
// Products for the "Season Off Clearance" menu page (/season-off-clearance).
// srp = live price of the brand-new product (struck-through);
// promo = live Shopify price of the Box Damaged / Demo listing.
// To add one, append an entry with the Shopify handle, SRP and clearance price, e.g.
//
//   { handle: 'some-product-handle', name: 'Some Product', label: 'Season Off', srp: 299, promo: 199 },
//
// The page shows a "coming soon" state while the list is empty.
//
// Every product listed here is EXCLUDED from the FOST member 5% discount
// (see isFostExcluded in pricing.ts). The same products must also be tagged
// `no-fost` in Shopify so the FOST5 automatic discount skips them at checkout.
import type { CampaignDeal } from './campaignDeals';

export const SEASON_OFF_CLEARANCE_DEALS: CampaignDeal[] = [
  {
    handle: 'demo-skullcandy-push-720-open-ear-true-wireless-earbuds-with-ip67-waterproof-dustproof',
    name: '[DEMO] Skullcandy Push 720 Open Ear True Wireless Earbuds',
    label: 'Season Off',
    srp: 179,
    promo: 150,
  },
  {
    handle: 'box-damaged-7-days-warranty-ie-900-audiophile-in-ear-monitor-earbuds',
    name: '[Box Damaged | 7 Days Warranty] IE 900 Audiophile In-ear Monitor Earbuds',
    label: 'Season Off',
    srp: 5999,
    promo: 2794,
  },
  {
    handle: 'box-damaged-7-days-warranty-sennheiser-momentum-5-wireless-noise-canceling-headphones',
    name: '[Box Damaged | 7 Days Warranty] Sennheiser MOMENTUM 5 Wireless Noise-Canceling Headphones',
    label: 'Season Off',
    srp: 1999,
    promo: 1284,
  },
  {
    handle: 'box-damaged-7-days-warranty-sennheiser-hdb-630-wireless-audiophile-headphones',
    name: '[Box Damaged | 7 Days Warranty] Sennheiser HDB 630 Wireless Audiophile Headphones',
    label: 'Season Off',
    srp: 2499,
    promo: 1649,
  },
  {
    handle: 'box-damaged-7-days-warranty-ie-600-audiophile-in-ear-monitor-earbuds',
    name: '[Box Damaged | 7 Days Warranty] IE 600 Audiophile In-ear Monitor Earbuds',
    label: 'Season Off',
    srp: 3999,
    promo: 2224,
  },
  {
    handle: 'box-damaged-7-days-warranty-sennheiser-accentum-open-true-wireless-earbuds',
    name: '[Box Damaged | 7 Days Warranty] Sennheiser ACCENTUM Open True Wireless Earbuds',
    label: 'Season Off',
    srp: 499,
    promo: 267, // Sakura (lowest in-stock variant); Black (Box Damaged) is RM321
  },
  {
    handle: 'clearance-7-days-warranty-sennheiser-ie-200-earphones',
    name: '[CLEARANCE | 7 Days Warranty] Sennheiser IE 200 Earphones',
    label: 'Season Off',
    srp: 599,
    promo: 508,
  },
];
