// ─── WARRANTY LENGTH PER PRODUCT ──────────────────────────────────────────
// Standard warranty is 1 year. These get 2 years:
//   • every Satechi product
//   • the Sennheiser models listed below
// FOST members get +3 months on top (registered with the QR card).
// To add a model, add its name to TWO_YEAR_SENNHEISER_MODELS.

export const TWO_YEAR_SENNHEISER_MODELS = [
  'HDB 630',
  'AMBEO Soundbar Mini',
  'AMBEO Soundbar Max',
  'AMBEO Soundbar Plus',
  'AMBEO Sub',
  'IE 600',
  'IE 900',
  'HD 505',
  'HD 550',
  'HD 560S',
  'HD 600',
  'HD 620S',
  'HD 650',
  'HD 660S2',
  'HD 800S',
];

// "HD 560S" → matches "HD 560S", "HD560S", "HD 560 S", "HD-560S" (not "HD 5600").
const toPattern = (model: string) =>
  new RegExp(
    '\\b' + model.trim().split(/\s+/).join('').replace(/([A-Za-z]+)(\d+)([A-Za-z0-9]*)/, (_m, a, n, rest) =>
      `${a}[\\s-]*${n}${rest ? `\\s*${rest.split('').join('\\s*')}` : ''}`) + '(?![\\dA-Za-z])',
    'i',
  );

const MODEL_PATTERNS = TWO_YEAR_SENNHEISER_MODELS.map(m =>
  /\d/.test(m) ? toPattern(m) : new RegExp('\\b' + m.split(/\s+/).join('[\\s\\-|]+') + '\\b', 'i'),
);

export function warrantyYears(product: { vendor?: string; title?: string }): 1 | 2 {
  const vendor = (product.vendor || '').toLowerCase();
  if (vendor === 'satechi') return 2;
  if (vendor.includes('sennheiser') && MODEL_PATTERNS.some(re => re.test(product.title || ''))) return 2;
  return 1;
}

// Short line used in member/warranty texts.
export const TWO_YEAR_NOTE = 'Satechi and selected Sennheiser models: 2 years';
export const TWO_YEAR_SENNHEISER_LIST = TWO_YEAR_SENNHEISER_MODELS.join(', ');
