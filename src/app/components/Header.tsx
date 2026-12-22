import { Search, ShoppingCart, ChevronDown, ChevronLeft, ChevronRight, X, LogOut, Crown } from 'lucide-react';
import { useRef, useState } from 'react';
import logoImg from '../../imports/logo_square.png';
import type { Product } from '../data/products';
import { useCart } from './CartContext';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from './AuthContext';
import { getFostPrice, isFostExcluded } from '../data/pricing';

type HeaderProps = {
  onNavToProducts?: () => void;
  onNavToHome?: () => void;
  onNavToBrands?: () => void;
  onNavToSeasonOffClearance?: () => void;
  onNavToCategory?: (category: string, brand?: string | null) => void;
  onSelectProduct?: (product: Product) => void;
  onSearchNavigate?: (query: string) => void;
  onNavToLogin?: () => void;
  onNavToAccount?: (tab?: string) => void;
  onLogout?: () => void;
  onJoinFost?: () => void;
  currentPage?: string;
  currentNavCategory?: string | null;
};

export function Header({ onNavToProducts, onNavToHome, onNavToBrands, onNavToSeasonOffClearance, onNavToCategory, onSelectProduct, onSearchNavigate, onNavToLogin, onNavToAccount, onLogout, onJoinFost, currentPage, currentNavCategory }: HeaderProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItems, openCart } = useCart();
  const { products: allProducts } = useProducts();
  // Now or Never items (box damaged / demo / clearance) only appear on the Now or Never page.
  const products = allProducts.filter(p => !p.condition);
  const { user, logout, fostPriceEligible } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  // Brands in each menu category, for the dropdowns: [brand, product count].
  const brandsByCategory: Record<string, [string, number][]> = {};
  for (const p of products) {
    const list = (brandsByCategory[p.navCategory] ??= []);
    const row = list.find(r => r[0] === p.vendor);
    if (row) row[1]++; else list.push([p.vendor, 1]);
  }
  for (const k of Object.keys(brandsByCategory)) brandsByCategory[k].sort((a, b) => a[0].localeCompare(b[0]));

  const searchResults = (() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (trimmed.length < 2) return [];

    // Split into individual words so word order, extra words, and spacing
    // differences (e.g. "skull candy" vs "Skullcandy") don't block a match —
    // every word in the query just needs to appear *somewhere* in the
    // product's searchable text, not as one exact contiguous phrase.
    const words = trimmed.split(/\s+/).filter(Boolean);
    const queryNoSpace = trimmed.replace(/\s+/g, '');

    return products
      .filter(p => {
        const haystack = `${p.title} ${p.vendor} ${p.category ?? ''} ${p.type ?? ''}`.toLowerCase();
        const wordsMatch = words.every(word => haystack.includes(word));
        // Covers the reverse case too — a query typed as one run-together
        // word (e.g. "turtlebeach") should still match a spaced title like
        // "Turtle Beach", so also compare with spaces stripped from both sides.
        const noSpaceMatch = queryNoSpace.length >= 2 && haystack.replace(/\s+/g, '').includes(queryNoSpace);
        return wordsMatch || noSpaceMatch;
      })
      .slice(0, 6);
  })();

  const scrollNav = (direction: 'left' | 'right') => {
    if (navRef.current) {
      navRef.current.scrollBy({ left: direction === 'right' ? 150 : -150, behavior: 'smooth' });
    }
  };

  const navLinks = [
    'Mobile Audio', 'Gaming', 'Smart Life', 'Health and Beauty', 'Travel & Carry', 'Work Setup',
  ];

  function handleSelectProduct(product: Product) {
    setSearchOpen(false);
    setSearchQuery('');
    onSelectProduct?.(product);
  }

  function handleSearchEnter() {
    if (searchQuery.trim()) {
      onSearchNavigate?.(searchQuery.trim());
      setSearchOpen(false);
      setSearchQuery('');
    }
  }

  const navItem = (active: boolean) =>
    `whitespace-nowrap py-3 text-[13px] transition-colors border-b-2 ${
      active ? 'text-[#F16C10] border-[#F16C10] font-semibold' : 'text-neutral-700 border-transparent hover:text-[#161616]'
    }`;

  return (
    <>
      <header className="w-full bg-white sticky top-0 z-40 border-b border-neutral-200/80">
        {/* Logo + actions row */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-3 h-[76px] md:h-[88px]">
          <button className="flex min-w-0 items-center gap-3" onClick={onNavToHome} aria-label="OSTSOME home">
            <img src={logoImg} alt="OSTSOME" className="h-14 w-14 md:h-16 md:w-16 shrink-0 object-contain rounded-xl" />
            <span className="hidden sm:block text-[13px] leading-snug text-neutral-500 text-left max-w-[230px]">
              Where Malaysia's tech enthusiasts get it first
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            <button
              onClick={openCart}
              className="relative p-2 rounded-full hover:bg-neutral-100 transition-colors"
              aria-label={`Cart (${totalItems} items)`}
            >
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute top-0 right-0 bg-[#F16C10] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center leading-none">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            <div className="relative">
              {user ? (
                <>
                  <button
                    onClick={() => setProfileOpen(o => !o)}
                    className="ml-1 w-9 h-9 rounded-full bg-[#161616] text-white text-xs font-bold flex items-center justify-center hover:bg-[#F16C10] transition"
                    aria-label="My account"
                  >
                    {user.firstName.charAt(0).toUpperCase()}{user.lastName.charAt(0).toUpperCase()}
                  </button>

                  {profileOpen && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 top-12 z-40 w-64 bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden">
                        <div className="bg-[#F6F2EC] px-4 py-4 border-b border-neutral-200">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#161616] text-white text-sm font-bold flex items-center justify-center shrink-0">
                              {user.firstName.charAt(0).toUpperCase()}{user.lastName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-black truncate">{user.firstName} {user.lastName}</p>
                              <p className="text-xs text-neutral-500 truncate">{user.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 mt-3 bg-white border border-[#F16C10]/30 rounded-full px-3 py-1 w-fit">
                            <Crown size={11} className="text-[#F16C10]" />
                            <span className="text-[10px] font-bold text-[#F16C10] uppercase tracking-wider">FOST Friend</span>
                          </div>
                        </div>

                        <div className="py-2">
                          {[
                            { label: 'My Orders',    emoji: '📦', tab: 'orders'  },
                            { label: 'My Profile',   emoji: '👤', tab: 'profile' },
                            { label: 'Saved Items',  emoji: '❤️', tab: 'saved'   },
                            { label: 'Member Perks', emoji: '🏷️', tab: 'perks'   },
                            { label: 'My Warranty',  emoji: '🛡️', tab: 'warranty' },
                          ].map(item => (
                            <button
                              key={item.label}
                              onClick={() => { setProfileOpen(false); onNavToAccount?.(item.tab); }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 transition text-left"
                            >
                              <span>{item.emoji}</span>
                              {item.label}
                            </button>
                          ))}
                        </div>

                        <div className="border-t border-neutral-100 py-2">
                          <button
                            onClick={() => { logout(); setProfileOpen(false); onLogout?.(); }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition text-left font-medium"
                          >
                            <LogOut size={14} />
                            Log out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-1.5 md:gap-2 ml-1">
                  <button
                    onClick={onNavToLogin}
                    className="rounded-full bg-[#161616] text-white text-[12px] md:text-[13px] font-semibold px-3.5 md:px-4 py-2 hover:bg-black transition-colors"
                  >
                    Log in
                  </button>
                  <button
                    onClick={onJoinFost ?? onNavToLogin}
                    className="hidden sm:inline-flex rounded-full border border-[#161616] text-[#161616] text-[13px] font-semibold px-4 py-2 hover:bg-[#161616] hover:text-white transition-colors"
                  >
                    Join FOST
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="max-w-7xl mx-auto relative flex items-center">
          <button
            onClick={() => scrollNav('left')}
            className="md:hidden shrink-0 pl-2 py-3 text-neutral-400 hover:text-[#F16C10] transition-colors z-10"
            aria-label="Scroll menu left"
          >
            <ChevronLeft size={16} />
          </button>
          <div
            ref={navRef}
            className="flex items-center gap-5 md:gap-6 overflow-x-auto md:overflow-visible scrollbar-hide px-2 md:px-8 scroll-smooth"
          >
            <button onClick={onNavToHome} className={navItem(currentPage === 'home')}>Home</button>
            <button onClick={onNavToProducts} className={navItem(currentPage === 'products')}>All Products</button>
            {navLinks.map(cat => {
              const catBrands = brandsByCategory[cat] ?? [];
              return (
                <div key={cat} className="relative group/nav">
                  <button
                    onClick={() => onNavToCategory?.(cat)}
                    className={`${navItem(currentPage === 'nav-category' && currentNavCategory === cat)} inline-flex items-center gap-1`}
                    aria-haspopup={catBrands.length > 1 ? 'true' : undefined}
                  >
                    {cat}
                    {catBrands.length > 1 && <ChevronDown size={13} className="hidden md:block text-neutral-400 group-hover/nav:rotate-180 transition-transform" />}
                  </button>
                  {/* Brand dropdown (desktop hover / keyboard focus). On phones the category page shows brand chips instead. */}
                  {catBrands.length > 1 && (
                    <div className="hidden md:group-hover/nav:block md:group-focus-within/nav:block absolute left-1/2 -translate-x-1/2 top-full z-50 pt-1">
                      <div className="w-56 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
                        <button
                          onClick={() => onNavToCategory?.(cat, null)}
                          className="w-full rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-[#161616] hover:bg-[#F6F2EC]"
                        >
                          All {cat}
                        </button>
                        <div className="my-1 border-t border-neutral-100" />
                        {catBrands.map(([brand, count]) => (
                          <button
                            key={brand}
                            onClick={() => onNavToCategory?.(cat, brand)}
                            className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] text-neutral-700 hover:bg-[#F6F2EC] hover:text-[#161616]"
                          >
                            <span>{brand}</span>
                            <span className="text-[11px] text-neutral-400">{count}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <button onClick={onNavToBrands} className={navItem(currentPage === 'brands' || currentPage === 'brand-detail')}>Brands</button>
            <button
              onClick={onNavToSeasonOffClearance}
              className={`${navItem(currentPage === 'season-off-clearance')} ${currentPage === 'season-off-clearance' ? '' : '!text-neutral-400 hover:!text-[#161616]'}`}
            >
              Now or Never
            </button>
          </div>
          <button
            onClick={() => scrollNav('right')}
            className="md:hidden shrink-0 pr-2 py-3 text-neutral-400 hover:text-[#F16C10] transition-colors z-10"
            aria-label="Scroll menu right"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
          />
          <div className="relative z-10 bg-white w-full shadow-2xl">
            <div className="max-w-3xl mx-auto px-4 py-4">
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleSearchEnter();
                }}
              >
                <div className="flex items-center gap-3">
                  <Search size={20} className="text-neutral-400 shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Search products, brands…"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="flex-1 text-base outline-none py-2 text-black placeholder-neutral-400"
                  />
                  <button
                    type="button"
                    onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                    className="text-neutral-400 hover:text-black transition"
                  >
                    <X size={22} />
                  </button>
                </div>
              </form>
            </div>

            {searchResults.length > 0 && (
              <div className="max-w-3xl mx-auto px-4 pb-4 border-t border-neutral-100">
                {searchResults.map(product => (
                  <button
                    key={product.handle}
                    onClick={() => handleSelectProduct(product)}
                    className="w-full flex items-center gap-4 py-3 hover:bg-neutral-50 rounded-xl px-2 transition text-left"
                  >
                    <div className="w-12 h-12 rounded-lg bg-neutral-100 overflow-hidden shrink-0">
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-full object-contain p-1"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#F16C10] uppercase tracking-wider mb-0.5">{product.vendor}</p>
                      <p className="text-sm font-medium text-black truncate">{product.title}</p>
                    </div>
                    {fostPriceEligible && !isFostExcluded(product.handle) ? (
                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-sm font-bold text-[#F16C10]">RM {getFostPrice(product.price).toFixed(2)}</span>
                        <span className="text-[10px] text-neutral-400 line-through">RM {product.price.toFixed(2)}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-sm font-bold text-black">RM {product.price.toFixed(2)}</span>
                        {!user && !isFostExcluded(product.handle) && (
                          <span className="text-[10px] font-semibold text-[#F16C10]">5% off when you sign up</span>
                        )}
                      </div>
                    )}
                  </button>
                ))}
                <button
                  onClick={handleSearchEnter}
                  className="w-full text-center text-sm text-[#F16C10] font-semibold py-3 hover:underline"
                >
                  See all results for "{searchQuery}" →
                </button>
              </div>
            )}

            {searchQuery.trim().length > 1 && searchResults.length === 0 && (
              <div className="max-w-3xl mx-auto px-4 pb-6 border-t border-neutral-100 pt-4 text-center text-sm text-neutral-400">
                No products found for "{searchQuery}"
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}