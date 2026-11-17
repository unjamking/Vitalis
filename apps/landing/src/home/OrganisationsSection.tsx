import { ArrowRight, Plus } from 'lucide-react';
import { useLang } from '../i18n';
import { Title } from '../components/Title';
import { Scene } from './Scene';

// The partnerships inbox. Unset = no button: a link to an address nobody reads would be a dead end.
const PARTNERS_EMAIL = import.meta.env.VITE_PARTNERS_EMAIL as string | undefined;

/** The business offer beside the defibrillator on Skanderbeg Square: kept ready, staff trained, help on site. */
export const OrganisationsSection = () => {
  const { t } = useLang();
  const u = t.orgs.unit;
  return (
    <section className="bg-page text-white pb-24 sm:pb-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <Title text={t.orgs.title} accent={t.orgs.accent} className="section-title" />
          <p className="mx-auto mt-6 max-w-[44ch] text-lg text-mist leading-relaxed">{t.orgs.lead}</p>
          {PARTNERS_EMAIL && (
            <a
              href={`mailto:${PARTNERS_EMAIL}`}
              className="group mt-9 inline-flex h-14 items-center gap-3 rounded-xl bg-mint pl-7 pr-6 text-lg font-bold text-ink transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              {t.orgs.cta}
              <ArrowRight size={20} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </a>
          )}
        </div>
        <div className="mt-12 lg:mt-16 grid gap-4 lg:grid-cols-[1fr_1.05fr]">
          <div className="panel lift min-h-[560px] lg:min-h-[600px]">
            <Scene name="aed" className="absolute inset-0 h-full w-full object-cover object-[36%_50%]" />
            {/* What Vitalis keeps on record for a unit like this one. Sample values; the log opens. */}
            <div className="well absolute inset-x-4 bottom-4 p-5 sm:left-5 sm:right-auto sm:w-[21.5rem]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{u.name}</p>
                  <p className="text-sm text-mist">{u.kind}</p>
                </div>
                <span className="tag">{u.sample}</span>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 rounded-full bg-mint" aria-hidden />{u.ready}</p>
              <dl className="mt-3 grid grid-cols-[1fr_auto] items-center gap-y-2.5 text-sm">
                <dt className="text-mist">{u.battery}</dt>
                <dd className="flex items-center gap-2 font-mono tabular-nums"><span className="batt" aria-hidden><span style={{ width: '98%' }} /></span>98%</dd>
                <dt className="text-mist">{u.pads}</dt><dd className="font-mono">{u.padsValue}</dd>
                <dt className="text-mist">{u.cabinet}</dt><dd className="font-semibold">{u.cabinetValue}</dd>
              </dl>
              <details className="fold mt-3 border-t border-white/10 pt-3">
                <summary className="flex items-center justify-between gap-4 rounded-lg text-sm font-semibold">
                  {u.log}
                  <Plus size={18} className="fold-plus shrink-0 text-mint" aria-hidden />
                </summary>
                <ol className="space-y-2.5 pt-3 text-sm">
                  {u.entries.map(([when, what]) => (
                    <li key={what} className="grid grid-cols-[6.25rem_1fr] gap-3">
                      <span className="pt-0.5 font-mono text-xs text-mist">{when}</span>
                      <span>{what}</span>
                    </li>
                  ))}
                </ol>
              </details>
            </div>
          </div>
          {/* One open at a time; every answer is in the page for search and for readers without scripts. */}
          <div className="grid gap-3 content-start">
            {t.orgs.items.map((it, i) => (
              <details key={it.title} name="orgs" open={i === 0} className="fold well">
                <summary className="flex items-center justify-between gap-6 p-6 sm:px-8 text-xl font-bold">
                  <h3>{it.title}</h3>
                  <Plus size={22} className="fold-plus shrink-0 text-mint" aria-hidden />
                </summary>
                <p className="px-6 pb-7 sm:px-8 max-w-[52ch] text-lg text-mist leading-relaxed">{it.body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
