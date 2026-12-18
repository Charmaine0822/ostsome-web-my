import { Box, Lock } from 'lucide-react';
import type { Product } from '../../data/products';
import { useAuth } from '../AuthContext';
import { Container, PillButton, SectionHeader, usePriceFor, rm } from './shared';
import { useFostHour } from './HomeHero';

// Blurred mood photos shown on Friday cards before the picks are set.
const TEASER_PHOTOS = ['/home-featured/momentum-5.jpg', '/home-featured/looki-l1.jpg', '/home-featured/mac-mini.jpg'];

type Props = {
  products: Product[]; // the Friday picks, in display order (first 3 are shown)
  onSelectProduct: (p: Product) => void;
  onLogin: () => void;
  onJoin: () => void;
  onSeeAll: () => void;
};

export function FridayFinds({ products, onSelectProduct, onLogin, onJoin, onSeeAll }: Props) {
  const { user } = useAuth();
  const priceFor = usePriceFor();
  const fostHour = useFostHour();
  const picks = products.slice(0, 3);

  return (
    <section id="friday-finds" className="bg-white py-14 md:py-20 scroll-mt-4">
      <Container>
        <SectionHeader
          title={fostHour.live ? "Friday's Here. Your Exclusive Finds Await." : 'This Friday. Your Exclusive Finds.'}
          subtitle="Every Friday from 12 to 1pm, three picks drop in limited quantities, plus a mystery box for those who know where to look."
          action={<PillButton onClick={onSeeAll}>See This Friday's Finds</PillButton>}
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {[0, 1, 2].map(i => {
            const p = picks[i];
            if (!p) {
              // No pick set yet: show a deliberate "coming soon" teaser instead of an empty box.
              return (
                <div key={i} className="relative rounded-2xl overflow-hidden flex flex-col bg-[#EFE8DF]">
                  <div className="aspect-[4/3.6] relative overflow-hidden">
                    <img src={TEASER_PHOTOS[i]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover scale-125 blur-xl" />
                    <div className="absolute inset-0 bg-[#F6F2EC]/35" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-[12px] font-semibold text-[#161616] whitespace-nowrap">
                        <Lock size={12} className="text-[#F16C10]" /> Sealed<span className="hidden sm:inline">&nbsp;till Fri 12pm</span>
                      </span>
                    </div>
                  </div>
                  <div className="p-4 mt-auto">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{['Audio', 'Creator', 'Smart life'][i]}<span className="hidden sm:inline"> · Revealed Fri 12pm</span></p>
                    <p className="mt-1 text-[14px] font-bold leading-snug text-[#161616]">
                      {fostHour.live ? 'Dropping any moment' : `In ${Number(fostHour.days) > 0 ? `${Number(fostHour.days)}d ` : ''}${Number(fostHour.hours)}h ${Number(fostHour.mins)}m`}
                    </p>
                    {user ? (
                      <p className="mt-2 text-[12px] text-neutral-500">You're in. Check back at noon.</p>
                    ) : (
                      <button onClick={onJoin} className="mt-2 text-[12px] font-semibold text-[#F16C10] hover:underline">
                        Sign up<span className="hidden sm:inline"> to get first dibs</span> →
                      </button>
                    )}
                  </div>
                </div>
              );
            }
            const price = priceFor(p);
            return (
              <button
                key={p.handle}
                onClick={() => onSelectProduct(p)}
                className="group text-left rounded-2xl border border-neutral-200 bg-white overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="aspect-[4/3.6] bg-[#F4F0EA] overflow-hidden">
                  {p.images[0] && (
                    <img src={p.images[0]} alt={p.title} className="h-full w-full object-contain p-5 group-hover:scale-105 transition-transform duration-500" />
                  )}
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{p.vendor}</p>
                  <p className="mt-1 text-[14px] font-bold leading-snug text-[#161616] line-clamp-2 min-h-[2.6em]">{p.title}</p>
                  {user ? (
                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-[15px] font-bold text-[#F16C10]">{rm(price.price)}</span>
                      {price.was && <span className="text-[11px] text-neutral-400 line-through">{rm(price.was)}</span>}
                    </div>
                  ) : (
                    <span
                      role="link"
                      onClick={e => { e.stopPropagation(); onLogin(); }}
                      className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#F16C10] hover:underline"
                    >
                      <Lock size={11} /> Sign in to see your price
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {/* Mystery box */}
          <div className="rounded-2xl bg-[#161616] text-white overflow-hidden flex flex-col">
            <div className="aspect-[4/3.6] flex flex-col items-center justify-center gap-2">
              <Box size={40} strokeWidth={1.5} className="text-[#F16C10]" />
              <span className="text-3xl font-bold text-[#F16C10]">?</span>
            </div>
            <div className="p-4 mt-auto">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F16C10]">Mystery Box · Friends Only</p>
              <p className="mt-1 text-[14px] font-bold leading-snug">A price we can't show here</p>
              {user ? (
                <p className="mt-2 text-[12px] text-white/60">Revealed to friends on Friday at noon.</p>
              ) : (
                <button onClick={onJoin} className="mt-2 text-[12px] font-semibold underline underline-offset-4 hover:text-[#F16C10]">
                  Sign up to unlock →
                </button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
