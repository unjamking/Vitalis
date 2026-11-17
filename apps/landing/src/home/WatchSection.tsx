import { Heart } from 'lucide-react';
import { useLang } from '../i18n';
import { Title } from '../components/Title';

// A resting heart rate over a few minutes: steady around 70, then climbing past the watch's 150 line and staying there.
const TRACE = 'M0 57 L14 56 L28 58 L42 56 L56 57 L70 55 L84 57 L98 55 L112 51 L124 43 L136 32 L148 22 L160 15 L174 12 L188 13 L202 11 L216 13 L230 12 L244 11 L258 13 L280 12';

/** Both watches, rendered in Blender with their real screens, and the heart check they run. */
export const WatchSection = () => {
  const { t } = useLang();
  const v = t.watch.vitals;
  return (
    <section className="bg-page text-white pt-4 pb-24 sm:pb-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="panel lift grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:p-14">
          <div className="relative order-2 lg:order-1">
            <div className="watch-glow" aria-hidden />
            <img
              src="/renders/watches.webp" width={1800} height={1300} loading="lazy" decoding="async"
              alt={`${t.watch.appleAlt} ${t.watch.wearAlt}`}
              className="relative -mx-4 w-[calc(100%+2rem)] max-w-none sm:mx-0 sm:w-full"
            />
            {/* The heart check, as the watch runs it. Sample numbers. It tucks into the empty margin under the render. */}
            <figure className="well relative mt-2 p-5 sm:mx-auto sm:max-w-sm lg:-mt-12 lg:mr-0 lg:w-[20rem]">
              <figcaption className="flex items-center justify-between gap-3 text-sm font-semibold">
                <span className="flex items-center gap-2"><Heart size={16} className="text-mint" aria-hidden />{v.label}</span>
                <span className="tag">{v.sample}</span>
              </figcaption>
              <p className="mt-3 font-mono text-3xl font-bold leading-none tabular-nums">152 <span className="font-sans text-sm font-medium text-mist">{v.unit} · {v.held}</span></p>
              <svg viewBox="0 0 280 66" className="reveal-x mt-3 w-full overflow-visible" aria-hidden>
                <line x1="0" y1="15" x2="280" y2="15" stroke="rgba(255,255,255,0.4)" strokeDasharray="3 5" />
                <text x="0" y="10" fontSize="10" fill="#BFD8D5" className="font-mono">150</text>
                <path d={TRACE} fill="none" stroke="#9FE3D8" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <p className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-2.5 text-ink">
                <span className="font-bold">{v.ask}</span>
                <span className="font-mono font-bold tabular-nums">0:30</span>
              </p>
              <p className="mt-2.5 text-xs text-mist leading-relaxed">{v.after}</p>
            </figure>
          </div>
          <div className="order-1 lg:order-2">
            <Title text={t.watch.title} accent={t.watch.accent} className="panel-title max-w-[16ch]" />
            <ul className="mt-8 space-y-5 max-w-[48ch]">
              {t.watch.points.map((p) => (
                <li key={p} className="flex gap-4 text-lg text-mist leading-relaxed">
                  <span className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-mint" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-semibold">{t.watch.platforms}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
