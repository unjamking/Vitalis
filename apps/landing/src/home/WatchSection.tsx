import { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { useLang } from '../i18n';
import { Title } from '../components/Title';

// A resting heart rate over a few minutes: steady around 70, then climbing past the watch's 150 line and staying there.
const TRACE = 'M0 57 L14 56 L28 58 L42 56 L56 57 L70 55 L84 57 L98 55 L112 51 L124 43 L136 32 L148 22 L160 15 L174 12 L188 13 L202 11 L216 13 L230 12 L244 11 L258 13 L280 12';
// The watch app's own timings (apps/watch/README.md): hold 3 s, then a 3 s countdown; "Are you OK?" waits 30 s.
const HOLD_MS = 3000, COUNT_S = 3, ASK_S = 30;

/** Ticks a number down once a second while `on`, calling `done` at zero. */
const useCountdown = (on: boolean, from: number, done: () => void) => {
  const [left, setLeft] = useState(from);
  const end = useRef(done);
  end.current = done;
  useEffect(() => {
    setLeft(from);
    if (!on) return;
    const id = setInterval(() => setLeft((v) => {
      if (v <= 1) { clearInterval(id); end.current(); return 0; }
      return v - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [on, from]);
  return left;
};

/** The SOS on the rectangular watch, to try: hold for three seconds, then a countdown that can still be cancelled. Nothing is sent. */
const SosDemo = () => {
  const d = useLang().t.watch.demo.apple;
  const [state, setState] = useState<'idle' | 'holding' | 'count' | 'sent' | 'cancelled'>('idle');
  const timer = useRef(0);
  const left = useCountdown(state === 'count', COUNT_S, () => setState('sent'));
  const press = () => { if (state !== 'idle') return; setState('holding'); timer.current = window.setTimeout(() => setState('count'), HOLD_MS); };
  const release = () => { clearTimeout(timer.current); setState((s) => (s === 'holding' ? 'idle' : s)); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const red = state === 'count';

  return (
    <figure>
      <div className="watch-case mx-auto aspect-[422/514] w-full max-w-[13rem] rounded-[2.4rem] p-[0.55rem]">
        <div className={`grid h-full place-items-center rounded-[1.9rem] p-4 text-center transition-colors duration-300 ${red ? 'bg-sos' : 'bg-[#0B3B37]'}`} aria-live="polite">
          {(state === 'idle' || state === 'holding') && (
            <div className="grid justify-items-center gap-3">
            <button
              type="button" onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
              onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }}
              onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') release(); }}
              onContextMenu={(e) => e.preventDefault()}
              aria-label={d.aria}
              className="relative grid h-24 w-24 touch-none select-none place-items-center rounded-full bg-sos text-white"
            >
              <svg viewBox="0 0 100 100" className="absolute -inset-2 h-[calc(100%+1rem)] w-[calc(100%+1rem)] -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
                {state === 'holding' && <circle cx="50" cy="50" r="47" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" pathLength={1} className="hold-ring" />}
              </svg>
              <span className="text-2xl font-extrabold leading-none">SOS</span>
            </button>
            {/* Under the button, not on it: small white type on SOS red falls short of AA contrast. */}
            <span className="text-xs font-semibold text-mist" aria-hidden>{state === 'holding' ? d.holding : d.hold}</span>
            </div>
          )}
          {red && (
            <div className="grid justify-items-center gap-3 text-white">
              <p className="text-[1.2rem] font-bold leading-tight">{d.sending}</p>
              <p className="font-mono text-6xl font-bold leading-none tabular-nums">{left}</p>
              <button type="button" onClick={() => setState('cancelled')} className="h-11 rounded-full bg-white px-6 font-bold text-ink">{d.cancel}</button>
            </div>
          )}
          {(state === 'sent' || state === 'cancelled') && (
            <div className="grid justify-items-center gap-3">
              <p className="text-sm leading-snug">{state === 'sent' ? d.sent : d.cancelled}</p>
              <button type="button" onClick={() => setState('idle')} className="h-11 rounded-full bg-white/10 px-5 text-sm font-bold text-white hover:bg-white/20">{d.again}</button>
            </div>
          )}
        </div>
      </div>
      <figcaption className="mt-4 text-center">
        <span className="block font-semibold">{d.label}</span>
        <span className="mt-1 block text-sm text-mist leading-relaxed">{d.caption}</span>
      </figcaption>
    </figure>
  );
};

/** The heart check on the round watch, to try: a high resting reading, the question, thirty seconds to answer. Nothing is sent. */
const HeartDemo = () => {
  const { t } = useLang();
  const d = t.watch.demo.wear, v = t.watch.vitals;
  const [state, setState] = useState<'idle' | 'ask' | 'ok' | 'sent'>('idle');
  const left = useCountdown(state === 'ask', ASK_S, () => setState('sent'));

  return (
    <figure>
      <div className="watch-case mx-auto aspect-square w-full max-w-[13rem] rounded-full p-[0.55rem]">
        <div className="grid h-full place-items-center rounded-full bg-[#0B3B37] p-6 text-center" aria-live="polite">
          {state === 'idle' && (
            <div className="grid justify-items-center gap-1.5">
              <span className="flex items-center gap-1.5 text-xs text-mist"><Heart size={13} className="text-mint" aria-hidden />{v.label}</span>
              <p className="font-mono text-4xl font-bold leading-none tabular-nums">152 <span className="font-sans text-xs font-medium text-mist">{v.unit}</span></p>
              <svg viewBox="0 0 280 66" className="w-24 overflow-visible" aria-hidden>
                <line x1="0" y1="15" x2="280" y2="15" stroke="rgba(255,255,255,0.4)" strokeDasharray="6 8" strokeWidth="2" />
                <path d={TRACE} fill="none" stroke="#9FE3D8" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <button type="button" onClick={() => setState('ask')} className="mt-1 h-10 rounded-full bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20">{d.start}</button>
            </div>
          )}
          {state === 'ask' && (
            <div className="grid justify-items-center gap-2">
              <p className="text-lg font-bold leading-tight">{v.ask}</p>
              <p className="font-mono text-2xl font-bold tabular-nums">0:{String(left).padStart(2, '0')}</p>
              <button type="button" onClick={() => setState('ok')} className="h-11 rounded-full bg-white px-6 font-bold text-ink">{d.ok}</button>
            </div>
          )}
          {(state === 'ok' || state === 'sent') && (
            <div className="grid justify-items-center gap-3">
              <p className="text-sm leading-snug">{state === 'ok' ? d.silenced : d.sent}</p>
              <button type="button" onClick={() => setState('idle')} className="h-10 rounded-full bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20">{t.watch.demo.apple.again}</button>
            </div>
          )}
        </div>
      </div>
      <figcaption className="mt-4 text-center">
        <span className="block font-semibold">{d.label}</span>
        <span className="mt-1 block text-sm text-mist leading-relaxed">{d.caption}</span>
      </figcaption>
    </figure>
  );
};

/** Both watches, rendered in Blender with their real screens, and the two things they do in an emergency, to try. */
export const WatchSection = () => {
  const { t } = useLang();
  return (
    <section className="bg-page text-white pt-4 pb-24 sm:pb-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="panel lift grid items-center gap-10 p-7 sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:gap-12 lg:p-14">
          <div className="relative">
            <div className="watch-glow" aria-hidden />
            <img
              src="/renders/watches.webp" width={1800} height={1300} loading="lazy" decoding="async"
              alt={`${t.watch.appleAlt} ${t.watch.wearAlt}`}
              className="relative -mx-4 w-[calc(100%+2rem)] max-w-none sm:mx-0 sm:w-full lg:scale-[1.3]"
            />
          </div>
          <div>
            <Title text={t.watch.title} accent={t.watch.accent} className="panel-title max-w-[18ch]" />
            <p className="mt-4 flex items-center gap-2 text-sm text-mist"><span className="tag">{t.watch.vitals.sample}</span>{t.watch.demo.note}</p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <SosDemo />
              <HeartDemo />
            </div>
            <p className="mt-8 max-w-[52ch] text-mist leading-relaxed">{t.watch.points[2]} <span className="font-semibold text-white">{t.watch.platforms}</span></p>
          </div>
        </div>
      </div>
    </section>
  );
};
