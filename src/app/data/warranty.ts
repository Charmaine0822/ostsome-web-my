// Client for the warranty Netlify function.
//   Registration = customer scanned the QR card to get +3 months (nothing broken).
//   Claim        = customer's item has a problem.
export type WarrantyClaim = {
  claimId: string; orderId: string; name: string; phone: string; address: string; issue: string;
  status: string; submittedAt: string; updatedAt: string; trackingNumber: string;
  hasInvoice: boolean; editable: boolean;
};

// Keep these in sync with the Status dropdown in the Google Sheet (warranty-apps-script.gs).
export const WARRANTY_STATUS_STYLE: Record<string, string> = {
  'Submitted': 'bg-neutral-100 text-neutral-600',
  'New': 'bg-neutral-100 text-neutral-600',
  'Item shipped by customer': 'bg-blue-50 text-blue-600',
  'Item received': 'bg-blue-50 text-blue-600',
  'Processing': 'bg-amber-50 text-amber-600',
  'Received': 'bg-blue-50 text-blue-600',
  'In Progress': 'bg-amber-50 text-amber-600',
  'Completed': 'bg-green-50 text-green-600',
  'Rejected': 'bg-red-50 text-red-600',
};

export async function warrantyPost<T = any>(body: object): Promise<T> {
  const res = await fetch('/.netlify/functions/warranty-submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data as T;
}

// Shrinks the invoice screenshot so it uploads quickly on mobile data.
export async function compressImage(file: File) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return { mime: 'image/jpeg', data: canvas.toDataURL('image/jpeg', 0.75).split(',')[1] };
}

export const listClaims = (token: string) =>
  warrantyPost<{ claims: WarrantyClaim[] }>({ customerAccessToken: token, action: 'list' });

export type ClaimFields = { orderId: string; name: string; phone: string; address: string; issue: string };
export const updateClaim = (token: string, claimId: string, f: ClaimFields, invoice?: { mime: string; data: string }) =>
  warrantyPost({ customerAccessToken: token, action: 'update', claimId, ...f, invoice });

export const sendClaimTracking = (token: string, claimId: string, orderId: string, trackingNumber: string) =>
  warrantyPost({ customerAccessToken: token, action: 'tracking', claimId, orderId, trackingNumber });

// ── Registrations (QR card → +3 months) ───────────────────────────────────
export type WarrantyRegistration = {
  regId: string; orderId: string; platform: string; product: string; status: string;
  registeredAt: string; orderDate: string; warrantyUntil: string; extendedUntil: string;
};

export const REG_STATUS_STYLE: Record<string, string> = {
  'Approved': 'bg-green-50 text-green-600',
  'Needs check': 'bg-amber-50 text-amber-600',
  'Rejected': 'bg-red-50 text-red-600',
};

export const REGISTER_WITHIN_DAYS = 30;
export const PLATFORMS = ['Shopee', 'Lazada', 'TikTok', 'Decathlon', 'OSTSOME Website'];
export const BRANDS = ['Sennheiser', 'Satechi', 'Skullcandy', 'Therabody', 'Cleer', 'Looki', 'Arzopa', 'SwitchBot', 'Other'];

// Shopee order IDs start with the order date: 261210H0QF797Q → 2026-12-10. Returns 'yyyy-mm-dd' or ''.
export function shopeeOrderDate(orderId: string) {
  const m = /^(\d{2})(\d{2})(\d{2})[0-9A-Z]{6,}$/i.exec(orderId.trim());
  if (!m) return '';
  const y = 2000 + Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  return dt.getMonth() === mo - 1 && dt.getDate() === d ? `${y}-${m[2]}-${m[3]}` : '';
}

// Where the visitor came from. The QR card link carries ?src=card1212 (one code per print batch).
// Saved when the site first loads, before the address bar is tidied up, and kept for 7 days so it
// survives the FOST sign-up / log-in step.
const SRC_KEY = 'ostsome_warranty_src';
let startTab: 'register' | 'claim' = 'register';
export function captureWarrantySource() {
  try {
    const u = new URL(window.location.href);
    if (/^\/warranty\/claim/.test(u.pathname) || u.searchParams.has('claim')) startTab = 'claim';
    const src = (u.searchParams.get('src') || '').replace(/[^\w\-]/g, '').slice(0, 40);
    if (src) localStorage.setItem(SRC_KEY, JSON.stringify({ src, at: Date.now() }));
    // Opened /warranty straight from outside the site (no referrer): almost always a QR scan.
    else if (u.pathname.startsWith('/warranty') && !document.referrer && !getWarrantySource())
      localStorage.setItem(SRC_KEY, JSON.stringify({ src: 'direct-link (likely QR)', at: Date.now() }));
  } catch { /* storage blocked: source is recorded as "website" */ }
}
export function getWarrantySource() {
  try {
    const v = JSON.parse(localStorage.getItem(SRC_KEY) || 'null');
    return v && Date.now() - v.at < 7 * 864e5 ? String(v.src) : '';
  } catch { return ''; }
}
export const getStartTab = () => startTab;

export type RegistrationFields = { orderId: string; platform: string; product: string; phone: string; name: string; orderDate: string };
export const registerWarranty = (token: string, f: RegistrationFields, invoice?: { mime: string; data: string }) =>
  warrantyPost<{ registration: WarrantyRegistration; alreadyRegistered?: boolean }>({ customerAccessToken: token, action: 'register', ...f, source: getWarrantySource() || 'website', invoice });

export const listRegistrations = (token: string) =>
  warrantyPost<{ registrations: WarrantyRegistration[] }>({ customerAccessToken: token, action: 'registrations' });

export const fmtDate = (ymd: string) => {
  const d = new Date(ymd.length === 10 ? ymd + 'T00:00:00' : ymd);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

// ── Form checks shown next to each field (red box + short message) ─────────
export const inputCls = 'w-full border border-neutral-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#F16C10] transition text-black bg-white';
export const badCls = '!border-red-400 bg-red-50';
export const fieldCls = (bad?: string) => `${inputCls} mt-1 font-normal ${bad ? badCls : ''}`;
export const digitCount = (v: string) => (v.match(/\d/g) || []).length;

export type ClaimFields = { orderId: string; name: string; phone: string; address: string; issue: string };
export function checkClaim(f: ClaimFields): Record<string, string> {
  const e: Record<string, string> = {};
  if (!f.orderId.trim()) e.orderId = 'Please enter your Order ID.';
  else if (f.orderId.trim().length < 2) e.orderId = 'Please enter a valid Order ID.';
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!f.phone.trim()) e.phone = 'Please enter your contact number.';
  else if (digitCount(f.phone) < 6) e.phone = 'Please enter a valid contact number.';
  if (f.address.trim().length < 5) e.address = f.address.trim() ? 'Please enter your full address.' : 'Please enter your address.';
  if (f.issue.trim().length < 5) e.issue = f.issue.trim() ? 'Please tell us a little more about the issue.' : 'Please describe the issue.';
  return e;
}
export const CHECK_FIELDS_MSG = 'Please check the fields highlighted in red.';
// Brings the first red field into view after a failed submit.
export function scrollToFirstError() {
  setTimeout(() => document.querySelector('[data-check-form] .bg-red-50')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
}
