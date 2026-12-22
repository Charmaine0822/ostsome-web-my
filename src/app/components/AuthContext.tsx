import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCustomerOrderCount } from '../data/shopify';

export type AuthUser = {
  firstName: string;
  lastName: string;
  email: string;
  shopifyToken?: string; // Shopify customer access token
};

type AuthView = 'login' | 'signup';

type AuthContextType = {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => void;
  shopifyToken: string | null;
  // Orders the logged-in customer has placed (null = guest or not loaded yet).
  orderCount: number | null;
  // Whether FOST 5% prices should be shown. FOST 5% is a FIRST-ORDER perk:
  //   - guests: true  (they see the member price as a hook; checkout requires sign-up)
  //   - logged in, 0 orders: true
  //   - logged in, has ordered before: false (Shopify won't apply FOST5 again)
  fostPriceEligible: boolean;
  // Open the login / sign-up modal from anywhere (e.g. guest clicking checkout).
  requestAuth: (view?: AuthView) => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = 'ostsome_customer_token';
const USER_KEY  = 'ostsome_customer_user';
const ORDER_COUNT_KEY = 'ostsome_customer_order_count';
export const AUTH_REQUEST_EVENT = 'ostsome:request-auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const [shopifyToken, setShopifyToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY)
  );

  // Cached so returning members don't briefly see FOST prices on page load.
  const [orderCount, setOrderCount] = useState<number | null>(() => {
    const saved = localStorage.getItem(ORDER_COUNT_KEY);
    return saved !== null && saved !== '' ? Number(saved) : null;
  });

  const refreshOrderCount = useCallback(async (token: string) => {
    const n = await getCustomerOrderCount(token);
    if (n === null) return;
    setOrderCount(n);
    localStorage.setItem(ORDER_COUNT_KEY, String(n));
    // Shopify only applies FOST5 to the segment "tag fost-member AND 0 orders".
    // Sign-up already tags new accounts, but older / Shopify-created accounts
    // that log in here may be missing the tag — add it so the price shown on
    // site matches checkout. The function is idempotent and refuses anyone
    // who has already ordered. Once per token per browser.
    const flagKey = `ostsome_fost_tagged_${token.slice(-12)}`;
    if (n === 0 && !localStorage.getItem(flagKey)) {
      try {
        const res = await fetch('/.netlify/functions/tag-fost-member', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ customerAccessToken: token }),
        });
        if (res.ok) localStorage.setItem(flagKey, '1');
      } catch (err) {
        console.error('FOST tag check failed', err);
      }
    }
  }, []);

  // Fetch on load / login, and again whenever the tab regains focus
  // (e.g. coming back from Shopify checkout after placing the first order).
  useEffect(() => {
    if (!shopifyToken) return;
    refreshOrderCount(shopifyToken);
    const onFocus = () => refreshOrderCount(shopifyToken);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [shopifyToken, refreshOrderCount]);

  function login(u: AuthUser) {
    setUser(u);
    if (u.shopifyToken) {
      setShopifyToken(u.shopifyToken);
      localStorage.setItem(TOKEN_KEY, u.shopifyToken);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(u));
  }

  function logout() {
    setUser(null);
    setShopifyToken(null);
    setOrderCount(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ORDER_COUNT_KEY);
  }

  const requestAuth = useCallback((view: AuthView = 'signup') => {
    window.dispatchEvent(new CustomEvent<AuthView>(AUTH_REQUEST_EVENT, { detail: view }));
  }, []);

  // Unknown count for a logged-in user (still loading) counts as eligible;
  // it corrects itself as soon as the count arrives.
  // Guests see the normal price (with a "Sign in for FOST price" hint);
  // the FOST 5% price shows once they are logged in.
  const fostPriceEligible = !!user && (orderCount === null || orderCount === 0);

  return (
    <AuthContext.Provider value={{ user, login, logout, shopifyToken, orderCount, fostPriceEligible, requestAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
