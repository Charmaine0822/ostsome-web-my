import { useState } from 'react';
import { ArrowRight, ImageIcon } from 'lucide-react';
import type { Product } from '../../data/products';
import { useProducts } from '../../hooks/useProducts';
import { useAuth } from '../AuthContext';
import { getFostPrice } from '../../data/pricing';
import { SEASON_OFF_CLEARANCE_DEALS } from '../../data/seasonOffClearance';
import { useApprovedSetupPhotos, SetupPhotoTile, ShareSetupTile, SetupUploadModal } from './SetupPhotos';
import { COMMUNITY_CARDS, GUIDES, WHY_OSTSOME, ALSO_AT_OSTSOME, waLink } from '../../data/homeContent';
import { Container, Eyebrow, PillButton, SectionHeader, TextLink, PlaceholderTile, rm } from './shared';

import sennheiserImg from '../../../imports/Sennheiser FOST.png';
import theraRingsImg from '../../../imports/therabody TheraFace Hot and Cold Rings.jpeg';
import matadorImg from '../../../imports/Matador Backpack.webp';
import skullcandyImg from '../../../imports/skullcandy crusher wireless.jpg';
import hd505Img from '../../../imports/Sennheiser HD 505 Copper Edition Audiophile Headphones.webp';
import deskImg from '../../../imports/desk_setup_figma.png';

const LOOKI = 'looki-l1';

const findBy = (products: Product[], handle: string) => products.find(p => p.handle === handle);

/* ─── Things You'll Love ─────────────────────────────────────────────── */

const LOVE_PICKS = [
  { handle: 'sennheiser-momentum-5-wireless-noise-canceling-headphones', vendorFallback: 'Sennheiser', name: 'MOMENTUM 5 Wireless', line: 'Rich, detailed sound and up to 57 hours of battery.', image: '/home-featured/momentum-5-purple.jpg', imagePosition: 'center' },
  { handle: LOOKI, vendorFallback: 'Looki', name: 'Looki L1', line: "Capture moments you'd miss, hands-free.", image: '/home-featured/looki-l1.jpg', imagePosition: 'center' },
  { handle: 'therabody-theraface-neck-chest-led', vendorFallback: 'Therabody', name: 'TheraFace Neck & Chest LED', line: 'A 9-minute LED routine for your neck and chest.', image: '/home-featured/theraface-neck-chest.jpg', imagePosition: 'center 25%' },
];

export function ThingsYoullLove({ onSelectProduct, onDiscover }: { onSelectProduct: (p: Product) => void; onDiscover: () => void }) {
  const { products } = useProducts();
  return (
    <section className="bg-[#F6F2EC] py-14 md:py-20">
      <Container>
        <SectionHeader
          title="Things You'll Love. Finds You Didn't Expect."
          subtitle="Handpicked gear and clever little discoveries we'd happily recommend to a friend."
          action={<PillButton onClick={onDiscover}>Discover Your Next Favourite</PillButton>}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
          {LOVE_PICKS.map(pick => {
            const product = findBy(products, pick.handle);
            return (
              <button
                key={pick.handle}
                onClick={() => product && onSelectProduct(product)}
                className="group text-left rounded-2xl bg-white overflow-hidden border border-black/5 hover:shadow-lg transition-shadow"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EEE8E0]">
                  <img
                    src={pick.image}
                    alt={pick.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    style={{ objectPosition: pick.imagePosition }}
                    onError={e => { if (product?.images[0]) e.currentTarget.src = product.images[0]; }}
                  />
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                    {product?.vendor ?? pick.vendorFallback} · Worth discovering
                  </p>
                  <p className="mt-1.5 text-[17px] font-bold text-[#161616]">{pick.name}</p>
                  <p className="mt-1 text-[13px] text-neutral-600">{pick.line}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-[#F16C10]">
                    Why it's worth a closer look <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ─── Make Everyday a Little More Extraordinary ──────────────────────── */

type EverydayTarget = { kind: 'category'; value: string } | { kind: 'product'; value: string };

const EVERYDAY = [
  { eyebrow: 'Quiet, wherever you go', quote: 'My commute is loud', image: '/home-featured/momentum-5.jpg', target: { kind: 'category', value: 'Mobile Audio' } as EverydayTarget },
  { eyebrow: 'A desk that travels well', quote: 'I work from anywhere', image: '/home-featured/satechi-mac-mini-desk.jpg', target: { kind: 'category', value: 'Work Setup' } as EverydayTarget },
  { eyebrow: 'Recovery that fits your evening', quote: 'I need to unwind', image: '/home-featured/mask-glo.jpg', target: { kind: 'category', value: 'Health and Beauty' } as EverydayTarget },
  { eyebrow: 'Moments, captured hands-free', quote: 'I want to remember everything', image: '/home-featured/fost-looki-lifestyle.jpg', target: { kind: 'product', value: LOOKI } as EverydayTarget },
];

export function EverydayExtraordinary({ onNavToCategory, onSelectProduct, onExplore }: { onNavToCategory: (c: string) => void; onSelectProduct: (p: Product) => void; onExplore: () => void }) {
  const { products } = useProducts();
  const open = (t: EverydayTarget) => {
    if (t.kind === 'category') onNavToCategory(t.value);
    else { const p = findBy(products, t.value); if (p) onSelectProduct(p); }
  };
  return (
    <section className="bg-white py-14 md:py-20">
      <Container>
        <SectionHeader
          title="Make Everyday a Little More Extraordinary."
          subtitle="From better sound to smarter living, tell us what your day looks like and we'll point you to gear that fits."
          action={<PillButton onClick={onExplore}>Explore the Possibilities</PillButton>}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {EVERYDAY.map(item => (
            <button key={item.quote} onClick={() => open(item.target)} className="group relative aspect-[3/4] rounded-2xl overflow-hidden text-left bg-[#EEE8E0]">
              <img src={item.image} alt="" className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                <p className="text-[9px] md:text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F7A066]">{item.eyebrow}</p>
                <p className="mt-1 text-[15px] md:text-[19px] font-bold leading-snug text-white">“{item.quote}”</p>
              </div>
            </button>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ─── Good Things Happen When You're In (FOST) ───────────────────────── */

export function FostCommunity({ onJoin, onLogin, onLearnMore, onRewards }: { onJoin: () => void; onLogin: () => void; onLearnMore: () => void; onRewards: () => void }) {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const perks = [
    { eyebrow: 'Extra peace of mind', title: '+3 months warranty, on us', body: '1 year + 3 months on all brands (Satechi and selected Sennheiser models 2 years + 3 months), from order date. Just scan the QR card in your parcel.' },
    { eyebrow: 'Points that turn into gear', title: 'Every RM1 you spend = 1 point', body: 'Use them on selected friends-only products: every 10 points = RM1 off.' },
    { eyebrow: 'Good things are better shared', title: 'Bring a friend: RM30 for you, RM30 for them', body: 'Share your personal code. When your friend joins, you both get RM30 to spend.' },
  ];
  return (
    <section className="bg-[#161616] text-white py-16 md:py-24">
      <Container className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-10 lg:gap-20 items-center">
        <div>
          <Eyebrow>FOST</Eyebrow>
          <h2 className="mt-4 text-[34px] leading-[1.08] md:text-[52px] font-bold tracking-tight">Good Things Happen<br />When You're In.</h2>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/70">
            Better finds. Early access. Extra warranty. Unexpected surprises. There's more to OSTSOME when you're a FOST Friend.
          </p>

          {user ? (
            <div className="mt-8 flex flex-wrap gap-3">
              <PillButton variant="light" onClick={onRewards}>See My Points & Rewards</PillButton>
              <PillButton variant="outline-light" onClick={onLearnMore}>All FOST Perks</PillButton>
            </div>
          ) : (
            <>
              <form
                onSubmit={e => {
                  e.preventDefault();
                  try { if (email.trim()) sessionStorage.setItem('fost-signup-email', email.trim()); } catch { /* ignore */ }
                  onJoin();
                }}
                className="mt-8 max-w-md"
              >
                <label htmlFor="fost-email" className="block text-[12px] font-normal text-white/60 mb-2">Your email</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="fost-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="flex-1 min-w-0 rounded-full bg-white/[0.07] border border-white/15 px-4 py-2.5 text-[14px] text-white placeholder:text-white/35 outline-none focus:border-white/50"
                  />
                  <PillButton type="submit" variant="light">Join the FOST Community</PillButton>
                </div>
              </form>
              <p className="mt-3 text-[12px] text-white/55">
                Already a friend? <button onClick={onLogin} className="text-[12px] font-semibold text-white underline underline-offset-4">Log in →</button>
                <span className="mx-2 text-white/25">·</span>
                <button onClick={onLearnMore} className="text-[12px] font-semibold text-white/80 underline underline-offset-4">See all perks</button>
              </p>
            </>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {perks.map(p => (
            <div key={p.title} className="rounded-2xl border border-white/12 bg-white/[0.04] p-5">
              <Eyebrow>{p.eyebrow}</Eyebrow>
              <p className="mt-2 text-[15px] font-bold leading-snug">{p.title}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/60">{p.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ─── Your Voice. Your Picks. Your OSTSOME. ──────────────────────────── */

export function YourVoice({ onSeeMore }: { onSeeMore: () => void }) {
  const photos = useApprovedSetupPhotos();
  const [uploadOpen, setUploadOpen] = useState(false);
  return (
    <section className="bg-[#F6F2EC] py-14 md:py-20">
      <Container>
        <SectionHeader
          title="Your Voice. Your Picks. Your OSTSOME."
          subtitle="Try new products before they launch. Share what you love. Vote for what comes next. Help shape the discoveries our community enjoys."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMMUNITY_CARDS.map((card, idx) => {
            const inner = (
              <>
                <div className="flex items-center gap-2">
                  <card.icon size={14} className="text-[#F16C10]" />
                  <Eyebrow>{card.eyebrow}</Eyebrow>
                </div>
                <p className="mt-2 text-[16px] font-bold text-[#161616]">{card.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">{card.body}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-[#161616] group-hover:text-[#F16C10]">
                  {idx === 1 ? 'Share my setup' : 'Count me in'} <ArrowRight size={12} />
                </span>
              </>
            );
            const cls = 'group block text-left rounded-2xl bg-white border border-black/5 p-5 md:p-6 hover:shadow-md transition-shadow';
            // The "Your Setup" card opens the photo upload; the others go to WhatsApp.
            return idx === 1 ? (
              <button key={card.title} type="button" onClick={() => setUploadOpen(true)} className={cls}>{inner}</button>
            ) : (
              <a key={card.title} href={waLink(card.whatsappText)} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {[0, 1, 2, 3].map(i =>
            photos[i] ? <SetupPhotoTile key={i} photo={photos[i]} /> : <ShareSetupTile key={i} onClick={() => setUploadOpen(true)} />,
          )}
        </div>

        <div className="mt-8">
          <PillButton onClick={onSeeMore}>See What You Can Be Part Of</PillButton>
        </div>
      </Container>
      <SetupUploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </section>
  );
}

/* ─── Curious About What's Possible? (guides) ────────────────────────── */

const GUIDE_IMAGES = { audio: hd505Img, desk: deskImg, wellness: '/home-featured/mask-glo.jpg' };

export function GuidesSection({ onNavToCategory, onOpenCompare, onOpenSatechiGuide }: { onNavToCategory: (c: string) => void; onOpenCompare: () => void; onOpenSatechiGuide: () => void }) {
  return (
    <section className="bg-white py-14 md:py-20">
      <Container>
        <SectionHeader
          title="Curious About What's Possible?"
          subtitle="What's new, what's clever and what's actually worth your money. Straightforward guides to help you choose better."
          action={<TextLink onClick={onOpenCompare}>Compare headphones →</TextLink>}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
          {GUIDES.map(g => {
            const inner = (
              <>
                <div className="aspect-[16/10] overflow-hidden bg-[#EEE8E0]">
                  {GUIDE_IMAGES[g.image] ? (
                    <img src={GUIDE_IMAGES[g.image]} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <PlaceholderTile className="h-full" icon={<ImageIcon size={20} />} />
                  )}
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{g.tag} · {g.compare ? 'Compare tool' : `${g.minutes} min read`}</p>
                  <p className="mt-1.5 text-[16px] font-bold leading-snug text-[#161616] group-hover:text-[#F16C10] transition-colors">{g.title}</p>
                </div>
              </>
            );
            const cls = 'group block text-left rounded-2xl overflow-hidden border border-neutral-200 bg-white hover:shadow-md transition-shadow';
            return g.url ? (
              <a key={g.title} href={g.url} className={cls}>{inner}</a>
            ) : (
              <button key={g.title} onClick={() => (g.compare ? onOpenCompare() : g.guide === 'satechi' ? onOpenSatechiGuide() : onNavToCategory(g.category))} className={cls}>{inner}</button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ─── Good Finds. Better Choices. No Guesswork. ──────────────────────── */

export function WhyShopWithUs({ onMore }: { onMore: () => void }) {
  return (
    <section className="bg-[#F6F2EC] py-14 md:py-16">
      <Container>
        <SectionHeader
          title="Good Finds. Better Choices. No Guesswork."
          action={<TextLink onClick={onMore}>Why Shop With OSTSOME? →</TextLink>}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {WHY_OSTSOME.map(r => (
            <div key={r.title} className="rounded-2xl bg-white border border-black/5 p-5">
              <p className="text-[15px] font-bold text-[#161616]">{r.title}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">{r.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ─── Now or Never ───────────────────────────────────────── */

export function NowOrNever({ onSelectProduct, onViewAll }: { onSelectProduct: (p: Product) => void; onViewAll: () => void }) {
  const { products } = useProducts();
  const { fostPriceEligible } = useAuth();
  // Same products as the "Now or Never" menu page (seasonOffClearance.ts),
  // in-stock first, with live Shopify prices.
  const deals = SEASON_OFF_CLEARANCE_DEALS
    .map(deal => ({ deal, product: findBy(products, deal.handle) }))
    .filter((d): d is { deal: typeof SEASON_OFF_CLEARANCE_DEALS[number]; product: Product } => Boolean(d.product))
    .sort((a, b) => Number(!a.product.availableForSale) - Number(!b.product.availableForSale))
    .slice(0, 3);

  return (
    <section className="bg-[#EFE8DF] py-14 md:py-20">
      <Container className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-14 items-center">
        <div>
          <Eyebrow tone="muted">Now or Never</Eyebrow>
          <h2 className="mt-3 text-[28px] leading-[1.12] md:text-[34px] font-bold tracking-tight text-[#161616]">
            Not Everything Is for Everyone.<br />Some Finds Are Just for You.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-neutral-600">
            The last few pieces of gear our friends loved most. Once they find new homes, they won't be coming back.
          </p>
          <div className="mt-7"><PillButton onClick={onViewAll}>Unlock Your Exclusive Finds</PillButton></div>
        </div>
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {(deals.length ? deals : [null, null, null]).map((d, i) =>
            d ? (
              <button key={d.product.handle} onClick={() => onSelectProduct(d.product)} className="group text-left rounded-2xl bg-white overflow-hidden border border-black/5 hover:shadow-md transition-shadow">
                <div className="aspect-[3/4] bg-white overflow-hidden">
                  {d.product.images[0] && <img src={d.product.images[0]} alt={d.product.title} className="h-full w-full object-contain p-3 group-hover:scale-105 transition-transform duration-500" />}
                </div>
                <div className="p-3">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-neutral-500 truncate">{d.product.vendor}</p>
                  <p className="mt-0.5 text-[12px] md:text-[13px] font-bold leading-snug text-[#161616] line-clamp-2">{d.product.title}</p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                    <span className="text-[13px] font-bold text-[#F16C10]">{rm(fostPriceEligible ? getFostPrice(d.product.priceMin ?? d.deal.promo) : (d.product.priceMin ?? d.deal.promo))}</span>
                    <span className="text-[10px] text-neutral-400 line-through">{rm(d.deal.srp)}</span>
                  </div>
                </div>
              </button>
            ) : (
              <PlaceholderTile key={i} className="aspect-[3/4.6] rounded-2xl !bg-white/60" label={`Final run ${i + 1}`} />
            ),
          )}
        </div>
      </Container>
    </section>
  );
}

/* ─── Meet the Brands ────────────────────────────────────────────────── */

const BRAND_TILES = [
  { name: 'Sennheiser', tag: 'Audio', image: sennheiserImg },
  { name: 'Therabody', tag: 'Recovery & wellness', image: theraRingsImg },
  { name: 'Satechi', tag: 'Desk & Mac', image: '/home-featured/mac-mini.jpg' },
  { name: 'Looki', tag: 'AI camera', image: '/home-featured/looki-l1.jpg' },
  { name: 'Matador', tag: 'Travel gear', image: matadorImg },
  { name: 'Skullcandy', tag: 'Headphones', image: skullcandyImg },
];

export function MeetTheBrands({ onSelectBrand, onAllBrands }: { onSelectBrand: (b: string) => void; onAllBrands: () => void }) {
  return (
    <section className="bg-white py-14 md:py-20">
      <Container>
        <SectionHeader
          title="Meet the Brands Making Life More Interesting."
          subtitle="Innovative newcomers and established favourites: where each one comes from, what it does best, and the local support you get with it."
          action={<TextLink onClick={onAllBrands}>Discover Our Brands →</TextLink>}
        />
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {BRAND_TILES.map(b => (
            <button key={b.name} onClick={() => onSelectBrand(b.name)} className="group text-left">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#EEE8E0]">
                <img src={b.image} alt={b.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <p className="mt-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#161616] group-hover:text-[#F16C10]">{b.name}</p>
              <p className="text-[12px] text-neutral-500">{b.tag}</p>
            </button>
          ))}
        </div>
        <p className="mt-6 text-[12px] text-neutral-500">
          Also at OSTSOME:{' '}
          {ALSO_AT_OSTSOME.map((b, i) => (
            <span key={b}>
              <button onClick={() => onSelectBrand(b)} className="text-[12px] font-normal hover:text-[#F16C10] hover:underline">{b}</button>
              {i < ALSO_AT_OSTSOME.length - 1 && ' · '}
            </span>
          ))}
        </p>
      </Container>
    </section>
  );
}

/* ─── For Brands & Business ──────────────────────────────────────────── */

export function ForBrands() {
  return (
    <section className="bg-[#F6F2EC] py-14 md:py-20 border-t border-black/5">
      <Container className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div className="max-w-xl">
          <Eyebrow>For Brands & Business</Eyebrow>
          <h2 className="mt-3 text-[28px] md:text-[34px] font-bold tracking-tight text-[#161616]">Have a Brand Worth Discovering?</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
            We connect innovative brands with customers, communities and markets across Southeast Asia. Brand principals, retailers and
            corporate buyers: talk to the StreamCast Asia team.
          </p>
        </div>
        <div className="flex flex-col gap-3 md:w-[260px]">
          <a href={waLink("Hi, I'm interested in becoming an OSTSOME brand partner.")} target="_blank" rel="noopener noreferrer"
            className="rounded-full bg-[#161616] text-white text-center text-[13px] font-semibold px-5 py-3 hover:bg-black transition-colors">
            Become Our Brand Partner
          </a>
          <a href={waLink("Hi, I'd like to make a corporate / business enquiry with OSTSOME.")} target="_blank" rel="noopener noreferrer"
            className="rounded-full border border-[#161616] text-[#161616] text-center text-[13px] font-semibold px-5 py-3 hover:bg-[#161616] hover:text-white transition-colors">
            Corporate & Business Enquiries
          </a>
        </div>
      </Container>
    </section>
  );
}
