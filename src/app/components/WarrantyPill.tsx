import { ShieldCheck } from 'lucide-react';

// Always-available entry to the Warranty page (register +3 months / claim), sitting just above the Rewards pill.
// White with an orange border so it reads as a sibling of the orange Rewards pill without competing with it.
// stacked = the Rewards pill is showing underneath, so sit one pill higher.
export function WarrantyPill({ onClick, stacked = true }: { onClick: () => void; stacked?: boolean }) {
  return (
    <button onClick={onClick} aria-label="Open warranty registration and claims"
      className={`fixed left-3 sm:left-6 z-[900] w-[112px] h-[40px] sm:w-[120px] sm:h-[42px] flex items-center justify-center gap-1.5 bg-white hover:bg-[#FFF8F1] text-[#F16C10] border-2 border-[#F16C10] shadow-xl shadow-black/10 rounded-full text-[13px] font-bold transition-colors ${stacked ? 'bottom-[64px] sm:bottom-[72px]' : 'bottom-4 sm:bottom-6'}`}>
      <ShieldCheck size={15} strokeWidth={2.25} />
      Warranty
    </button>
  );
}
