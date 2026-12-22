// Clearance listings in Shopify carry a tag at the start of the title, e.g.
//   "[CLEARANCE | 7 Days Warranty] Sennheiser HD 660S2 ..."
//   "[BOX DAMAGED | 7 Days Warranty] Sennheiser MOMENTUM 5 ..."
//   "[DEMO] Skullcandy Push 720 ..."
// On the website the tag is removed from the title (cards, search, cart look
// clean). The product page still tells the customer the item's condition and
// its warranty, in a gentle note, so nobody is surprised after buying.

export type ProductCondition = 'demo' | 'box-damaged' | 'clearance';

export function parseConditionTitle(raw: string): { title: string; condition: ProductCondition | null; warrantyDays: number | null } {
  const m = raw.match(/^\s*\[([^\]]+)\]\s*/);
  if (!m) return { title: raw, condition: null, warrantyDays: null };
  const tag = m[1].toUpperCase();
  let condition: ProductCondition | null = null;
  if (tag.includes('DEMO')) condition = 'demo';
  else if (tag.includes('BOX DAMAGED')) condition = 'box-damaged';
  else if (tag.includes('CLEARANCE')) condition = 'clearance';
  if (!condition) return { title: raw, condition: null, warrantyDays: null };
  const days = tag.match(/(\d+)\s*DAYS?\s*WARRANTY/);
  return {
    title: raw.slice(m[0].length).trim(),
    condition,
    // Now or Never items come with a 7-day warranty unless the tag says otherwise.
    warrantyDays: days ? Number(days[1]) : 7,
  };
}

export const CONDITION_NOTE: Record<ProductCondition, string> = {
  'box-damaged': "The box has some damage from handling, which is why it's specially priced.",
  demo: 'This was used as a display unit, so it may show light signs of handling.',
  clearance: "One of our last few units, offered at a special price.",
};
