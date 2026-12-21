// Red light guide (/guides/red-light-therapy).
// Products are matched by Shopify handle (price, photo, stock stay live).
// Every claim here comes from the product listings on the store. Keep the
// tone honest: no promises, results are what Therabody reports.

export type WellnessItem = { key: string; handle: string; short: string; why: string };

export const WELLNESS_ITEMS: WellnessItem[] = [
  { key: 'maskglo', handle: 'therabody-theraface-mask-glo-cordless-led-skincare-mask-with-relaxing-massage', short: 'TheraFace Mask Glo', why: '504 LEDs for the whole face: Red, Red + Infrared and Blue light, a 12-minute session, cordless, with a gentle scalp massage.' },
  { key: 'neck', handle: 'therabody-theraface-neck-chest-led', short: 'TheraFace Neck & Chest LED', why: '288 LEDs for neck, chest and jawline: Red and Red + Infrared light in a 9-minute session, with heated massage at the back of the neck.' },
  { key: 'set', handle: 'therabody-theraface-glow-depuff-set-mask-glo-depuffing-wand', short: 'Glow & Depuff Set', why: 'Mask Glo plus the Depuffing Wand in one box, for a full face routine.' },
  { key: 'wand', handle: 'theraface-depuffing-wand', short: 'TheraFace Depuffing Wand', why: 'Not a light device: hot and cold settings for puffy under-eyes. A good partner to the mask.' },
  { key: 'thermneck', handle: 'therabody-thermneck-upper-back', short: 'ThermNeck & Upper Back', why: 'For tight neck and shoulders: percussion, kneading, infrared heat and 12 near-infrared LEDs.' },
];

export const wellnessByKey = (k: string) => WELLNESS_ITEMS.find(i => i.key === k)!;

// The three kinds of light, as Therabody describes them on Mask Glo.
export const LIGHTS: { key: string; name: string; nm: string; color: string; glow: string; what: string; inWhich: string[] }[] = [
  { key: 'red', name: 'Red light', nm: '633 nm', color: '#E2382B', glow: 'rgba(226,56,43,0.35)', what: 'Used for the look of fine lines, wrinkles and dark spots.', inWhich: ['maskglo', 'neck'] },
  { key: 'redir', name: 'Red + Infrared', nm: '633 + 830 nm', color: '#9E1B32', glow: 'rgba(158,27,50,0.35)', what: 'Near-infrared goes with red light to support collagen and firmer-looking skin.', inWhich: ['maskglo', 'neck'] },
  { key: 'blue', name: 'Blue light', nm: '415 nm', color: '#2F6FE4', glow: 'rgba(47,111,228,0.35)', what: 'Used for blemishes: it targets the bacteria that cause breakouts.', inWhich: ['maskglo'] },
];

// "What would you like to work on?" picker
export const GOALS: { key: string; label: string; light: string; items: string[]; note: string }[] = [
  { key: 'lines', label: 'Fine lines', light: 'Red light', items: ['maskglo'], note: 'Mask Glo runs 4 minutes of red light inside its 12-minute session.' },
  { key: 'firm', label: 'Firmer skin', light: 'Red + Infrared', items: ['maskglo', 'neck'], note: 'Both devices have a Red + Infrared mode. Use them together for face, neck and chest.' },
  { key: 'blemish', label: 'Breakouts', light: 'Blue light', items: ['maskglo'], note: 'Only Mask Glo has blue light. You can run a 4-minute blue session on its own.' },
  { key: 'neck', label: 'Neck & chest', light: 'Red + Infrared', items: ['neck'], note: 'The areas most routines forget. 9 minutes, hands-free.' },
  { key: 'puffy', label: 'Puffy eyes', light: 'Hot & cold (no light)', items: ['wand', 'set'], note: 'Puffiness is better handled by cold. The Glow & Depuff Set gives you both.' },
  { key: 'tension', label: 'Tight shoulders', light: 'Near-infrared + heat', items: ['thermneck'], note: 'This one is about muscles, not skin.' },
];

export const MYTHS: { claim: string; truth: string }[] = [
  { claim: '"You\'ll see results overnight."', truth: "Therabody's own studies ran for 12 weeks with one session a day. Think of it like going to the gym, not a filter." },
  { claim: '"More time under the light is better."', truth: 'The sessions are short on purpose: 12 minutes for Mask Glo, 9 for Neck & Chest. Sticking to it daily matters more than doing longer sessions.' },
  { claim: '"It replaces your skincare."', truth: 'It sits alongside cleanser, moisturiser and sunscreen. It does not replace them.' },
  { claim: '"It\'s a medical treatment."', truth: "These are beauty and wellness devices. For a skin condition, see a doctor or dermatologist." },
];

export const COMPARE_ROWS: { label: string; values: [string, string, string] }[] = [
  { label: 'Covers', values: ['Face', 'Neck, chest, jawline', 'Face + under-eyes'] },
  { label: 'LEDs', values: ['504', '288', '504 (mask)'] },
  { label: 'Light modes', values: ['Red, Red + IR, Blue', 'Red, Red + IR', 'Red, Red + IR, Blue'] },
  { label: 'Session', values: ['12 min', '9 min', '12 min + wand'] },
  { label: 'Extra', values: ['Scalp massage', 'Heated neck massage', 'Hot & cold wand'] },
];
export const COMPARE_KEYS: [string, string, string] = ['maskglo', 'neck', 'set'];

export const ROUTINE: { time: string; title: string; body: string; items: string[] }[] = [
  { time: 'Morning · 2 min', title: 'Wake up the eyes', body: 'Cold setting on the Depuffing Wand under the eyes, before moisturiser.', items: ['wand'] },
  { time: 'Evening · 12 min', title: 'Mask on, phone down', body: 'Clean, dry skin. Put on Mask Glo, press start and let it run through all three lights.', items: ['maskglo'] },
  { time: 'Same session · 9 min', title: "Don't forget the neck", body: 'Therabody designed Neck & Chest LED to be worn with the mask, so face, neck and chest are done together.', items: ['neck'] },
];
