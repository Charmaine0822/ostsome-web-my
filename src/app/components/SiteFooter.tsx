import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import logoImg from '../../imports/logo_square.png';
import { waLink } from '../data/homeContent';
import { TWO_YEAR_SENNHEISER_LIST } from '../data/warrantyCoverage';

// Site-wide footer (shown on every page except checkout/admin).
// The Warranty and Return policy pop-ups used to live in ContactAndTrust.

type Props = {
  onNavToWarranty: () => void;
  onNavToFost: () => void;
  onNavToRewards: () => void;
  onNavToBrands: () => void;
  onNavToProducts: () => void;
};

export function SiteFooter({ onNavToWarranty, onNavToFost, onNavToRewards, onNavToBrands, onNavToProducts }: Props) {
  const [activePolicy, setActivePolicy] = useState<'warranty' | 'returns' | null>(null);

  useEffect(() => {
    if (!activePolicy) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActivePolicy(null); };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = previous; };
  }, [activePolicy]);

  const linkCls = 'text-[13px] text-white/65 hover:text-white underline-offset-4 hover:underline text-left';

  return (
    <footer className="bg-[#161616] text-white">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-12 md:py-14 grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
        <div>
          <img src={logoImg} alt="OSTSOME" className="h-16 w-16 object-contain rounded-xl" />
          <p className="mt-4 text-[13px] leading-relaxed text-white/60">
            StreamCast Asia Sdn Bhd · No. 93-1, Block H, Jaya One, 72A Jalan Universiti, Section 13, 46200 Petaling Jaya, Selangor
          </p>
          <p className="mt-2 text-[13px] text-white/60">
            <a href="tel:+60108870937" className="hover:text-white">+60 10-887 0937</a>
            {' · '}
            <a href="mailto:ost-my@streamcastasia.com" className="hover:text-white">ost-my@streamcastasia.com</a>
          </p>
          <p className="mt-1 text-[13px] text-white/60">Mon–Fri 9am–6pm (closed weekends & public holidays)</p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-3">Shop</p>
          <ul className="flex flex-col gap-2">
            <li><button onClick={onNavToProducts} className={linkCls}>All products</button></li>
            <li><button onClick={onNavToBrands} className={linkCls}>Brands</button></li>
            <li><button onClick={onNavToRewards} className={linkCls}>Points & rewards</button></li>
            <li><button onClick={onNavToFost} className={linkCls}>FOST membership</button></li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-3">Help</p>
          <ul className="flex flex-col gap-2">
            <li><button onClick={onNavToWarranty} className={linkCls}>Register / claim warranty</button></li>
            <li><button onClick={() => setActivePolicy('warranty')} className={linkCls}>Warranty policy</button></li>
            <li><button onClick={() => setActivePolicy('returns')} className={linkCls}>Returns & exchange</button></li>
            <li><a href={waLink('Hi, I would like to provide feedback or report an issue regarding my order.')} target="_blank" rel="noopener noreferrer" className={linkCls}>Feedback & complaints</a></li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40 mb-3">Company</p>
          <ul className="flex flex-col gap-2">
            <li><a href={waLink('Hi, I have a question for OSTSOME.')} target="_blank" rel="noopener noreferrer" className={linkCls}>Contact us on WhatsApp</a></li>
            <li><a href="https://www.streamcastasia.com/" target="_blank" rel="noopener noreferrer" className={linkCls}>Company info</a></li>
            <li><a href={waLink("Hi, I'm interested in exploring a business partnership with Ostsome Malaysia.")} target="_blank" rel="noopener noreferrer" className={linkCls}>Business partnerships</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-8 pt-5 pb-24 md:pb-5 text-[12px] text-white/40">
          © {new Date().getFullYear()} OSTSOME Malaysia · Powered by StreamCast Asia
        </div>
      </div>

      {activePolicy && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4" onMouseDown={e => { if (e.target === e.currentTarget) setActivePolicy(null); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="policy-title" className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-2xl text-neutral-800">
            <button type="button" onClick={() => setActivePolicy(null)} aria-label="Close policy" className="absolute right-4 top-4 rounded-full p-2 hover:bg-neutral-100"><X size={22} /></button>
            {activePolicy === 'warranty' ? (
              <div className="space-y-4 text-sm leading-relaxed pr-2">
                <h2 id="policy-title" className="text-xl font-bold text-black pr-10">Warranty Policy</h2>
                <p>All products come with a <strong>1-year warranty</strong>, except <strong>Satechi products</strong> and these <strong>Sennheiser models</strong>, which come with a <strong>2-year warranty</strong>: {TWO_YEAR_SENNHEISER_LIST}. FOST members get an additional <strong>3 months extended warranty</strong> on all brands (1 year + 3 months; 2-year products 2 years + 3 months). Warranty is counted from the <strong>order date</strong>.</p>
                <p>Please <a className="font-semibold text-[#F16C10] underline" target="_blank" rel="noopener noreferrer" href={waLink('Hi, I would like to enquire about a warranty claim.')}>contact us via WhatsApp</a> before sending or bringing in an item for a warranty claim.</p>
                <h3 className="font-bold text-black">Warranty Method (Please choose one)</h3>
                <ol className="list-decimal pl-5 space-y-2"><li><strong>Self-delivery via courier</strong> — Shipping fees to be borne by buyer.</li><li><strong>Walk-in to our office</strong> — Monday–Friday, 9:30 AM–4:00 PM (except public holidays).</li></ol>
                <h3 className="font-bold text-black">For Self-Delivery (Warranty Claim)</h3>
                <p>Kindly courier the malfunctioning item to our office for a quality check / warranty claim after contacting us.</p>
                <h3 className="font-bold text-black">For Walk-In (Warranty Claim)</h3>
                <p>Please bring the malfunctioning product and a screenshot of your Shopee invoice (if available). Kindly inform our operations team of the reason / issue of warranty upon arrival.</p>
                <h3 className="font-bold text-black">Office Details</h3>
                <p><strong>StreamCast Asia</strong><br />No. 93-1, Block H, Jaya One,<br />No. 72A, Jalan Universiti,<br />Section 13, 46200 Petaling Jaya, Selangor</p>
                <p><strong>Office Hotline:</strong> +603-7931 5927<br /><strong>Operation Hours:</strong> 9:30 AM–4:00 PM (Mon–Fri, except public holidays)</p>
              </div>
            ) : (
              <div className="space-y-4 text-sm leading-relaxed pr-2">
                <h2 id="policy-title" className="text-xl font-bold text-black pr-10">Return &amp; Refund Policy</h2>
                <p>Only <strong>unsealed and unused products</strong> are eligible for returns and refunds, subject to applicable consumer protection laws.</p>
                <p>Please <a className="font-semibold text-[#F16C10] underline" target="_blank" rel="noopener noreferrer" href={waLink('Hi, I would like to enquire about a return or refund.')}>contact us via WhatsApp</a> before arranging a return or refund.</p>
                <p className="text-xs text-neutral-500">This policy does not affect any rights you may have under applicable consumer protection laws.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
