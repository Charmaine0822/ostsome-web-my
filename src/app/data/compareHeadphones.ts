// ─── GADGET COMPARE: HEADPHONES ───────────────────────────────────────────
// Specs used on the compare page (/compare/headphones). Prices, photos and
// stock come LIVE from Shopify; only the specs below are typed by hand.
//
// Each entry is matched to a Shopify product by its title (`match`).
// Leave a value as null when you are not sure: the page shows "Not listed"
// instead of guessing. To add a new model, copy an entry and change it.

export type HeadphoneType = 'over-ear' | 'earbuds' | 'open-ear' | 'wired';

export type HeadphoneSpec = {
  match: RegExp;
  type: HeadphoneType;                 // which filter chip it appears under
  connection: 'Wireless' | 'Wired' | 'Wireless + wired';
  anc: string | false | null;          // e.g. 'Hybrid adaptive'; false = no noise cancelling
  battery: string | null;              // e.g. 'Up to 60 h'
  transparency: boolean | null;        // hear-through / ambient mode
  spatial: boolean | null;             // Dolby Atmos / spatial audio
  codec: string | null;                // best Bluetooth codec, or plug for wired
  water: string | null;                // e.g. 'IP54'
  impedance: string | null;            // wired only
  bestFor: string;
};

export const HEADPHONE_SPECS: HeadphoneSpec[] = [
  // ── Sennheiser over-ear wireless ──
  { match: /MOMENTUM 5 Wireless/i, type: 'over-ear', connection: 'Wireless + wired', anc: 'Hybrid adaptive (8 mics)', battery: 'Up to 57 h (ANC on)', transparency: true, spatial: true, codec: 'aptX Lossless, aptX Adaptive, AAC', water: null, impedance: null, bestFor: 'Movies, travel, all-rounder' },
  { match: /MOMENTUM 4 Wireless/i, type: 'over-ear', connection: 'Wireless + wired', anc: 'Hybrid adaptive', battery: 'Up to 60 h', transparency: true, spatial: false, codec: 'aptX Adaptive, AAC', water: null, impedance: null, bestFor: 'Long flights, everyday listening' },
  { match: /ACCENTUM Plus/i, type: 'over-ear', connection: 'Wireless + wired', anc: 'Hybrid', battery: 'Up to 50 h', transparency: true, spatial: false, codec: 'aptX Adaptive, aptX HD, AAC', water: null, impedance: null, bestFor: 'Daily commute, great value' },
  { match: /^(?!.*Plus)(?!.*True Wireless)(?!.*Open)(?!.*Clip).*ACCENTUM Wireless/i, type: 'over-ear', connection: 'Wireless + wired', anc: 'Hybrid', battery: 'Up to 50 h', transparency: null, spatial: false, codec: 'aptX HD, AAC', water: null, impedance: null, bestFor: 'First noise-cancelling headphones' },
  { match: /HDB 630/i, type: 'over-ear', connection: 'Wireless + wired', anc: 'Adaptive', battery: 'Up to 60 h', transparency: true, spatial: null, codec: 'aptX Lossless, aptX Adaptive', water: null, impedance: null, bestFor: 'Audiophile sound without the cable' },
  // ── Skullcandy over-ear ──
  { match: /Crusher.*ANC 2/i, type: 'over-ear', connection: 'Wireless', anc: 'Adjustable (4 mics)', battery: 'Up to 50 h (ANC on)', transparency: true, spatial: false, codec: null, water: null, impedance: null, bestFor: 'Bass lovers' },
  { match: /Crusher.*720/i, type: 'over-ear', connection: 'Wireless + wired', anc: false, battery: 'Up to 65 h', transparency: true, spatial: true, codec: null, water: null, impedance: null, bestFor: 'Bass you can feel' },

  // ── True wireless earbuds ──
  { match: /MOMENTUM True Wireless 5/i, type: 'earbuds', connection: 'Wireless', anc: 'Hybrid adaptive', battery: 'Up to 40 h with case (6 h ANC on)', transparency: true, spatial: true, codec: 'aptX Lossless, aptX Adaptive, AAC', water: 'IP54', impedance: null, bestFor: 'Best sound in a small size' },
  { match: /MOMENTUM True Wireless 4/i, type: 'earbuds', connection: 'Wireless', anc: 'Hybrid adaptive', battery: 'Up to 30 h with case (7 h ANC on)', transparency: true, spatial: false, codec: 'aptX Lossless, aptX Adaptive, AAC', water: 'IP54', impedance: null, bestFor: 'Commute and calls' },
  { match: /ACCENTUM True Wireless/i, type: 'earbuds', connection: 'Wireless', anc: 'Hybrid', battery: 'Up to 28 h with case (8 h buds)', transparency: true, spatial: false, codec: 'aptX, AAC', water: 'IP54', impedance: null, bestFor: 'Everyday noise cancelling' },
  { match: /Sesh.*ANC/i, type: 'earbuds', connection: 'Wireless', anc: 'Adjustable (4 mics)', battery: 'Up to 48 h with case (12 h buds)', transparency: true, spatial: false, codec: null, water: 'IP67', impedance: null, bestFor: 'Noise cancelling on a budget' },
  { match: /Dime.*3\b/i, type: 'earbuds', connection: 'Wireless', anc: false, battery: 'Up to 20 h with case (8 h buds)', transparency: true, spatial: false, codec: null, water: 'IPX4', impedance: null, bestFor: 'Small, light, pocket-friendly' },
  { match: /Dime.*Evo/i, type: 'earbuds', connection: 'Wireless', anc: false, battery: 'Up to 36 h with case (8 h buds)', transparency: true, spatial: false, codec: null, water: 'IPX4', impedance: null, bestFor: 'Small, light, pocket-friendly' },
  { match: /Dime.*360/i, type: 'earbuds', connection: 'Wireless', anc: false, battery: 'Up to 28 h with case (8 h buds)', transparency: null, spatial: false, codec: null, water: null, impedance: null, bestFor: 'Small, light, pocket-friendly' },
  { match: /Smokin.*360/i, type: 'earbuds', connection: 'Wireless', anc: false, battery: 'Up to 20 h with case (7 h buds)', transparency: null, spatial: false, codec: null, water: null, impedance: null, bestFor: 'Easy everyday earbuds' },
  { match: /^(?!.*360)(?!.*Pea).*Smokin.*Buds/i, type: 'earbuds', connection: 'Wireless', anc: false, battery: 'Up to 20 h with case (8 h buds)', transparency: null, spatial: false, codec: null, water: 'IPX4', impedance: null, bestFor: 'Easy everyday earbuds' },
  { match: /Push.*Play Active/i, type: 'earbuds', connection: 'Wireless', anc: false, battery: 'Up to 34 h with case (7 h buds)', transparency: null, spatial: false, codec: null, water: 'IP67', impedance: null, bestFor: 'Workouts' },

  // ── Open-ear ──
  { match: /Push.*540 Open/i, type: 'open-ear', connection: 'Wireless', anc: false, battery: 'Up to 42 h with case (10 h buds)', transparency: null, spatial: false, codec: null, water: 'IP44', impedance: null, bestFor: 'Runs and rides, staying aware' },
  { match: /ACCENTUM Open/i, type: 'open-ear', connection: 'Wireless', anc: false, battery: 'Up to 28 h with case (6 h buds)', transparency: null, spatial: false, codec: 'AAC', water: 'IPX4', impedance: null, bestFor: 'Light, all-day comfort' },
  { match: /ACCENTUM Clip/i, type: 'open-ear', connection: 'Wireless', anc: false, battery: 'Up to 36 h with case (9 h buds)', transparency: null, spatial: false, codec: 'LDAC, AAC', water: 'IP54', impedance: null, bestFor: 'Clip-on comfort' },
  { match: /Cleer.*ARC 3.*Sport/i, type: 'open-ear', connection: 'Wireless', anc: false, battery: 'Sport: 10 h buds · Sport Pro: 40 h with case', transparency: null, spatial: true, codec: 'aptX Adaptive', water: 'IPX7', impedance: null, bestFor: 'Sports and workouts' },
  { match: /Cleer.*ARC 3(?!.*Sport)/i, type: 'open-ear', connection: 'Wireless', anc: false, battery: 'Music: 50 h with case (10 h buds) · Pro: 8 h buds', transparency: null, spatial: true, codec: 'aptX Adaptive, aptX Lossless, LDAC, AAC', water: 'IPX7', impedance: null, bestFor: 'Music, staying aware' },
  { match: /BUTTONS.*Clip/i, type: 'open-ear', connection: 'Wireless', anc: false, battery: null, transparency: null, spatial: null, codec: null, water: 'IP54', impedance: null, bestFor: 'Stylish clip-on, all-day wear' },

  // ── Wired / audiophile ──
  { match: /HD 800 ?S/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '6.3 mm + 4.4 mm balanced', water: null, impedance: '300 Ω (amp recommended)', bestFor: 'Reference listening, widest soundstage' },
  { match: /HD 660 ?S2/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '6.3 mm + 4.4 mm balanced', water: null, impedance: '300 Ω (amp recommended)', bestFor: 'Warm, detailed home listening' },
  { match: /HD 650/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '6.3 mm', water: null, impedance: '300 Ω (amp recommended)', bestFor: 'Classic warm audiophile sound' },
  { match: /HD 600\b/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '6.3 mm', water: null, impedance: '300 Ω (amp recommended)', bestFor: 'Natural, neutral sound' },
  { match: /HD 620 ?S/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm + 6.3 mm adapter', water: null, impedance: '150 Ω', bestFor: 'Closed-back, keeps sound in' },
  { match: /HD 560 ?S/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '6.3 mm + 3.5 mm adapter', water: null, impedance: '120 Ω', bestFor: 'First audiophile headphones' },
  { match: /HD 550/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm + 6.3 mm adapter', water: null, impedance: '150 Ω', bestFor: 'Open, spacious sound' },
  { match: /HD 505/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm + 6.3 mm adapter', water: null, impedance: '120 Ω', bestFor: 'Open-back sound, easy to drive' },
  { match: /HD 400 ?S/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm', water: null, impedance: null, bestFor: 'Simple, foldable, on a budget' },
  { match: /IE 900/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm, 2.5 mm + 4.4 mm balanced', water: null, impedance: '18 Ω', bestFor: 'Flagship in-ear detail' },
  { match: /IE 600/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm + 4.4 mm balanced', water: null, impedance: '18 Ω', bestFor: 'Lively in-ear audiophile sound' },
  { match: /IE 200/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm', water: null, impedance: '18 Ω', bestFor: 'Audiophile sound on a budget' },
  { match: /CX 80 ?U/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: 'USB-C', water: null, impedance: null, bestFor: 'Phones without a headphone jack' },
  { match: /CX 80 ?S/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm', water: null, impedance: null, bestFor: 'Simple wired earbuds with mic' },
  { match: /Jib/i, type: 'wired', connection: 'Wired', anc: false, battery: null, transparency: false, spatial: false, codec: '3.5 mm', water: null, impedance: null, bestFor: 'Spare everyday earbuds' },
];

export const HEADPHONE_TYPE_LABEL: Record<HeadphoneType, string> = {
  'over-ear': 'Over-ear',
  earbuds: 'Earbuds',
  'open-ear': 'Open-ear',
  wired: 'Audiophile & wired',
};

export function findHeadphoneSpec(title: string): HeadphoneSpec | null {
  return HEADPHONE_SPECS.find(s => s.match.test(title)) ?? null;
}
