import { ArrowRight, Gift } from 'lucide-react';
import { useAuth } from './AuthContext';

// Slim strip shown to guests on shopping pages: prices there are normal
// prices, and this tells them signing up gets 5% off their first order.
export function GuestFostBanner() {
  const { user, requestAuth } = useAuth();
  if (user) return null;
  return (
    <div className="bg-[#FDEBDD] border-b border-[#F16C10]/15">
      <button
        type="button"
        onClick={() => requestAuth('signup')}
        className="max-w-7xl mx-auto w-full px-4 md:px-8 py-2.5 flex items-center justify-center gap-2 text-[12.5px] md:text-[13px] text-[#161616] hover:text-[#F16C10] transition-colors"
      >
        <Gift size={15} className="text-[#F16C10] shrink-0" />
        <span>
          <span className="font-semibold">Sign up free</span> and get an extra <span className="font-semibold text-[#F16C10]">5% off</span> your first order
        </span>
        <ArrowRight size={14} className="shrink-0" />
      </button>
    </div>
  );
}
