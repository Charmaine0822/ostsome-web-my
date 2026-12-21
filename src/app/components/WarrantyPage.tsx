import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Crown, LogIn, ChevronLeft, Check, Upload, Clock, Wrench, AlertCircle } from 'lucide-react';
import { useAuth } from './AuthContext';
import { warrantyPost as post, compressImage, registerWarranty, listRegistrations, shopeeOrderDate, getStartTab, fmtDate, PLATFORMS, BRANDS, REGISTER_WITHIN_DAYS, REG_STATUS_STYLE, inputCls, fieldCls, digitCount, checkClaim, CHECK_FIELDS_MSG, scrollToFirstError } from '../data/warranty';
import type { WarrantyRegistration } from '../data/warranty';
import { MyWarranty } from './MyWarranty';

type WarrantyPageProps = { onBack?: () => void; onJoin?: () => void; onLogin?: () => void; onViewClaims?: () => void };


function FieldError({ msg }: { msg?: string }) {
  return msg ? <span className="flex items-center gap-1 text-xs font-normal text-red-500 mt-1"><AlertCircle size={12} /> {msg}</span> : null;
}

function WarrantyOfficeInfo() {
  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-5 text-sm text-neutral-700 leading-relaxed">
      <p className="text-black font-bold mb-3">Where to send your item</p>
      <p className="font-semibold text-black mb-1">Option 1: Self-delivery via courier</p>
      <p className="text-neutral-500 mb-3">Shipping fees are to be borne by the buyer. Please courier the malfunctioning item to our office for quality check / warranty claim after submitting your request.</p>
      <p className="font-semibold text-black mb-1">Option 2: Walk-in to our office</p>
      <p className="text-neutral-500 mb-3">Monday – Friday, 9:30 AM – 4:00 PM (except public holidays). Please bring the malfunctioning product and a screenshot of your Shopee invoice (if available). Make sure the address on the invoice matches your return address. Kindly inform our operations team of the issue on arrival.</p>
      <div className="border-t border-neutral-100 pt-3">
        <p className="font-semibold text-black">StreamCast Asia</p>
        <p>No. 93-1, Block H, Jaya One,<br />No. 72A, Jalan Universiti,<br />Section 13, 46200 Petaling Jaya, Selangor</p>
        <p className="mt-2"><span className="font-semibold text-black">Office Hotline:</span> +603-7931 5927<br /><span className="font-semibold text-black">Operation Hours:</span> 9:30 AM – 4:00 PM (Mon–Fri, except public holidays)</p>
      </div>
    </div>
  );
}

function ClaimForm({ onViewClaims, onSubmitted }: { onViewClaims?: () => void; onSubmitted?: () => void }) {
  const { user, shopifyToken } = useAuth();
  const [f, setF] = useState({ orderId: '', name: user ? `${user.firstName} ${user.lastName}`.trim() : '', phone: '', address: '', issue: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [claimId, setClaimId] = useState('');
  const [tracking, setTracking] = useState('');
  const [trackingDone, setTrackingDone] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setF(p => ({ ...p, [k]: e.target.value })); setErrs(p => ({ ...p, [k]: '' })); };

  const submit = async () => {
    setError('');
    const bad = checkClaim(f);
    setErrs(bad);
    if (Object.keys(bad).length) { setError(CHECK_FIELDS_MSG); scrollToFirstError(); return; }
    setBusy(true);
    try {
      const invoice = file ? await compressImage(file) : undefined;
      const r = await post({ customerAccessToken: shopifyToken, action: 'submit', ...f, invoice });
      setClaimId(r.claimId);
      onSubmitted?.();
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    setBusy(false);
  };

  const sendTracking = async () => {
    setError(''); setBusy(true);
    try { await post({ customerAccessToken: shopifyToken, action: 'tracking', claimId, orderId: f.orderId, trackingNumber: tracking }); setTrackingDone(true); }
    catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    setBusy(false);
  };

  return claimId ? (
          <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-6">
            <p className="flex items-center gap-2 text-green-600 font-bold mb-2"><Check size={18} /> Request received</p>
            <p className="text-sm text-neutral-600 mb-1">Your claim number is <span className="font-bold text-black">{claimId}</span>. Our team will contact you.</p>
            <p className="text-sm text-neutral-500 flex items-center gap-1.5 mb-6"><Clock size={14} /> Processing time: approximately 1–2 weeks, depending on the situation.</p>
            <button onClick={onViewClaims} className="text-sm font-semibold text-[#F16C10] hover:underline mb-6">View my warranty claims</button>
            <div className="mb-6"><WarrantyOfficeInfo /></div>
            <div className="border-t border-neutral-200 pt-5">
              <p className="text-black font-bold text-sm mb-1">Shipped out your item?</p>
              <p className="text-neutral-500 text-sm mb-3">Please send us the tracking number after you have shipped it out.</p>
              {trackingDone ? <p className="text-green-600 text-sm font-semibold">Tracking number saved. Thank you!</p> : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <input className={inputCls} placeholder="Tracking number" value={tracking} onChange={e => setTracking(e.target.value)} />
                  <button onClick={sendTracking} disabled={busy || tracking.trim().length < 3} className="bg-black text-white px-6 py-3 rounded-full font-bold text-sm disabled:opacity-50 shrink-0">Submit</button>
                </div>
              )}
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
            </div>
          </div>
  ) : (
          <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-6 grid gap-4" data-check-form>
            <p className="flex items-center gap-2 text-green-600 text-sm font-bold"><Check size={16} /> Logged in as {user.email}</p>
            <button onClick={onViewClaims} className="text-left text-sm font-semibold text-[#F16C10] hover:underline">View my previous warranty claims</button>
            <label className="text-sm font-semibold">Order ID *<input className={fieldCls(errs.orderId)} value={f.orderId} onChange={set('orderId')} placeholder="Shopee / Lazada / website order ID" /><FieldError msg={errs.orderId} /></label>
            <label className="text-sm font-semibold">Name *<input className={fieldCls(errs.name)} value={f.name} onChange={set('name')} /><FieldError msg={errs.name} /></label>
            <label className="text-sm font-semibold">Contact Number *<input className={fieldCls(errs.phone)} value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="Your phone number" /><FieldError msg={errs.phone} /></label>
            <label className="text-sm font-semibold">Address (for returning purpose) *<textarea className={fieldCls(errs.address)} rows={3} value={f.address} onChange={set('address')} /><FieldError msg={errs.address} /></label>
            <label className="text-sm font-semibold">Reason / Issue of Warranty *<textarea className={fieldCls(errs.issue)} rows={4} value={f.issue} onChange={set('issue')} placeholder="Describe the problem" /><FieldError msg={errs.issue} /></label>
            <div>
              <p className="text-sm font-semibold mb-1">Screenshot of Shopee invoice (if available)</p>
              <label className="flex items-center gap-2 border border-dashed border-neutral-300 rounded-xl px-4 py-3 text-sm text-neutral-500 cursor-pointer hover:border-[#F16C10]">
                <Upload size={16} /> {file ? file.name : 'Choose an image'}
                <input type="file" accept="image/*" className="hidden" onChange={e => setFile(e.target.files?.[0] ?? null)} />
              </label>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button onClick={submit} disabled={busy} className="bg-[#F16C10] hover:bg-[#d65f0e] disabled:opacity-60 text-white px-6 py-3.5 rounded-xl font-bold text-sm transition">{busy ? 'Submitting…' : 'Submit warranty claim'}</button>
            <p className="text-xs text-neutral-500">Please send us the tracking number after you have shipped out the item. Warranty processing time: approximately 1–2 weeks, depending on the situation.</p>
            <WarrantyOfficeInfo />
          </div>
  );
}

function RegisterForm({ onViewClaims, onRegistered }: { onViewClaims?: () => void; onRegistered?: () => void }) {
  const { user, shopifyToken } = useAuth();
  const [f, setF] = useState({ orderId: '', platform: 'Shopee', brand: 'Sennheiser', model: '', phone: '', orderDate: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ reg: WarrantyRegistration; again: boolean } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF(p => ({ ...p, [k]: e.target.value })); setErrs(p => ({ ...p, [k]: '' })); };
  const isShopee = f.platform === 'Shopee';
  const autoDate = isShopee ? shopeeOrderDate(f.orderId) : '';
  const showDate = !isShopee || (f.orderId.trim().length > 5 && !autoDate) || !!errs.orderDate;

  const submit = async () => {
    setError('');
    const bad: Record<string, string> = {};
    const oid = f.orderId.replace(/\s+/g, '');
    if (!oid) bad.orderId = 'Please enter your Order ID.';
    else if (oid.length < 5) bad.orderId = 'Please enter your full Order ID (at least 5 characters).';
    if (!autoDate && !f.orderDate) bad.orderDate = 'Please enter your order date.';
    if (!f.model.trim()) bad.model = 'Please enter the product model.';
    if (!f.phone.trim()) bad.phone = 'Please enter your contact number.';
    else if (digitCount(f.phone) < 6) bad.phone = 'Please enter a valid contact number.';
    if (!file) bad.file = 'Please upload a screenshot of your invoice / order.';
    setErrs(bad);
    if (Object.keys(bad).length) { setError(CHECK_FIELDS_MSG); scrollToFirstError(); return; }
    setBusy(true);
    try {
      const invoice = file ? await compressImage(file) : undefined;
      const r = await registerWarranty(shopifyToken!, {
        orderId: f.orderId.trim(), platform: f.platform, product: `${f.brand} – ${f.model.trim()}`, phone: f.phone.trim(),
        name: user ? `${user.firstName} ${user.lastName}`.trim() : '', orderDate: autoDate || f.orderDate,
      }, invoice);
      setDone({ reg: r.registration, again: !!r.alreadyRegistered });
      onRegistered?.();
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    setBusy(false);
  };

  if (done) {
    const { reg, again } = done;
    const ok = reg.status === 'Approved';
    return (
      <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-6">
        <p className={`flex items-center gap-2 font-bold mb-3 ${ok ? 'text-green-600' : 'text-amber-600'}`}>
          {ok ? <Check size={18} /> : <Clock size={18} />}
          {again ? 'This order is already registered' : ok ? 'Extended warranty registered!' : 'Registration received'}
        </p>
        <div className="bg-white border border-neutral-200 rounded-xl p-4 text-sm grid gap-1.5 mb-4">
          <p><span className="text-neutral-500">Order:</span> <span className="font-semibold text-black">{reg.orderId}</span></p>
          <p><span className="text-neutral-500">Product:</span> {reg.product}</p>
          {reg.orderDate && <p><span className="text-neutral-500">Order date:</span> {fmtDate(reg.orderDate)}</p>}
          {ok && reg.extendedUntil && <p className="text-base pt-1"><span className="text-neutral-500 text-sm">Warranty valid until:</span> <span className="font-bold text-[#F16C10]">{fmtDate(reg.extendedUntil)}</span></p>}
          <p className="pt-1"><span className={`text-xs font-bold px-3 py-1 rounded-full ${REG_STATUS_STYLE[reg.status] ?? REG_STATUS_STYLE['Needs check']}`}>{reg.status}</span></p>
        </div>
        <p className="text-sm text-neutral-600 mb-4">
          {ok ? 'Thank you for registering! A confirmation email is on its way (it may land in another folder). Need a repair later? Just choose “Warranty claim” here.'
              : 'Our team will verify your order and email you once your extended warranty is confirmed.'}
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <button onClick={onViewClaims} className="text-sm font-semibold text-[#F16C10] hover:underline">View my warranty</button>
          <button onClick={() => { setDone(null); setFile(null); setErrs({}); setError(''); setF(p => ({ ...p, orderId: '', model: '', orderDate: '' })); }} className="text-sm font-semibold text-[#F16C10] hover:underline">Register another order</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-6 grid gap-4" data-check-form>
      <p className="flex items-center gap-2 text-green-600 text-sm font-bold"><Check size={16} /> Logged in as {user?.email}</p>
      <p className="text-sm text-neutral-600">Register within <strong>{REGISTER_WITHIN_DAYS} days of your order date</strong> to add 3 months to your warranty. This is only a registration, so you don’t need to send us your product.</p>
      <label className="text-sm font-semibold">Purchase platform *
        <select className={`${inputCls} mt-1 font-normal`} value={f.platform} onChange={set('platform')}>{PLATFORMS.map(p => <option key={p}>{p}</option>)}</select>
      </label>
      <label className="text-sm font-semibold">Order ID *
        <input className={fieldCls(errs.orderId)} value={f.orderId} onChange={set('orderId')} placeholder={isShopee ? 'e.g. 261210H0QF797Q' : 'Your order number'} />
        {isShopee && autoDate && <span className="block text-xs font-normal text-green-600 mt-1">Order date: {fmtDate(autoDate)}</span>}
        <FieldError msg={errs.orderId} />
      </label>
      {showDate && (
        <label className="text-sm font-semibold">Order date *
          <input type="date" className={fieldCls(errs.orderDate)} value={f.orderDate} onChange={set('orderDate')} max={new Date().toISOString().slice(0, 10)} />
          <FieldError msg={errs.orderDate} />
        </label>
      )}
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm font-semibold">Brand *
          <select className={`${inputCls} mt-1 font-normal`} value={f.brand} onChange={set('brand')}>{BRANDS.map(b => <option key={b}>{b}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Product model *
          <input className={fieldCls(errs.model)} value={f.model} onChange={set('model')} placeholder="e.g. MOMENTUM 4" />
          <FieldError msg={errs.model} />
        </label>
      </div>
      <label className="text-sm font-semibold">Contact Number *<input className={fieldCls(errs.phone)} value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="Your phone number" /><FieldError msg={errs.phone} /></label>
      <div>
        <p className="text-sm font-semibold mb-1">Screenshot of invoice / order *</p>
        <label className={`flex items-center gap-2 border border-dashed rounded-xl px-4 py-3 text-sm text-neutral-500 cursor-pointer hover:border-[#F16C10] ${errs.file ? 'border-red-400 bg-red-50' : 'border-neutral-300'}`}>
          <Upload size={16} /> {file ? file.name : 'Choose an image'}
          <input type="file" accept="image/*" className="hidden" onChange={e => { setFile(e.target.files?.[0] ?? null); setErrs(p => ({ ...p, file: '' })); }} />
        </label>
        <FieldError msg={errs.file} />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button onClick={submit} disabled={busy} className="bg-[#F16C10] hover:bg-[#d65f0e] disabled:opacity-60 text-white px-6 py-3.5 rounded-xl font-bold text-sm transition">{busy ? 'Registering…' : 'Register +3 months warranty'}</button>
    </div>
  );
}

export function WarrantyPage({ onBack, onJoin, onLogin, onViewClaims }: WarrantyPageProps) {
  const { user, shopifyToken } = useAuth();
  const [tab, setTab] = useState<'register' | 'claim'>(getStartTab);
  const [regs, setRegs] = useState<WarrantyRegistration[] | null>(null);
  const [listKey, setListKey] = useState(0);
  const tabCls = (on: boolean) => `flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition ${on ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-black'}`;

  const loadRegs = useCallback(() => {
    if (!shopifyToken) { setRegs(null); return; }
    listRegistrations(shopifyToken).then(r => setRegs(r.registrations)).catch(() => setRegs([]));
  }, [shopifyToken]);
  useEffect(loadRegs, [loadRegs]);
  const refresh = () => { loadRegs(); setListKey(k => k + 1); };

  return (
    <section className="bg-white min-h-[70vh]">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-[#F16C10] transition-colors"><ChevronLeft size={16} /> Back</button>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-8 pb-16">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#F16C10]/10 flex items-center justify-center mx-auto mb-5"><ShieldCheck className="text-[#F16C10]" size={28} strokeWidth={1.5} /></div>
          <h1 className="text-3xl lg:text-4xl font-bold text-black mb-3">OSTSOME Warranty</h1>
          <div className="inline-flex items-center gap-2 bg-[#F16C10]/10 border border-[#F16C10]/30 px-4 py-2 rounded-full mb-4">
            <Crown className="text-[#F16C10]" size={14} />
            <span className="text-[#F16C10] font-semibold text-xs uppercase tracking-wider">FOST members · +3 months on all brands</span>
          </div>
          <p className="text-neutral-600 text-sm leading-relaxed">1 year warranty (Satechi and selected Sennheiser models: 2 years), counted from your order date. FOST members who register within {REGISTER_WITHIN_DAYS} days of ordering get an extra 3 months.</p>
        </div>

        <div className="flex gap-1 bg-neutral-100 p-1 rounded-2xl mb-3">
          <button onClick={() => setTab('register')} className={tabCls(tab === 'register')}><ShieldCheck size={16} /> Register +3 months</button>
          <button onClick={() => setTab('claim')} className={tabCls(tab === 'claim')}><Wrench size={16} /> Warranty claim</button>
        </div>
        <p className="text-xs text-neutral-500 mb-6 flex items-start gap-1.5"><AlertCircle size={14} className="shrink-0 mt-px" />
          {tab === 'register' ? 'Just received your order? Register here to extend your warranty. Nothing needs to be faulty.' : 'Only use this if your product has a problem and needs repair or replacement.'}
        </p>

        {!user ? (
          <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-6">
            <p className="text-black font-bold text-sm mb-2">Step 1: Register or log in</p>
            <p className="text-neutral-500 text-sm mb-6">Once you're logged in, the form will appear here.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={onJoin} className="bg-[#F16C10] hover:bg-[#d65f0e] text-white px-6 py-3 rounded-xl font-bold text-sm transition">Join FOST — It's Free</button>
              <button onClick={onLogin} className="border-2 border-neutral-200 hover:border-neutral-400 text-black px-6 py-3 rounded-full font-semibold text-sm transition flex items-center justify-center gap-2"><LogIn size={16} /> Already a member? Log in</button>
            </div>
          </div>
        ) : (
          <>
            {tab === 'register'
              ? (regs === null ? <p className="text-sm text-neutral-400">Loading…</p> : <RegisterForm onViewClaims={onViewClaims} onRegistered={refresh} />)
              : <ClaimForm onViewClaims={onViewClaims} onSubmitted={refresh} />}
            <div className="border-t border-neutral-200 mt-10 pt-8">
              <MyWarranty key={listKey} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
