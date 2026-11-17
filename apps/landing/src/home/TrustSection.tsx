import { BadgeCheck, Phone, ShieldCheck } from 'lucide-react';
import { useLang } from '../i18n';
import { Title } from '../components/Title';

const ICONS = [BadgeCheck, Phone, ShieldCheck];

/** Three plain promises on one panel. */
export const TrustSection = () => {
  const { t } = useLang();
  return (
    <section className="bg-page text-white pb-24 sm:pb-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="panel lift p-7 sm:p-10 lg:p-14">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <Title text={t.trust.title} accent={t.trust.accent} className="panel-title max-w-[18ch]" />
            <a href="/privacy" className="font-semibold underline underline-offset-4 decoration-white/40 hover:decoration-white">{t.trust.privacy}</a>
          </div>
          <div className="mt-10 grid gap-3 md:grid-cols-3">
            {t.trust.items.map((it, i) => {
              const Icon = ICONS[i];
              return (
                <div key={it.title} className="well p-6 sm:p-7">
                  <span className="chip" aria-hidden><Icon size={22} /></span>
                  <h3 className="mt-5 text-xl font-bold">{it.title}</h3>
                  <p className="mt-2 text-mist leading-relaxed">{it.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
