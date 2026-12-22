import { Gift } from 'lucide-react';

// Always-available entry to the Rewards page, so closing the pop-up never hides it.
// Brand-orange so it stands out from the page; a small pulsing dot draws the eye.
export function RewardsPill({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label="Open FOST Rewards"
      className="fixed bottom-4 left-3 sm:bottom-6 sm:left-6 z-[900] w-[112px] h-[40px] sm:w-[120px] sm:h-[42px] flex items-center justify-center gap-1.5 bg-[#F16C10] hover:bg-[#d65f0e] text-white border-2 border-[#F16C10] shadow-xl shadow-[#F16C10]/30 rounded-full text-[13px] font-bold transition-colors">
      <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-60" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-black" />
      </span>
      <Gift size={15} strokeWidth={2.25} />
      Rewards
    </button>
  );
}
