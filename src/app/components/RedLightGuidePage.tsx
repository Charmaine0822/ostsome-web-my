import { useMemo, useState } from 'react';
import { ChevronLeft, MessageCircle, ArrowRight, Sparkles, Info } from 'lucide-react';
import type { Product } from '../data/products';
import { useProducts } from '../hooks/useProducts';
import { usePriceFor, rm } from './home/shared';
import { waLink } from '../data/homeContent';
import {
  LIGHTS, GOALS, MYTHS, COMPARE_ROWS, COMPARE_KEYS, ROUTINE, wellnessByKey, type WellnessItem,
} from '../data/redLightGuide';

// Red light guide: an honest explainer with a "what do you want to work on?"
// picker. Prices, photos and stock are live from Shopify.

export function RedLightGuidePage({ onBack, onSelectProduct }: { onBack: () => void; onSelectProduct: (p: Product) => void }) {
  const { products } = useProducts();
  const priceFor = usePriceFor();
  const byHandle = useMemo(() => {
    const m = new Map<string, Product>();
    products.forEach(p => m.set(p.handle, p));
    return m;
  }, [products]);
  const productOf = (it: WellnessItem) => byHandle.get(it.handle);
  const img = (key: string) => productOf(wellnessByKey(key))?.images[0];

  const [goal, setGoal] = useState(GOALS[0].key);
  const g = GOALS.find(x => x.key === goal)!;
  const [light, setLight] = useState(LIGHTS[0].key);
  const L = LIGHTS.find(x => x.key === light)!;

  return (
    <article className="bg-[#F6F2EC] min-h-screen pb-16">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12">
        <button onClick={onBack} className="inline-flex items-center gap-1 text-[13px] text-neutral-500 hover:text-[#F16C10] mb-6">
          <ChevronLeft size={15} /> Back
        </button>
        <div className="grid md:grid-cols-[1.05fr_1fr] gap-6 md:gap-10 items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">Wellness guide · 6 min read</p>
            <h1 className="mt-3 text-[32px] md:text-[46px] leading-[1.05] font-semibold tracking-tight text-[#161616]">
              Red light therapy, explained without the hype.
            </h1>
            <p className="mt-4 text-[15px] md:text-[17px] leading-relaxed text-neutral-600 max-w-lg">
              LED masks are everywhere. Here's what the light actually does, what it doesn't, and how to pick the right device for your skin.
            </p>
          </div>
          <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-neutral-200">
            <img src="/home-featured/mask-glo.jpg" alt="Relaxing with an LED face mask" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* 01 What it is: interactive light explainer */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-12 md:mt-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">01 · The basics</p>
        <h2 className="mt-2 text-[24px] md:text-[32px] leading-tight font-semibold tracking-tight text-[#161616] max-w-2xl">
          It's just light, in very specific colours
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-neutral-700 max-w-2xl">
          An LED mask shines low-level light at your skin, at set wavelengths (measured in nanometres, nm). It isn't hot like a tanning lamp and it isn't UV.
          Different colours are used for different things. Tap one to see.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1.2fr] items-stretch">
          <div className="flex md:flex-col gap-2">
            {LIGHTS.map(l => (
              <button
                key={l.key}
                onClick={() => setLight(l.key)}
                aria-pressed={light === l.key}
                className={`flex-1 flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${light === l.key ? 'bg-white shadow-sm' : 'bg-white/50 hover:bg-white/80'}`}
              >
                <span className="h-4 w-4 shrink-0 rounded-full" style={{ background: l.color, boxShadow: `0 0 14px ${l.glow}` }} />
                <span>
                  <span className="block text-[14px] font-semibold text-[#161616]">{l.name}</span>
                  <span className="block text-[12px] text-neutral-500">{l.nm}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-[#161616] p-6 md:p-8 text-white min-h-[220px]">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl transition-colors duration-500" style={{ background: L.glow.replace('0.35', '0.7') }} />
            <div className="relative">
              <p className="text-[12px] uppercase tracking-[0.14em] text-white/50">{L.nm}</p>
              <p className="mt-1 text-[26px] font-semibold">{L.name}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-white/80 max-w-sm">{L.what}</p>
              <p className="mt-5 text-[12px] uppercase tracking-[0.14em] text-white/50">Found in</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {L.inWhich.map(k => {
                  const p = productOf(wellnessByKey(k));
                  return (
                    <button key={k} onClick={() => p && onSelectProduct(p)} className="inline-flex items-center gap-2 rounded-full bg-white/10 pl-1 pr-3 py-1 text-[13px] hover:bg-white/20">
                      <span className="h-7 w-7 rounded-full bg-white overflow-hidden">{img(k) && <img src={img(k)} alt="" className="h-full w-full object-contain" />}</span>
                      {wellnessByKey(k).short}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 Myths */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-14 md:mt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">02 · The hype check</p>
        <h2 className="mt-2 text-[24px] md:text-[32px] leading-tight font-semibold tracking-tight text-[#161616]">What you'll hear vs. what's true</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {MYTHS.map(m => (
            <div key={m.claim} className="rounded-2xl bg-white p-5">
              <p className="text-[15px] font-semibold text-neutral-400 line-through decoration-[#F16C10]/60">{m.claim}</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#161616]">{m.truth}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 03 Goal picker */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-14 md:mt-20">
        <div className="rounded-3xl bg-[#161616] text-white p-5 md:p-8">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F7A066]">
            <Sparkles size={14} /> 03 · Find your match
          </div>
          <h2 className="mt-2 text-[22px] md:text-[28px] font-semibold tracking-tight">What would you like to work on?</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {GOALS.map(x => (
              <button
                key={x.key}
                onClick={() => setGoal(x.key)}
                aria-pressed={goal === x.key}
                className={`rounded-full px-4 py-2.5 text-[14px] font-medium transition-colors ${goal === x.key ? 'bg-white text-[#161616]' : 'bg-white/10 text-white hover:bg-white/20'}`}
              >
                {x.label}
              </button>
            ))}
          </div>
          <p className="mt-5 text-[13px] text-white/60">Best match: <span className="font-semibold text-white">{g.light}</span> · {g.note}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {g.items.map(k => {
              const it = wellnessByKey(k); const p = productOf(it);
              return (
                <div key={k} className="flex gap-3 rounded-2xl bg-white text-[#161616] p-3">
                  <button onClick={() => p && onSelectProduct(p)} className="h-24 w-24 shrink-0 rounded-xl bg-[#F6F2EC] overflow-hidden">
                    {p?.images[0] && <img src={p.images[0]} alt={it.short} className="h-full w-full object-contain" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold leading-snug">{it.short}</p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-neutral-500">{it.why}</p>
                    {p && (p.availableForSale ? (
                      <button onClick={() => onSelectProduct(p)} className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#161616] px-3 py-1.5 text-[12px] font-semibold text-white">
                        {rm(priceFor(p).price)} <ArrowRight size={12} />
                      </button>
                    ) : (
                      <a href={waLink(`Hi, I'm interested in the ${p.title}. When will it be back in stock?`)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block rounded-full border border-neutral-300 px-3 py-1.5 text-[12px] font-semibold text-neutral-600">
                        Sold out · Ask us
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 Which device */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-14 md:mt-20 grid md:grid-cols-2 gap-6 md:gap-12 items-start">
        <div className="rounded-3xl overflow-hidden bg-white aspect-square md:sticky md:top-28">
          <img src="/home-featured/theraface-neck-chest.jpg" alt="TheraFace Neck & Chest LED" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: 'center 25%' }} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">04 · Which one?</p>
          <h2 className="mt-2 text-[24px] md:text-[32px] leading-tight font-semibold tracking-tight text-[#161616]">Face, neck, or both</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-neutral-700">
            Start with Mask Glo if you want one device for the face. If your neck and chest bother you more, the Neck & Chest LED covers the area most routines forget.
            Want the full routine? The Glow & Depuff Set adds the Depuffing Wand for mornings.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl bg-white">
            <table className="w-full min-w-[460px] text-[13px]">
              <thead>
                <tr className="border-b border-neutral-100">
                  <th className="p-3" />
                  {COMPARE_KEYS.map(k => (
                    <th key={k} className="p-3 text-left align-bottom">
                      <button onClick={() => { const p = productOf(wellnessByKey(k)); if (p) onSelectProduct(p); }} className="text-left">
                        <span className="block h-14 w-14 rounded-xl bg-[#F6F2EC] overflow-hidden mb-1.5">{img(k) && <img src={img(k)} alt="" className="h-full w-full object-contain" />}</span>
                        <span className="font-semibold text-[#161616] hover:text-[#F16C10]">{wellnessByKey(k).short.replace('TheraFace ', '')}</span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map(r => (
                  <tr key={r.label} className="border-b border-neutral-100 last:border-0">
                    <td className="p-3 text-neutral-500 whitespace-nowrap">{r.label}</td>
                    {r.values.map((v, i) => <td key={i} className="p-3 text-[#161616]">{v}</td>)}
                  </tr>
                ))}
                <tr>
                  <td className="p-3 text-neutral-500">Price</td>
                  {COMPARE_KEYS.map(k => {
                    const p = productOf(wellnessByKey(k));
                    return <td key={k} className="p-3 font-semibold text-[#F16C10]">{p ? (p.availableForSale ? rm(priceFor(p).price) : 'Sold out') : ''}</td>;
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 05 Routine */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-14 md:mt-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F16C10]">05 · A simple routine</p>
        <h2 className="mt-2 text-[24px] md:text-[32px] leading-tight font-semibold tracking-tight text-[#161616]">About 20 minutes a day, most of it lying down</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {ROUTINE.map((s, i) => (
            <div key={s.title} className="rounded-3xl bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#F16C10]">{s.time}</span>
                <span className="text-[28px] font-semibold text-neutral-200">0{i + 1}</span>
              </div>
              <div className="mt-2 aspect-[4/3] rounded-2xl bg-[#F6F2EC] overflow-hidden">
                {img(s.items[0]) && <img src={img(s.items[0])} alt="" loading="lazy" className="h-full w-full object-contain" />}
              </div>
              <h3 className="mt-4 text-[17px] font-semibold text-[#161616]">{s.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-neutral-600">{s.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 flex gap-2 rounded-2xl bg-white/70 px-4 py-3 text-[13px] leading-relaxed text-neutral-600">
          <Info size={16} className="shrink-0 mt-0.5 text-neutral-400" />
          These are beauty and wellness devices, not medical treatment. If you're pregnant, have a skin or eye condition, or take medicine that makes you sensitive to light, please check with your doctor first.
        </p>
      </section>

      {/* Help */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-12">
        <div className="rounded-3xl bg-white p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-semibold text-[#161616]">Not sure which one suits you?</h2>
            <p className="mt-1 text-[14px] text-neutral-500">Tell us what you'd like to work on and our team will help you choose.</p>
          </div>
          <a
            href={waLink("Hi! I'd like some help choosing a red light device.")}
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
