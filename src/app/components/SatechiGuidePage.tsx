import { useMemo, useState } from 'react';
import { ChevronLeft, Check, MessageCircle, Monitor, Laptop, Smartphone, Tablet, Plane, Sparkles, ArrowRight } from 'lucide-react';
import type { Product } from '../data/products';
import { useProducts } from '../hooks/useProducts';
import { usePriceFor, rm } from './home/shared';
import { waLink } from '../data/homeContent';
import {
  DEVICES, CHAPTERS, ADAPTER_TABLE, KITS, itemByKey, type DeviceKey, type GuideItem,
} from '../data/satechiGuide';

// Satechi setup guide: an article that shows how the products work together,
// plus a "What do you use?" kit builder. Prices, photos and stock are live.

const DEVICE_ICON: Record<DeviceKey, typeof Monitor> = {
  macmini: Monitor, macbook: Laptop, iphone: Smartphone, ipad: Tablet, travel: Plane,
};


export function SatechiGuidePage({ onBack, onSelectProduct }: { onBack: () => void; onSelectProduct: (p: Product) => void }) {
  const { products } = useProducts();
  const priceFor = usePriceFor();
  const byHandle = useMemo(() => {
    const m = new Map<string, Product>();
    products.forEach(p => m.set(p.handle, p));
    return m;
  }, [products]);
  const productOf = (it: GuideItem) => byHandle.get(it.handle);

  const [devices, setDevices] = useState<DeviceKey[]>(['macmini', 'iphone']);
  const toggle = (d: DeviceKey) => setDevices(cur => (cur.includes(d) ? cur.filter(x => x !== d) : [...cur, d]));
  const kitKeys = useMemo(() => {
    const keys: string[] = [];
    DEVICES.filter(d => devices.includes(d.key)).forEach(d => d.items.forEach(k => { if (!keys.includes(k)) keys.push(k); }));
    return keys;
  }, [devices]);

  const photoFor = (c: typeof CHAPTERS[number]) => {
    if (c.photo.local) return c.photo.local;
    const p = c.photo.handle ? byHandle.get(c.photo.handle) : undefined;
    if (!p) return undefined;
    return (c.photo.file && p.images.find(u => u.includes(c.photo.file!))) || p.images[0];
  };

  const totalOf = (keys: string[]) => {
    let sum = 0; let out = 0;
    keys.forEach(k => {
      const p = productOf(itemByKey(k));
      if (!p) return;
      if (p.availableForSale) sum += priceFor(p).price; else out += 1;
    });
    return { sum, out };
  };

  return (
    <article className="bg-[#F6F2EC] min-h-screen pb-16">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12">
        <button onClick={onBack} className="inline-flex items-center gap-1 text-[13px] text-neutral-500 hover:text-[#F16C10] mb-6">
          <ChevronLeft size={15} /> Back
        </button>
        <div className="grid md:grid-cols-[1.05fr_1fr] gap-6 md:gap-10 items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">Work Setup guide · Satechi</p>
            <h1 className="mt-3 text-[32px] md:text-[46px] leading-[1.05] font-semibold tracking-tight text-[#161616]">
              One brand. One clean setup.
            </h1>
            <p className="mt-4 text-[15px] md:text-[17px] leading-relaxed text-neutral-600 max-w-lg">
              Think of it like building a smart home: start with the device you use most, then add the pieces that fit around it.
              Here's how the Satechi range works together, for your Mac, your iPhone and your trips.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-[12px] text-neutral-600">
              {['Mac', 'MacBook', 'iPhone', 'iPad', 'Travel'].map(t => (
                <span key={t} className="rounded-full bg-white px-3 py-1">{t}</span>
              ))}
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-neutral-200">
            <img src="/home-featured/satechi-mac-mini-desk.jpg" alt="Mac mini desk setup with Satechi accessories" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Kit builder */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-10 md:mt-14">
        <div className="rounded-3xl bg-[#161616] text-white p-5 md:p-8">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F7A066]">
            <Sparkles size={14} /> Build your kit
          </div>
          <h2 className="mt-2 text-[22px] md:text-[28px] font-semibold tracking-tight">What do you use every day?</h2>
          <p className="mt-1 text-[14px] text-white/60">Tap everything that applies. We'll put together the pieces that fit.</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {DEVICES.map(d => {
              const Icon = DEVICE_ICON[d.key];
              const on = devices.includes(d.key);
              return (
                <button
                  key={d.key}
                  onClick={() => toggle(d.key)}
                  aria-pressed={on}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-medium transition-colors ${on ? 'bg-white text-[#161616]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  <Icon size={16} /> {d.label} {on && <Check size={14} className="text-[#F16C10]" />}
                </button>
              );
            })}
          </div>

          {kitKeys.length === 0 ? (
            <p className="mt-6 text-[14px] text-white/60">Pick at least one to see your kit.</p>
          ) : (
            <>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {kitKeys.map(k => {
                  const it = itemByKey(k); const p = productOf(it);
                  return (
                    <div key={k} className="flex gap-3 rounded-2xl bg-white text-[#161616] p-3">
                      <button onClick={() => p && onSelectProduct(p)} className="h-20 w-20 shrink-0 rounded-xl bg-[#F6F2EC] overflow-hidden">
                        {p?.images[0] && <img src={p.images[0]} alt={it.short} className="h-full w-full object-contain" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-semibold leading-snug">{it.short}</p>
                        <p className="mt-0.5 text-[12px] leading-snug text-neutral-500 line-clamp-2">{it.why}</p>
                        <p className="mt-1 text-[12.5px] font-semibold">
                          {p ? (p.availableForSale ? <span className="text-[#F16C10]">{rm(priceFor(p).price)}</span> : <span className="text-neutral-400">Sold out</span>) : null}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {(() => {
                const { sum, out } = totalOf(kitKeys);
                return (
                  <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/10 pt-4">
                    <p className="text-[14px] text-white/80">
                      {kitKeys.length} pieces · <span className="font-semibold text-white">{rm(sum)}</span> for the ones in stock
                      {out > 0 && <span className="text-white/50"> · {out} sold out right now</span>}
                    </p>
                    <a
                      href={waLink(`Hi! I use: ${DEVICES.filter(d => devices.includes(d.key)).map(d => d.label).join(', ')}. Can you help me with a Satechi setup?`)}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F16C10] px-5 py-2.5 text-[14px] font-semibold hover:bg-[#d95e0c]"
                    >
                      <MessageCircle size={15} /> Ask us about this kit
                    </a>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </section>

      {/* Chapters */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 mt-12 md:mt-16 space-y-14 md:space-y-20">
        {CHAPTERS.map((c, idx) => {
          const img = photoFor(c);
          return (
            <section key={c.id} id={c.id} className="grid md:grid-cols-2 gap-6 md:gap-12 items-start">
              <div className={`rounded-3xl overflow-hidden bg-white aspect-square md:sticky md:top-28 ${idx % 2 ? 'md:order-2' : ''}`}>
                {img && <img src={img} alt={c.photo.alt} loading="lazy" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">{c.eyebrow}</p>
                <h2 className="mt-2 text-[24px] md:text-[32px] leading-tight font-semibold tracking-tight text-[#161616]">{c.title}</h2>
                {c.body.map((t, i) => (
                  <p key={i} className="mt-4 text-[15px] leading-relaxed text-neutral-700">{t}</p>
                ))}

                {c.id === 'adapters' && (
                  <div className="mt-6 overflow-x-auto rounded-2xl bg-white">
                    <table className="w-full min-w-[460px] text-[13px]">
                      <thead>
                        <tr className="border-b border-neutral-100">
                          <th className="p-3 text-left font-medium text-neutral-400" />
                          {c.items.map(k => (
                            <th key={k} className="p-3 text-left font-semibold text-[#161616]">{itemByKey(k).short.replace(' USB-C Slim Adapter', '').replace(' Adapter', '')}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {ADAPTER_TABLE.map(r => (
                          <tr key={r.label} className="border-b border-neutral-100 last:border-0">
                            <td className="p-3 text-neutral-500 whitespace-nowrap">{r.label}</td>
                            {r.values.map((v, i) => <td key={i} className="p-3 text-[#161616]">{v}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-6 space-y-2.5">
                  {c.items.map(k => <ItemRow key={k} item={itemByKey(k)} product={productOf(itemByKey(k))} onSelect={onSelectProduct} />)}
                </div>

                {c.tip && (
                  <p className="mt-5 rounded-2xl border border-[#F16C10]/30 bg-[#FFF6EE] px-4 py-3 text-[13.5px] leading-relaxed text-[#7a3a0b]">
                    {c.tip}
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Ready-made kits */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-16 md:mt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">Ready-made kits</p>
        <h2 className="mt-2 text-[24px] md:text-[32px] font-semibold tracking-tight text-[#161616]">Not sure where to start?</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {KITS.map(kit => {
            const { sum, out } = totalOf(kit.items);
            return (
              <div key={kit.title} className="rounded-3xl bg-white p-5 flex flex-col">
                <div className="grid grid-cols-2 gap-2">
                  {kit.items.slice(0, 4).map(k => {
                    const it = itemByKey(k); const p = productOf(it);
                    return (
                      <button key={k} onClick={() => p && onSelectProduct(p)} className="aspect-square rounded-2xl bg-[#F6F2EC] overflow-hidden" title={it.short}>
                        {p?.images[0] && <img src={p.images[0]} alt={it.short} loading="lazy" className="h-full w-full object-contain" />}
                      </button>
                    );
                  })}
                </div>
                <h3 className="mt-4 text-[17px] font-semibold text-[#161616]">{kit.title}</h3>
                <p className="mt-1 text-[13.5px] text-neutral-500">{kit.who}</p>
                <ul className="mt-3 space-y-1 text-[13px] text-neutral-700">
                  {kit.items.map(k => {
                    const it = itemByKey(k); const p = productOf(it);
                    return (
                      <li key={k}>
                        <button onClick={() => p && onSelectProduct(p)} className="text-left hover:text-[#F16C10]">
                          · {it.short}{p && !p.availableForSale ? ' (sold out)' : ''}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-auto pt-4 text-[14px] font-semibold text-[#161616]">
                  {rm(sum)} <span className="text-[12px] font-normal text-neutral-500">{out > 0 ? `for ${kit.items.length - out} in stock` : 'together'}</span>
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Help */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-12">
        <div className="rounded-3xl bg-white p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-semibold text-[#161616]">Tell us what you use. We'll suggest the setup.</h2>
            <p className="mt-1 text-[14px] text-neutral-500">Send us your devices on WhatsApp and our team in PJ will reply.</p>
          </div>
          <a
            href={waLink("Hi! Can you help me plan a Satechi setup? Here's what I use: ")}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#161616] px-5 py-3 text-[14px] font-semibold text-white hover:bg-black"
          >
            <MessageCircle size={15} /> Chat with us
          </a>
        </div>
      </section>
    </article>
  );
}

function ItemRow({ item, product, onSelect }: { item: GuideItem; product?: Product; onSelect: (p: Product) => void }) {
  const priceFor = usePriceFor();
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-2.5 pr-3">
      <div className="h-14 w-14 shrink-0 rounded-xl bg-[#F6F2EC] overflow-hidden">
        {product?.images[0] && <img src={product.images[0]} alt={item.short} loading="lazy" className="h-full w-full object-contain" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-semibold leading-snug text-[#161616]">{item.short}</p>
        <p className="text-[12px] leading-snug text-neutral-500 line-clamp-2">{item.why}</p>
      </div>
      {product && (product.availableForSale ? (
        <button onClick={() => onSelect(product)} className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#161616] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-black">
          {rm(priceFor(product).price)} <ArrowRight size={12} />
        </button>
      ) : (
        <a
          href={waLink(`Hi, I'm interested in the ${product.title}. When will it be back in stock?`)}
          target="_blank" rel="noopener noreferrer"
          className="shrink-0 rounded-full border border-neutral-300 px-3 py-1.5 text-[12px] font-semibold text-neutral-600 hover:border-[#161616]"
        >
          Sold out · Ask us
        </a>
      ))}
    </div>
  );
}

