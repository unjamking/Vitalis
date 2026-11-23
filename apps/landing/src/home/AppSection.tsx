import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ClipboardList, HeartPulse, IdCard, Mic, Navigation, Radio, ShieldCheck, type LucideIcon } from 'lucide-react';
import { useLang } from '../i18n';
import { Title } from '../components/Title';

const TABS = ['caller', 'responder'] as const;
type Tab = (typeof TABS)[number];
const ICONS: Record<Tab, LucideIcon[]> = { caller: [Mic, HeartPulse, IdCard], responder: [Radio, Navigation, ClipboardList] };
const BPM = 110;   // the pace the app keeps during CPR

/** The app's CPR beat, to try: one ring and one count per compression, thirty to a cycle. Starts only when asked. */
const CprCoach = () => {
  const { t } = useLang();
  const [on, setOn] = useState(false);
  const [n, setN] = useState(0);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!on) return;
    // A short, soft tick per compression, as the phone gives it. The context is made on the click (browsers want a gesture).
    const tick = () => {
      const ac = audio.current;
      if (!ac) return;
      const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
      o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + 0.08);
    };
    setN(1); tick();
    const id = setInterval(() => { setN((v) => (v % 30) + 1); tick(); }, 60_000 / BPM);
    return () => clearInterval(id);
  }, [on]);
  useEffect(() => () => { audio.current?.close(); }, []);
  const toggle = () => {
    if (!on && typeof AudioContext !== 'undefined') { audio.current ??= new AudioContext(); audio.current.resume(); }
    setOn(!on);
  };
  return (
    <>
      <div className="well mt-6 p-4">
        <div className="flex items-center gap-4">
          <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-mint/15 text-mint" aria-hidden>
            {on && <span key={n} className="cpr-beat" />}
            <HeartPulse size={26} />
          </span>
          <div>
            <p className="font-mono text-3xl font-bold leading-none tabular-nums">{BPM}</p>
            <p className="mt-1 text-sm text-mist">{t.app.cpr.unit}</p>
          </div>
        </div>
        <p className="mt-4 flex items-baseline justify-between gap-3 text-sm text-mist">
          {t.app.cpr.count}
          <span className="font-mono tabular-nums"><span className="text-lg font-bold text-white">{String(on ? n : 0).padStart(2, '0')}</span> / 30</span>
        </p>
        <button type="button" aria-pressed={on} onClick={toggle} className="mt-3 h-11 w-full rounded-xl bg-mint px-4 text-sm font-bold text-ink transition-colors hover:bg-white">
          {on ? t.app.cpr.stop : t.app.cpr.start}
        </button>
      </div>
      <p className="mt-3 text-sm text-mist">{t.app.cpr.note}</p>
    </>
  );
};

/** A sample Medical ID, laid out like the real page behind the QR code (src/MedicalId.tsx). */
const MedicalIdPreview = () => {
  const id = useLang().t.app.id;
  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-paper text-ink">
      <div className="flex items-start justify-between gap-3 bg-page px-5 py-4 text-white">
        <div>
          <p className="text-xs font-semibold text-mist">{id.title}</p>
          <p className="mt-0.5 text-xl font-extrabold">{id.name}</p>
          <p className="text-sm text-mist">{id.age}</p>
        </div>
        <span className="tag">{id.sample}</span>
      </div>
      <dl className="grid gap-y-3 px-5 py-4 text-sm">
        <div className="flex items-baseline justify-between gap-3"><dt className="text-muted">{id.blood}</dt><dd className="font-mono text-lg font-bold">O+</dd></div>
        <div><dt className="text-muted">{id.allergies}</dt><dd className="mt-1"><span className="chip-ink">{id.allergy}</span></dd></div>
        <div><dt className="text-muted">{id.contact}</dt><dd className="mt-1"><span className="chip-ink tabular-nums">{id.contactValue}</span></dd></div>
      </dl>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-ink/10 px-5 py-3 text-xs font-semibold text-green">
        <li className="flex items-center gap-1.5"><ShieldCheck size={15} aria-hidden />{id.chosen}</li>
        <li className="flex items-center gap-1.5"><ShieldCheck size={15} aria-hidden />{id.logged}</li>
      </ul>
    </div>
  );
};

/** One app, two sides: a switch between what the caller gets and what the responder gets. */
export const AppSection = () => {
  const { t, lang } = useLang();
  const [tab, setTab] = useState<Tab>('caller');
  const tabEls = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  // Arrow keys move between the two tabs, as the tab pattern expects.
  const onKey = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === 'Home' ? 'caller' : e.key === 'End' ? 'responder' : tab === 'caller' ? 'responder' : 'caller';
    setTab(next);
    tabEls.current[next]?.focus();
  };
  return (
    <section className="bg-page text-white pt-24 sm:pt-32 lg:pt-36 pb-4 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <Title text={t.app.title} accent={t.app.accent} className="section-title" />
          <p className="mx-auto mt-6 max-w-[52ch] text-lg text-mist leading-relaxed">{t.app.lead}</p>
          <div role="tablist" aria-label={t.app.tabs.label} onKeyDown={onKey} className="well mt-9 inline-flex flex-wrap justify-center gap-1 p-1.5">
            {TABS.map((k) => (
              <button
                key={k} ref={(el) => { tabEls.current[k] = el; }} type="button" role="tab" id={`app-tab-${k}`}
                aria-selected={tab === k} aria-controls="app-panel" tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)} className="tab"
              >
                <span className={`h-2 w-2 rounded-full ${k === 'caller' ? 'bg-sos' : 'bg-green ring-1 ring-current'}`} aria-hidden />
                {t.app.tabs[k]}
              </button>
            ))}
          </div>
        </div>
        <div role="tabpanel" id="app-panel" aria-labelledby={`app-tab-${tab}`} className="mt-8 grid gap-4 lg:grid-cols-12">
          {/* Both phones are one render; the panel slides to the one in question and lets the other peek in. */}
          <figure className="panel aspect-[4/5] sm:aspect-[16/11] lg:col-span-5 lg:aspect-auto lg:min-h-[640px]">
            <img
              src={`/renders/phones-${lang}.webp`} width={1800} height={1800} loading="lazy" decoding="async"
              alt={tab === 'caller' ? t.app.callerAlt : t.app.responderAlt} data-tab={tab} className="phones-img"
            />
          </figure>
          <div key={tab} className="tab-in grid content-start gap-4 sm:grid-cols-2 lg:col-span-7">
            {t.app[tab].map((f, i) => {
              const Icon = ICONS[tab][i];
              return (
                <div key={f.title} className={`panel p-7 sm:p-8 ${i === 0 ? 'sm:col-span-2' : ''}`}>
                  <span className="chip" aria-hidden><Icon size={22} /></span>
                  <h3 className="mt-5 text-xl font-bold leading-snug">{f.title}</h3>
                  <p className="mt-2 max-w-[52ch] text-mist leading-relaxed">{f.body}</p>
                  {tab === 'caller' && i === 1 && <CprCoach />}
                  {tab === 'caller' && i === 2 && <MedicalIdPreview />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
