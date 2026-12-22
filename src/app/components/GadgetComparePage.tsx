import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Search, X, Check, Plus, MessageCircle } from 'lucide-react';
import type { Product } from '../data/products';
import { useProducts } from '../hooks/useProducts';
import { usePriceFor, rm } from './home/shared';
import { warrantyYears } from '../data/warrantyCoverage';
import { waLink } from '../data/homeContent';
import {
  findHeadphoneSpec, HEADPHONE_TYPE_LABEL, type HeadphoneSpec, type HeadphoneType,
} from '../data/compareHeadphones';

// Gadget Compare: customers pick up to 3 headphones and compare them side by
// side. Specs come from data/compareHeadphones.ts; price, photo and stock are
// live from Shopify.

type Item = { product: Product; spec: HeadphoneSpec };

// Suggested first comparison for each type (matched by title, in this order).
const DEFAULT_PICKS: Record<HeadphoneType, RegExp[]> = {
  'over-ear': [/MOMENTUM 5 Wireless/i, /MOMENTUM 4 Wireless Noise/i, /ACCENTUM Plus/i],
  earbuds: [/MOMENTUM True Wireless 5/i, /MOMENTUM True Wireless 4/i, /ACCENTUM True Wireless/i],
  'open-ear': [/ACCENTUM Open/i, /Push.*540/i, /Cleer.*ARC 3/i],
  wired: [/HD 560 ?S/i, /HD 600\b/i, /HD 660 ?S2/i],
};

type Row = { label: string; get: (s: HeadphoneSpec, p: Product) => string | boolean | null };

const yes = (v: boolean | null) => v;

export function GadgetComparePage({ onBack, onSelectProduct }: { onBack: () => void; onSelectProduct: (p: Product) => void }) {
  const { products, loading } = useProducts();
  const priceFor = usePriceFor();

  // Every headphone we have specs for (Now or Never listings are left out so
  // each model appears once).
  const items: Item[] = useMemo(() => products
    .filter(p => !p.condition)
    .map(p => ({ product: p, spec: findHeadphoneSpec(p.title) }))
    .filter((x): x is Item => Boolean(x.spec)), [products]);

  const [type, setType] = useState<HeadphoneType>('over-ear');
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null]);
  const [diffOnly, setDiffOnly] = useState(false);

  const ofType = items.filter(i => i.spec.type === type);

  // Fill the three slots with suggested picks whenever the type changes.
  useEffect(() => {
    if (!items.length) return;
    const pool = items.filter(i => i.spec.type === type);
    const picks: string[] = [];
    for (const re of DEFAULT_PICKS[type]) {
      const hit = pool.find(i => re.test(i.product.title) && !picks.includes(i.product.handle));
      if (hit) picks.push(hit.product.handle);
    }
    for (const i of [...pool].sort((a, b) => Number(!a.product.availableForSale) - Number(!b.product.availableForSale))) {
      if (picks.length >= 3) break;
      if (!picks.includes(i.product.handle)) picks.push(i.product.handle);
    }
    setSlots([picks[0] ?? null, picks[1] ?? null, picks[2] ?? null]);
  }, [type, items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = slots.map(h => items.find(i => i.product.handle === h) ?? null);
  const filled = chosen.filter(Boolean) as Item[];

  const rows: Row[] = [
    { label: 'Type', get: s => HEADPHONE_TYPE_LABEL[s.type] },
    { label: 'Connection', get: s => s.connection },
    { label: 'Noise cancelling', get: s => (s.anc === false ? false : s.anc) },
    { label: 'Battery', get: s => (s.connection === 'Wired' ? 'No battery needed' : s.battery) },
    { label: 'Hear your surroundings', get: s => (s.type === 'open-ear' ? 'Always (open design)' : s.connection === 'Wired' ? false : yes(s.transparency)) },
    { label: 'Dolby Atmos / spatial', get: s => yes(s.spatial) },
    { label: type === 'wired' ? 'Plug' : 'Bluetooth codecs', get: s => s.codec },
    { label: 'Water resistance', get: s => (s.connection === 'Wired' && !s.water ? false : s.water) },
    ...(type === 'wired' ? [{ label: 'Impedance', get: (s: HeadphoneSpec) => s.impedance } as Row] : []),
    { label: 'Warranty', get: (_s, p) => `${warrantyYears(p)} yr + 3 mo (FOST)` },
    { label: 'Best for', get: s => s.bestFor },
  ];

  const show = (v: string | boolean | null) => (v === null ? 'Not listed' : v === true ? '✓' : v === false ? '–' : v);
  const differs = (row: Row) => new Set(filled.map(i => String(show(row.get(i.spec, i.product))))).size > 1;
  const visibleRows = rows.filter(r => !diffOnly || filled.length < 2 || differs(r));

  const setSlot = (idx: number, handle: string | null) => setSlots(s => s.map((h, i) => (i === idx ? handle : h)));

  return (
    <section className="bg-[#F6F2EC] min-h-screen py-8 md:py-12">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <button onClick={onBack} className="inline-flex items-center gap-1 text-[13px] text-neutral-500 hover:text-[#F16C10] mb-6">
          <ChevronLeft size={15} /> Back
        </button>

        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">Headphone compare</p>
        <h1 className="mt-2 text-[28px] md:text-[38px] font-bold tracking-tight text-[#161616] leading-tight">Which headphones are right for you?</h1>
        <p className="mt-2 text-[15px] text-neutral-600">Pick up to 3 and see the differences side by side.</p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {(Object.keys(HEADPHONE_TYPE_LABEL) as HeadphoneType[]).map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-full px-4 py-2 text-[13px] border transition-colors ${
                type === t ? 'bg-[#161616] text-white border-[#161616]' : 'bg-white text-[#161616] border-[#d9d1c6] hover:border-[#161616]'
              }`}
            >
              {HEADPHONE_TYPE_LABEL[t]}
              <span className={`ml-1.5 text-[11px] ${type === t ? 'text-white/60' : 'text-neutral-400'}`}>{items.filter(i => i.spec.type === t).length}</span>
            </button>
          ))}
          <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#161616] select-none">
            <span
              role="switch"
              aria-checked={diffOnly}
              tabIndex={0}
              onClick={() => setDiffOnly(v => !v)}
              onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setDiffOnly(v => !v); } }}
              className={`relative h-5 w-9 rounded-full transition-colors ${diffOnly ? 'bg-[#F16C10]' : 'bg-neutral-300'}`}
            >
              <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${diffOnly ? 'left-[18px]' : 'left-0.5'}`} />
            </span>
            Show differences only
          </label>
        </div>

        <div className="mt-5 rounded-3xl bg-white overflow-x-auto md:overflow-visible">
          {loading && !items.length ? (
            <div className="flex justify-center py-24"><div className="w-8 h-8 border-4 border-[#F16C10] border-t-transparent rounded-full animate-spin" /></div>
          ) : (
            <table className="w-full min-w-[720px] table-fixed border-collapse text-[13.5px] text-[#161616]">
              <colgroup><col className="w-[19%]" /><col /><col /><col /></colgroup>
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-white" />
                  {chosen.map((it, idx) => (
                    <th key={idx} className="p-3 md:p-4 align-top text-left font-normal">
                      <ProductPicker
                        options={ofType}
                        excluded={slots.filter((h, i) => h && i !== idx) as string[]}
                        onPick={h => setSlot(idx, h)}
                      />
                      {it ? (
                        <div className="relative mt-3">
                          <button
                            onClick={() => setSlot(idx, null)}
                            aria-label={`Remove ${it.product.title}`}
                            className="absolute right-1.5 top-1.5 z-10 rounded-full bg-white/90 p-1 text-neutral-500 hover:text-[#161616]"
                          >
                            <X size={14} />
                          </button>
                          <button onClick={() => onSelectProduct(it.product)} className="block w-full text-left group">
                            <div className="aspect-[4/3] rounded-2xl bg-[#F6F2EC] overflow-hidden">
                              {it.product.images[0] && (
                                <img src={it.product.images[0]} alt={it.product.title} className="h-full w-full object-contain p-3 group-hover:scale-105 transition-transform duration-500" />
                              )}
                            </div>
                            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{it.product.vendor}</p>
                            <p className="mt-0.5 font-bold leading-snug line-clamp-2 group-hover:text-[#F16C10]">{it.product.title}</p>
                          </button>
                          <PriceLine product={it.product} priceFor={priceFor} />
                        </div>
                      ) : (
                        <div className="mt-3 flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-[#d9d1c6] text-neutral-400">
                          <Plus size={20} />
                          <span className="text-[12px]">Add a headphone to compare</span>
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map(row => {
                  const diff = filled.length > 1 && differs(row);
                  return (
                    <tr key={row.label} className={`border-t border-[#f0ebe4] ${diff ? 'bg-[#FFF6EE]' : ''}`}>
                      <td className={`sticky left-0 z-10 px-4 py-3 text-neutral-500 ${diff ? 'bg-[#FFF6EE]' : 'bg-white'}`}>{row.label}</td>
                      {chosen.map((it, idx) => {
                        const v = it ? row.get(it.spec, it.product) : undefined;
                        return (
                          <td key={idx} className={`px-4 py-3 align-top ${v === null ? 'text-neutral-400 text-[12px]' : v === false ? 'text-neutral-300' : ''}`}>
                            {it === null ? '' : v === true ? <Check size={16} className="text-[#161616]" /> : show(v as string | boolean | null)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                <tr className="border-t border-[#f0ebe4]">
                  <td className="sticky left-0 z-10 bg-white" />
                  {chosen.map((it, idx) => (
                    <td key={idx} className="px-4 py-4">
                      {it && (it.product.availableForSale ? (
                        <button onClick={() => onSelectProduct(it.product)} className="w-full rounded-full bg-[#F16C10] py-2.5 text-[13px] font-semibold text-white hover:bg-[#d65f0e]">
                          View &amp; buy
                        </button>
                      ) : (
                        <a
                          href={waLink(`Hi, I'm interested in the ${it.product.title}. When will it be back in stock?`)}
                          target="_blank" rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#161616] py-2.5 text-[13px] font-semibold text-[#161616] hover:bg-[#161616] hover:text-white"
                        >
                          <MessageCircle size={14} /> Sold out · Ask us
                        </a>
                      ))}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
        <p className="mt-3 text-[12px] text-neutral-500">
          Shaded rows show where they differ. "Not listed" means we haven't confirmed that detail yet. Not sure which to pick?{' '}
          <a href={waLink("Hi, can you help me choose the right headphones?")} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#161616] underline underline-offset-2">Ask us on WhatsApp</a>.
        </p>
      </div>
    </section>
  );
}

function PriceLine({ product, priceFor }: { product: Product; priceFor: ReturnType<typeof usePriceFor> }) {
  const p = priceFor(product);
  return (
    <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
      <span className="font-bold text-[#F16C10]">{rm(p.price)}</span>
      {p.was && <span className="text-[11px] text-neutral-400 line-through">{rm(p.was)}</span>}
      {!product.availableForSale && <span className="text-[11px] font-semibold text-neutral-500">· Sold out</span>}
    </div>
  );
}

function ProductPicker({ options, excluded, onPick }: { options: Item[]; excluded: string[]; onPick: (handle: string) => void }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const list = options
    .filter(o => !excluded.includes(o.product.handle))
    .filter(o => !q.trim() || `${o.product.vendor} ${o.product.title}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div ref={boxRef} className="relative">
      <div className="flex items-center gap-2 rounded-full border border-[#e4ddd3] bg-white px-3 py-2 focus-within:border-[#161616]">
        <Search size={14} className="text-neutral-400 shrink-0" />
        <input
          value={q}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Compare with…"
          className="w-full min-w-0 bg-transparent text-[13px] outline-none placeholder:text-neutral-400"
        />
      </div>
      {open && (
        <div className="mt-1 max-h-72 overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-xl md:absolute md:left-0 md:right-0 md:top-full md:z-30">
          {list.length === 0 ? (
            <p className="px-3 py-2 text-[12px] text-neutral-500">No match in this type. Try another type above.</p>
          ) : list.map(o => (
            <button
              key={o.product.handle}
              onClick={() => { onPick(o.product.handle); setQ(''); setOpen(false); }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-[#F6F2EC]"
            >
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-[#F6F2EC]">
                {o.product.images[0] && <img src={o.product.images[0]} alt="" className="h-full w-full object-contain p-0.5" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-semibold text-[#161616]">{o.product.title}</span>
                <span className="block text-[11px] text-neutral-500">{o.product.vendor}{!o.product.availableForSale && ' · Sold out'}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
