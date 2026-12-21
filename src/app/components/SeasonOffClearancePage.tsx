import { ChevronLeft } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import type { Product } from '../data/products';
import { getNowOrNeverDeals } from '../data/seasonOffClearance';
import { useAuth } from './AuthContext';
import { getFostPrice } from '../data/pricing';

type Props = {
  onBack?: () => void;
  onSelectProduct?: (product: Product) => void;
};

// Same layout as the other menu pages (NavCategoryPage): white background,
// emoji + uppercase title, short description, product count, grid.
export function SeasonOffClearancePage({ onBack, onSelectProduct }: Props) {
  const { products, loading } = useProducts();
  // FOST 5% first-order price: guests + members with no orders yet.
  const { fostPriceEligible } = useAuth();

  // Only deals whose product exists in Shopify are shown. The card shows the
  // live Shopify title, so renaming a product in Shopify updates it here too.
  const deals = getNowOrNeverDeals(products)
    .sort((a, b) => Number(!a.product.availableForSale) - Number(!b.product.availableForSale));

  return (
    <section className="py-10 md:py-14 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-[#F16C10] transition-colors mb-8"
          >
            <ChevronLeft size={16} /> Back
          </button>
        )}

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">⏳</span>
            <h2 className="text-[26px] md:text-4xl font-bold text-black uppercase">Now or Never</h2>
          </div>
          <p className="text-sm text-neutral-500 max-w-lg">The last few pieces our friends loved most, at special prices. Once they find new homes, they won't be coming back.</p>
          <p className="text-xs text-neutral-400 mt-1">
            {loading ? 'Loading…' : `${deals.length} product${deals.length !== 1 ? 's' : ''}`}
            {' · '}Limited stock · 7-day warranty · All prices include SST.
          </p>
        </div>

        <div className="border-t border-neutral-100 mb-8" />

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-8 h-8 border-4 border-[#F16C10] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : deals.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {deals.map(({ deal, product }, idx) => {
              // Products whose in-stock variants have different prices (e.g.
              // ACCENTUM Open: Sakura vs Black) show a live price range.
              // Prices come LIVE from Shopify (in-stock variants), so changing a
              // price in Shopify updates this page automatically. deal.promo is
              // only a fallback if Shopify data is missing.
              const low = product.priceMin ?? deal.promo;
              const high = product.priceMax ?? low;
              const hasRange = high > low;
              const fmt = (lo: number, hi: number) =>
                hi > lo ? `RM ${lo.toFixed(2)} – RM ${hi.toFixed(2)}` : `RM ${lo.toFixed(2)}`;
              const hasSrp = deal.srp > low;
              const pct = hasSrp ? Math.round(((deal.srp - low) / deal.srp) * 100) : 0;
              return (
                <div
                  key={`${deal.handle}-${idx}`}
                  onClick={() => onSelectProduct?.(product)}
                  className="bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                >
                  <div className="relative aspect-square bg-neutral-50 overflow-hidden">
                    <img
                      src={product.images?.[0]}
                      alt={product.title}
                      className="w-full h-full object-contain p-4 group-hover:scale-105 transition duration-500"
                    />
                    {hasSrp && (
                      <span className="absolute top-2 left-2 bg-[#F16C10] text-white text-[10px] font-bold px-2 py-1 rounded-full">
                        {hasRange ? 'Up to ' : ''}-{pct}%
                      </span>
                    )}
                  </div>
                  <div className="p-3 md:p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1">{product?.vendor ?? ""}</p>
                    <h3 className="text-xs md:text-sm font-bold text-black line-clamp-2 mb-2">{product.title}</h3>
                    {fostPriceEligible ? (
                      <>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-base font-black text-[#F16C10]">{fmt(getFostPrice(low), getFostPrice(high))}</span>
                          {/* Same FOST badge as the product cards on All Products */}
                          <span className="text-[8px] font-bold text-white bg-[#F16C10] px-1.5 py-0.5 rounded uppercase tracking-wide">
                            FOST
                          </span>
                          <span className="text-xs line-through text-neutral-400">{fmt(low, high)}</span>
                        </div>
                        {hasSrp && (
                          <p className="text-[10px] font-semibold mt-0.5 text-green-600">
                            {hasRange ? 'Save up to' : 'You save'} RM {(deal.srp - getFostPrice(low)).toFixed(2)} with FOST first-order 5%
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-base font-black text-black">{fmt(low, high)}</span>
                          {hasSrp && <span className="text-xs line-through text-neutral-400">RM {deal.srp.toFixed(2)}</span>}
                        </div>
                        {hasSrp && (
                          <p className="text-[10px] font-semibold mt-0.5 text-green-600">
                            {hasRange ? 'Save up to' : 'You save'} RM {(deal.srp - low).toFixed(2)}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-24">
            <p className="text-4xl mb-4">🏷️</p>
            <p className="text-lg font-semibold text-black mb-2">Coming soon</p>
            <p className="text-sm text-neutral-500">New finds are on the way. Check back shortly.</p>
          </div>
        )}
      </div>
    </section>
  );
}
