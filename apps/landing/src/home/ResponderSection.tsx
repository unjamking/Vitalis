import { BadgeCheck, ShieldCheck } from 'lucide-react';
import { useLang } from '../i18n';
import { StoreBadges } from '../components/StoreBadges';
import { Title } from '../components/Title';
import { Scene } from './Scene';
import logo from '../assets/logo.png';

// A real route through the map still: along the boulevard from the west, round Skanderbeg Square and
// out east, found on the city model's own streets and projected through the still's camera. Path and
// stops are in the still's pixels (2560 x 1600) and fractions of it. Regenerate both with
// .render/route/route.py if the 'map' still's camera in scripts/city/scene.py ever moves.
const ROUTE = 'M145 616 L205 594 L227 585 L251 576 L272 570 L290 565 L304 562 L343 557 L368 555 L395 556 L510 561 L529 562 L593 566 L610 567 L775 576 L826 579 L923 584 L955 586 L965 587 L982 588 L1001 588 L1003 600 L1004 608 L1008 630 L1014 665 L1021 699 L1033 767 L1049 849 L1052 864 L1059 897 L1084 1022 L1098 1093 L1102 1113 L1104 1122 L1126 1118 L1176 1107 L1427 1056 L1447 1051 L1462 1048 L1436 934 L1428 898 L1428 887 L1430 878 L1438 868 L1450 857 L1459 845 L1468 834 L1474 826 L1479 815 L1484 808 L1490 801 L1505 796 L1520 794 L1541 792 L1627 782 L1698 774 L1764 767 L1815 761 L1897 752 L1922 749 L1991 741 L2009 737 L2019 732 L2024 724 L2050 737 L2077 751 L2158 796 L2172 804 L2195 816 L2209 819 L2230 823 L2275 844 L2288 851 L2294 854 L2299 858 L2310 865 L2317 870';
const STOPS: [x: number, y: number][] = [[0.0992, 0.3594], [0.4038, 0.4814], [0.5683, 0.5319], [0.9053, 0.5437]];

/** From citizen to responder: four steps along a street route through Tirana, and the credential at the end of it. */
export const ResponderSection = () => {
  const { t } = useLang();
  const c = t.responder.card;
  return (
    <section className="bg-page text-white pb-24 sm:pb-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <Title text={t.responder.title} accent={t.responder.accent} className="section-title" />
          <p className="mx-auto mt-6 max-w-[56ch] text-lg text-mist leading-relaxed">{t.responder.lead}</p>
        </div>

        {/* The band is always wider than the still (16:10), so the still fills its width and is cropped
            top and bottom. The route's SVG crops the same way; the stops find their height from the width. */}
        <div className="panel lift mt-12 lg:mt-16">
          <div className="gps relative h-44 sm:h-56 lg:h-[min(44vh,26rem)] lg:min-h-[320px] [container-type:inline-size]" aria-hidden>
            <Scene name="map" className="scene-band absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-page/30" />
            <svg viewBox="0 0 2560 1600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
              <path d={ROUTE} pathLength={1} className="gps-halo" />
              <path d={ROUTE} pathLength={1} className="gps-line" />
              <circle r="17" className="gps-dot" style={{ offsetPath: `path("${ROUTE}")` }} />
            </svg>
            {STOPS.map(([x, y], i) => (
              <span
                key={i} className={`route-node gps-stop ${i === STOPS.length - 1 ? 'route-node-end' : ''}`}
                style={{ left: `${x * 100}%`, top: `calc(50% + ${((y - 0.5) * 62.5).toFixed(2)}cqw)` }}
              >{i + 1}</span>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
          <ol className="panel lift grid content-center gap-x-10 gap-y-9 p-7 sm:grid-cols-2 sm:p-9 lg:p-11">
            {t.responder.steps.map((s, i) => (
              <li key={s.title}>
                <h3 className="flex items-center gap-3 text-xl font-bold">
                  <span className={`route-node static translate-y-0 ${i === STOPS.length - 1 ? 'route-node-end' : ''}`} aria-hidden>{i + 1}</span>
                  {s.title}
                </h3>
                <p className="mt-2 max-w-[34ch] text-mist leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
          {/* What the last step earns. A sample: no real person, no real number, and no emblem that isn't ours to use. */}
          <figure className="panel lift lift-late p-4 sm:p-5">
            <div className="well flex h-full flex-col justify-between gap-7 p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <span className="flex items-center gap-2.5 text-lg font-bold"><img src={logo} width={30} height={30} alt="" className="rounded-[22%]" />Vitalis</span>
                <span className="tag">{c.sample}</span>
              </div>
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-mint"><BadgeCheck size={18} aria-hidden />{c.role}</p>
                <p className="mt-1 text-2xl font-extrabold">{c.name}</p>
              </div>
              <dl className="grid gap-3 text-sm">
                <div><dt className="text-mist">{c.training}</dt><dd className="mt-0.5 font-semibold">{c.trainingValue}</dd></div>
                <div><dt className="text-mist">{c.number}</dt><dd className="mt-0.5 font-mono tabular-nums">RC-0000-0000</dd></div>
              </dl>
              <p className="flex items-center gap-2 border-t border-white/10 pt-4 text-sm font-semibold"><ShieldCheck size={17} className="text-mint" aria-hidden />{c.verified}</p>
            </div>
          </figure>
        </div>
        <div className="mt-10 flex justify-center"><StoreBadges dark /></div>
      </div>
    </section>
  );
};
