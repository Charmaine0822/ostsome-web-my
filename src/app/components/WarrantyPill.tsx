import { ShieldCheck } from 'lucide-react';

// Always-available entry to the Warranty page (register +3 months / claim), sitting just above the Rewards pill.
// White with an orange border so it reads as a sibling of the orange Rewards pill without competing with it.
// stacked = the Rewards pill is showing underneath, so sit one pill higher.
export function WarrantyPill({ onClick, stacked = true }: { onClick: () => void; stacked?: boolean }) {
  return (
    <button onClick={onClick} aria-label="Open warranty registration and claims"
      className={`fixed left-4 sm:left-6 z-[900] flex items-center gap-2 bg-white hover:bg-[#FFF8F1] text-[#F16C10] border-2 border-[#F16C10] shadow-xl shadow-black/10 rounded-full pl-4 pr-5 py-3 text-[15px] font-bold transition-colors ${stacked ? 'bottom-[80px] sm:bottom-[88px]' : 'bottom-5 sm:bottom-6'}`}>
      <ShieldCheck size={18} strokeWidth={2.25} />
      Warranty
    </button>
  );
}
