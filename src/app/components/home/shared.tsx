import type { ReactNode } from 'react';
import type { Product } from '../../data/products';
import { useAuth } from '../AuthContext';
import { getFostPrice, isFostExcluded } from '../../data/pricing';
import { getFlashPrice, useFlashSaleActive } from '../../data/flashSale';

// Shared building blocks for the redesigned homepage.

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`max-w-7xl mx-auto px-5 md:px-8 ${className}`}>{children}</div>;
}

export function Eyebrow({ children, tone = 'orange' }: { children: ReactNode; tone?: 'orange' | 'muted' | 'light' }) {
  const color = tone === 'orange' ? 'text-[#F16C10]' : tone === 'light' ? 'text-white/60' : 'text-neutral-500';
  return <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${color}`}>{children}</p>;
}

export function PillButton({
  children, onClick, variant = 'dark', className = '', type = 'button',
}: { children: ReactNode; onClick?: () => void; variant?: 'dark' | 'orange' | 'outline' | 'outline-light' | 'light'; className?: string; type?: 'button' | 'submit' }) {
  const styles = {
    dark: 'bg-[#161616] text-white hover:bg-black',
    orange: 'bg-[#F16C10] text-white hover:bg-[#d65f0e]',
    outline: 'border border-[#161616] text-[#161616] hover:bg-[#161616] hover:text-white',
    'outline-light': 'border border-white/70 text-white hover:bg-white hover:text-[#161616]',
    light: 'bg-white text-[#161616] hover:bg-neutral-100',
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold whitespace-nowrap transition-colors ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function SectionHeader({
  title, subtitle, action, eyebrow,
}: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-10">
      <div className="max-w-3xl">
        {eyebrow && <div className="mb-3">{eyebrow}</div>}
        <h2 className="text-[26px] leading-[1.15] md:text-[34px] font-bold tracking-tight text-[#161616]">{title}</h2>
        {subtitle && <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function TextLink({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button onClick={onClick} className={`text-[13px] font-semibold text-[#161616] underline underline-offset-4 decoration-1 hover:text-[#F16C10] transition-colors ${className}`}>
      {children}
    </button>
  );
}

// A soft cream tile used wherever a picture hasn't been added yet.
export function PlaceholderTile({ label, className = '', icon }: { label?: string; className?: string; icon?: ReactNode }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 bg-[#EEE8E0] text-neutral-500 text-[12px] text-center p-4 ${className}`}>
      {icon}
      {label && <span>{label}</span>}
    </div>
  );
}

// Same price rules the rest of the site uses: flash price (members, during the
// sale) → FOST 5% price (eligible members) → normal price.
export function usePriceFor() {
  const { user, fostPriceEligible } = useAuth();
  const flashActive = useFlashSaleActive();
  return (product: Product) => {
    const flash = getFlashPrice(product.handle);
    if (user && flashActive && flash !== undefined) return { price: flash, was: product.price, kind: 'flash' as const };
    if (fostPriceEligible && !isFostExcluded(product.handle)) return { price: getFostPrice(product.price), was: product.price, kind: 'fost' as const };
    return { price: product.price, was: null as number | null, kind: 'normal' as const };
  };
}

export const rm = (n: number) => `RM ${n.toFixed(2)}`;
