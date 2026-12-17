import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { Container, Eyebrow, PillButton } from './shared';

// FOST Hour = every Friday, 12:00–13:00 Malaysia time (UTC+8).
const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;

export function getFostHourState(now = Date.now()) {
  const myt = new Date(now + MYT_OFFSET_MS); // read with getUTC* = Malaysia clock
  const day = myt.getUTCDay(); // 5 = Friday
  const minutesToday = myt.getUTCHours() * 60 + myt.getUTCMinutes();
  const live = day === 5 && minutesToday >= 12 * 60 && minutesToday < 13 * 60;

  // Next Friday 12:00 MYT
  let daysAhead = (5 - day + 7) % 7;
  if (daysAhead === 0 && minutesToday >= 12 * 60) daysAhead = 7;
  const target = Date.UTC(myt.getUTCFullYear(), myt.getUTCMonth(), myt.getUTCDate() + daysAhead, 12, 0, 0) - MYT_OFFSET_MS;
  const diff = Math.max(0, target - now);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    live,
    days: pad(Math.floor(diff / 86_400_000)),
    hours: pad(Math.floor((diff % 86_400_000) / 3_600_000)),
    mins: pad(Math.floor((diff % 3_600_000) / 60_000)),
  };
}

export function useFostHour() {
  const [state, setState] = useState(() => getFostHourState());
  useEffect(() => {
    const t = setInterval(() => setState(getFostHourState()), 20_000);
    return () => clearInterval(t);
  }, []);
  return state;
}

type Props = { onExplore: () => void; onJoin: () => void; onSeeFriday: () => void };

export function HomeHero({ onExplore, onJoin, onSeeFriday }: Props) {
  const { user } = useAuth();
  const fostHour = useFostHour();

  return (
    <section className="bg-[#161616] text-white">
      <Container className="py-8 md:py-20 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5 md:gap-10 lg:gap-16 items-center">
        <div>
          <Eyebrow>For FOST Friends</Eyebrow>
          <h1 className="mt-3 md:mt-4 text-[30px] leading-[1.08] md:text-[56px] font-bold tracking-tight">
            Discover What's Next.<br />Before Everyone Else.
          </h1>
          <p className="md:hidden mt-3 text-[14px] leading-relaxed text-white/70">
            The newest audio, creator and smart-life gear, first look for FOST friends.
          </p>
          <p className="hidden md:block mt-5 max-w-xl text-base leading-relaxed text-white/70">
            Every visit brings something new. We try the newest audio, creator and smart-life gear before it lands in Malaysia,
            and FOST friends get the first look, plus a little treat every Friday at noon.
          </p>
          <div className="mt-5 md:mt-8 flex flex-wrap gap-2.5 md:gap-3">
            <PillButton variant="orange" onClick={onExplore}>Explore What's New</PillButton>
            {!user && <PillButton variant="outline-light" onClick={onJoin}>Become a FOST Friend</PillButton>}
          </div>
        </div>

        <button
          onClick={onSeeFriday}
          className="text-left rounded-2xl border border-white/15 bg-white/[0.04] p-4 md:p-6 hover:border-white/30 transition-colors"
        >
          <div className="flex items-center justify-between">
            <Eyebrow>FOST Hour</Eyebrow>
            <span className="text-[11px] text-white/50">Every Friday</span>
          </div>
          <p className="mt-1 md:mt-3 text-[20px] md:text-[28px] font-bold tracking-tight">Fri · 12–1 pm</p>
          <p className="hidden md:block mt-2 text-[13px] leading-relaxed text-white/60">
            Three picks we think you'll love, plus one mystery box saved just for friends.
          </p>
          {fostHour.live ? (
            <div className="mt-3 md:mt-5 flex items-center gap-2 rounded-xl bg-[#F16C10] px-4 py-2.5 md:py-3 font-bold">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" /> FOST Hour is live now
            </div>
          ) : (
            <div className="mt-3 md:mt-5 grid grid-cols-3 gap-2">
              {[
                { v: fostHour.days, l: 'Days' },
                { v: fostHour.hours, l: 'Hours' },
                { v: fostHour.mins, l: 'Mins' },
              ].map(u => (
                <div key={u.l} className="rounded-xl bg-white/[0.06] py-2 md:py-3 text-center">
                  <div className="text-xl md:text-2xl font-bold tabular-nums">{u.v}</div>
                  <div className="mt-0.5 text-[10px] uppercase tracking-wider text-white/45">{u.l}</div>
                </div>
              ))}
            </div>
          )}
          <p className="hidden md:block mt-4 text-[12px] leading-relaxed text-white/50">
            {user ? "You're in. We'll see you on Friday." : "We'll save you a seat. Sign up before Friday and you're in."}
          </p>
        </button>
      </Container>
    </section>
  );
}
