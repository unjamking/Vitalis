import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLang } from '../i18n';
import { StoreBadges } from '../components/StoreBadges';
import { Title } from '../components/Title';
import LABELS from './city-labels.json';

/**
 * The hero: the real centre of Tirana, rendered in Blender (scripts/city at the repo root), turning
 * once every twelve seconds as a seamless loop while the story plays out on it. The headline sits
 * above; HTML labels follow the SOS, the defibrillator and the runners; a bar below names the
 * moment and lets the visitor pause or jump.
 */
const FRAMES = 96, LOOP_S = 12;   // the story's timeline is in 96 frames, whatever the video's frame rate
// The render has the city a little above the middle of the frame; the page lowers the video by this share
// of the hero's height so the city sits under the headline. (The strip this pushes off the bottom is empty.)
const DROP = 0.3;
// Story frames as in scripts/city/scene.py: SOS appears ~14, responder 28→66, runner 44→84, all cleared by 96.
const BEATS: [number, number][] = [[12, 28], [28, 48], [48, 78], [78, 90]];
type LabelKey = 'sos' | 'aed' | 'r1' | 'r2';
const LABEL_RANGE: Record<LabelKey, [number, number]> = { sos: [18, 89], r1: [30, 65], aed: [47, 89], r2: [50, 83] };
const labels = LABELS as Record<LabelKey, [number, number, number]>[];
const PRIORITY: LabelKey[] = ['sos', 'r1', 'r2', 'aed'];
// The labels' read-outs are the story's own numbers: the two street routes in the city model
// (tirana-geo.json) measured in metres, and where the SOS sits on the real map.
const RUN: Record<'r1' | 'r2', [from: number, to: number, metres: number]> = { r1: [28, 66, 678], r2: [44, 84, 888] };
const AED_TO_PATIENT = 420;                 // metres along the runner's route, from the defibrillator on
const PACE = 180;                           // metres a minute: a steady run
// The story's clock, kept in step with the runners: the first one's 678 m at PACE take frames 28 to 66,
// so a frame stands for about six seconds. The SOS label counts from the alert (frame 14) on that clock.
const SOS_FRAME = 14, SECONDS_PER_FRAME = (RUN.r1[2] / PACE) * 60 / (RUN.r1[1] - RUN.r1[0]);
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// How far a runner still has to go at a frame. The render eases each run in and out, so this does too.
const remaining = (k: 'r1' | 'r2', frame: number) => {
  const [from, to, metres] = RUN[k];
  const t = Math.min(1, Math.max(0, (frame - from) / (to - from)));
  return metres * (1 - t * t * (3 - 2 * t));
};

export const CityStory = () => {
  const { t } = useLang();
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const labelEls = useRef<Partial<Record<LabelKey, HTMLSpanElement | null>>>({});
  const teleEls = useRef<Partial<Record<LabelKey, HTMLSpanElement | null>>>({});
  const words = useRef(t.story.telemetry);   // the loop below outlives a language switch
  words.current = t.story.telemetry;
  const [beat, setBeat] = useState(-1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const st = stage.current!, v = video.current!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    v.src = `/city/loop-${window.innerWidth * Math.min(devicePixelRatio, 2) > 1400 ? 1920 : 1280}.mp4`;
    let raf = 0, lastBeat = -2, resume = !reduce.matches;   // reduced motion: a still, until the visitor presses play

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const frame = Math.min(FRAMES, Math.max(1, (v.currentTime / LOOP_S) * FRAMES)), f = Math.round(frame);
      const b = BEATS.findIndex(([from, to]) => frame >= from && frame < to);
      if (b !== lastBeat) { lastBeat = b; setBeat(b); }

      // The video covers the stage, centred; the labels use the same fit to find their points.
      const cw = st.clientWidth, ch = st.clientHeight, s = Math.max(cw / 16, ch / 10), dw = 16 * s, dh = 10 * s;
      const ox = (cw - dw) / 2, oy = (ch - dh) / 2 + DROP * ch;
      // Each line of the headline block, and the bar, count as placed first: no label sits on them.
      const placed = [...(text.current?.children ?? []), bar.current].flatMap((el) => (el instanceof HTMLElement ? [new DOMRect(el.offsetLeft - 8, el.offsetTop - 8, el.offsetWidth + 16, el.offsetHeight + 16)] : []));
      const fa = Math.min(FRAMES, Math.max(1, Math.floor(frame))), fb = Math.min(FRAMES, fa + 1), ft = Math.min(1, Math.max(0, frame - fa));
      // In priority order: a label that would cover a more important one steps aside.
      PRIORITY.forEach((k) => {
        const el = labelEls.current[k];
        if (!el) return;
        const A = labels[fa - 1][k], B = labels[fb - 1][k];
        const x = ox + (A[0] + (B[0] - A[0]) * ft) * dw, y = oy + (A[1] + (B[1] - A[1]) * ft) * dh;
        const [from, to] = LABEL_RANGE[k];
        let on = A[2] > 0 && f >= from && f <= to && x > 24 && x < cw - 24 && y > 96 && y < ch - 24;
        const tele = teleEls.current[k];
        if (tele && k === 'sos') {
          const out = `${clock(Math.max(0, frame - SOS_FRAME) * SECONDS_PER_FRAME)} ${words.current.sinceAlert}`;
          if (tele.textContent !== out) tele.textContent = out;
        }
        if (tele && (k === 'r1' || k === 'r2')) {
          const m = Math.round(remaining(k, frame) / 10) * 10;
          const out = m < 20 ? words.current.arrived : `${m} m · ${Math.max(1, Math.round(m / PACE))} ${words.current.min}`;
          if (tele.textContent !== out) tele.textContent = out;
        }
        const w = el.offsetWidth, h = el.offsetHeight;
        const box = new DOMRect(x - w / 2 - 4, y - h - 14, w + 8, h + 8);
        if (on && placed.some((p) => box.left < p.right && box.right > p.left && box.top < p.bottom && box.bottom > p.top)) on = false;
        if (on) placed.push(box);
        el.style.opacity = on ? '1' : '0';
        el.dataset.on = on ? '1' : '0';
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 10px))`;
      });
    };

    const sync = () => setPlaying(!v.paused);
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    // Off screen the loop rests, and picks up again only if it was playing.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { if (resume) v.play().catch(() => {}); draw(); }
      else { resume = !v.paused; v.pause(); }
    });
    io.observe(st);
    return () => { cancelAnimationFrame(raf); io.disconnect(); v.removeEventListener('play', sync); v.removeEventListener('pause', sync); };
  }, []);

  const toggle = () => { const v = video.current!; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  const jump = (b: number) => { video.current!.currentTime = ((BEATS[b][0] + 1) / FRAMES) * LOOP_S; };

  return (
    <section className="relative isolate h-svh min-h-[680px] overflow-hidden bg-page text-white" aria-label={t.hero.title}>
      <div ref={stage} className="absolute inset-0 -z-10" aria-hidden>
        <div className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,#000_12%)]" style={{ transform: `translateY(${DROP * 100}%)` }}>
          <video ref={video} muted loop playsInline preload="auto" poster="/city/poster.webp" className="city-in h-full w-full object-cover" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[52%] bg-gradient-to-b from-page via-page/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-page to-transparent" />
        {/* Labels: HTML, so they stay sharp and speak the visitor's language. */}
        {(Object.keys(LABEL_RANGE) as LabelKey[]).map((k) => (
          <span key={k} ref={(el) => { labelEls.current[k] = el; }} data-on="0" className={`city-label city-label-${k} absolute left-0 top-0 transition-opacity duration-300`} style={{ opacity: 0 }}>
            <span className="city-dot" />
            <span className="flex flex-col">
              <span className="font-semibold leading-tight">{t.story.labels[k]}</span>
              <span ref={(el) => { teleEls.current[k] = el; }} className="font-mono text-xs leading-tight text-mist tabular-nums">
                {k === 'aed' ? `${AED_TO_PATIENT} m ${t.story.telemetry.toPatient}` : ''}
              </span>
            </span>
          </span>
        ))}
      </div>

      <div ref={text} className="mx-auto max-w-5xl px-5 pt-[13svh] text-center [text-shadow:0_1px_2px_rgba(4,38,35,0.45),0_0_32px_rgba(7,63,58,0.9)] sm:px-8 lg:pt-[15svh]">
        <Title as="h1" text={t.hero.title} accent={t.hero.accent} className="hero-title rise mx-auto" />
        <p className="rise rise-2 mx-auto mt-5 max-w-[46ch] text-lg text-mist leading-relaxed lg:mt-6 lg:text-xl">{t.hero.lead}</p>
        <div className="rise rise-3 mx-auto mt-7 w-fit [text-shadow:none]"><StoreBadges dark /></div>
        <p className="rise rise-3 mx-auto mt-3 w-fit text-sm text-mist">{t.hero.note}</p>
      </div>

      {/* What is happening now, and the controls: pause, or jump to a moment of the story. */}
      <div ref={bar} className="rail absolute inset-x-0 bottom-5 mx-auto w-fit max-w-[calc(100%-1.5rem)]">
        <p className="min-h-[2.25rem] px-3 pt-1.5 text-center text-[0.9375rem] font-semibold leading-snug sm:text-base" aria-hidden>{beat >= 0 ? t.story.beats[beat].title : t.hero.cue}</p>
        <nav aria-label={t.story.chaptersLabel} className="flex items-center justify-center">
          <button type="button" onClick={toggle} aria-label={playing ? t.story.pause : t.story.play} className="rail-item !w-10 justify-center !px-0">
            {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
          </button>
          <ol className="flex">
            {t.story.chapters.map((c, i) => (
              <li key={c}>
                <button type="button" onClick={() => jump(i)} aria-current={beat === i ? 'step' : undefined} className="rail-item !w-auto">
                  <span className="font-mono text-xs tabular-nums">{`0${i + 1}`}</span>
                  <span className="hidden sm:inline">{c}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      {/* The story in words, for people who cannot see it play. */}
      <ol className="sr-only">{t.story.beats.map((b) => <li key={b.title}>{b.title} {b.body}</li>)}</ol>
    </section>
  );
};
