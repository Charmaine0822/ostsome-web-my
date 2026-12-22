import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, X, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { compressImage } from '../../data/warranty';

// Customer setup photos: only photos marked "Approved" in the Google Sheet
// are returned by the setup-photos function, so nothing shows without review.
export type SetupPhoto = { image: string; name: string; comment: string };

export function useApprovedSetupPhotos() {
  const [photos, setPhotos] = useState<SetupPhoto[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetch('/.netlify/functions/setup-photos')
      .then(r => (r.ok ? r.json() : { photos: [] }))
      .then(d => { if (!cancelled) setPhotos(Array.isArray(d.photos) ? d.photos : []); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);
  return photos;
}

export function SetupPhotoTile({ photo }: { photo: SetupPhoto }) {
  return (
    <figure className="relative aspect-square rounded-2xl overflow-hidden bg-[#EEE8E0]">
      <img src={photo.image} alt={`${photo.name}'s setup`} className="h-full w-full object-cover" loading="lazy" />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 pt-10 text-white">
        <p className="text-[12.5px] leading-snug line-clamp-3">“{photo.comment}”</p>
        <p className="mt-1 text-[11px] font-semibold text-white/75">{photo.name}</p>
      </figcaption>
    </figure>
  );
}

export function ShareSetupTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="aspect-square w-full rounded-2xl border-[1.5px] border-dashed border-[#F16C10]/60 bg-white/60 flex flex-col items-center justify-center gap-2 text-[#F16C10] hover:bg-white transition-colors"
    >
      <ImagePlus size={24} strokeWidth={1.6} />
      <span className="text-[13px] font-semibold">Share your setup</span>
    </button>
  );
}

export function SetupUploadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, shopifyToken, requestAuth } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) { setFile(null); setPreview(null); setComment(''); setConsent(false); setError(null); setDone(false); }
  }, [open]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  if (!open) return null;

  const pick = (f: File | undefined) => {
    setError(null);
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(f.type) && !/\.(jpe?g|png|heic|webp)$/i.test(f.name)) {
      setError('Please choose a photo (JPG or PNG).'); return;
    }
    setFile(f); setPreview(URL.createObjectURL(f));
  };

  const submit = async () => {
    if (!file) { setError('Please add a photo first.'); return; }
    if (comment.trim().length < 3) { setError('Please tell us a little about your setup.'); return; }
    if (!consent) { setError('Please tick the box so we can show your photo.'); return; }
    setBusy(true); setError(null);
    try {
      const photo = await compressImage(file);
      const res = await fetch('/.netlify/functions/setup-photos', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerAccessToken: shopifyToken, comment: comment.trim(), consent: true, photo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not send your photo. Please try again.');
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="setup-title" className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-2 hover:bg-neutral-100"><X size={20} /></button>

        {!user ? (
          <div className="pt-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FDEBDD]"><Camera size={20} className="text-[#F16C10]" /></div>
            <h2 id="setup-title" className="mt-4 text-[20px] font-bold tracking-tight text-[#161616]">Share your setup</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-neutral-600">Photo sharing is for FOST friends. Please log in or sign up first, it only takes a minute.</p>
            <div className="mt-5 flex gap-2">
              <button onClick={() => { onClose(); requestAuth('login'); }} className="flex-1 rounded-full bg-[#161616] py-3 text-[14px] font-semibold text-white hover:bg-black">Log in</button>
              <button onClick={() => { onClose(); requestAuth('signup'); }} className="flex-1 rounded-full border border-[#161616] py-3 text-[14px] font-semibold text-[#161616] hover:bg-[#161616] hover:text-white">Join FOST</button>
            </div>
          </div>
        ) : done ? (
          <div className="pt-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50"><Check size={22} className="text-green-600" /></div>
            <h2 id="setup-title" className="mt-4 text-[20px] font-bold tracking-tight text-[#161616]">Thank you!</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-neutral-600">We've received your photo. Our team will take a look, and it may appear on our homepage soon.</p>
            <button onClick={onClose} className="mt-5 w-full rounded-full bg-[#161616] py-3 text-[14px] font-semibold text-white hover:bg-black">Done</button>
          </div>
        ) : (
          <>
            <h2 id="setup-title" className="text-[20px] font-bold tracking-tight text-[#161616] pr-8">Share your setup</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-600">
              Show us how you use your gear. We'll take a look and may add it to our homepage. Our favourite each month gets bonus points as a thank-you.
            </p>

            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => pick(e.target.files?.[0])} />
            {preview ? (
              <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl bg-[#F6F2EC]">
                <img src={preview} alt="Your photo" className="h-full w-full object-cover" />
                <button type="button" onClick={() => inputRef.current?.click()} className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-[#161616] hover:bg-white">Change photo</button>
              </div>
            ) : (
              <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-[#d8cfc3] bg-[#F6F2EC] text-neutral-500 hover:border-[#F16C10] hover:text-[#F16C10] transition-colors">
                <ImagePlus size={26} strokeWidth={1.5} />
                <span className="text-[13px] font-semibold">Add a photo</span>
                <span className="text-[11.5px]">JPG or PNG</span>
              </button>
            )}

            <label htmlFor="setup-comment" className="mt-4 block text-[12px] font-semibold uppercase tracking-[0.1em] text-neutral-600">Your comment</label>
            <textarea
              id="setup-comment"
              value={comment}
              onChange={e => setComment(e.target.value.slice(0, 200))}
              rows={3}
              placeholder="What do you love about your setup?"
              className="mt-2 w-full resize-none rounded-2xl border border-neutral-300 px-4 py-3 text-[14px] outline-none focus:border-[#161616]"
            />
            <p className="mt-1 text-right text-[11px] text-neutral-400">{comment.length}/200</p>

            <label className="mt-2 flex items-start gap-2.5 text-[12.5px] leading-snug text-neutral-600 cursor-pointer">
              <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#F16C10]" />
              <span>I agree that OSTSOME may show this photo and comment on its website, with my name shortened (for example, A***).</span>
            </label>

            {error && <p className="mt-3 text-[13px] text-red-600">{error}</p>}

            <button
              type="button"
              onClick={submit}
              disabled={busy}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#161616] py-3.5 text-[14px] font-semibold text-white hover:bg-black disabled:opacity-60"
            >
              {busy ? <><Loader2 size={16} className="animate-spin" /> Sending…</> : 'Send for review'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
