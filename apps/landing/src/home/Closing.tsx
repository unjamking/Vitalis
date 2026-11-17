import { Phone } from 'lucide-react';
import { useLang } from '../i18n';
import { StoreBadges, storesPending } from '../components/StoreBadges';
import { Title } from '../components/Title';
import { Waitlist } from '../components/Waitlist';
import { LangSwitch } from './Nav';
import { Scene } from './Scene';
import logo from '../assets/logo.png';

/** Last call to action above the whole centre with everyone arrived, then the footer. */
export const Closing = () => {
  const { t, lang } = useLang();
  const q = lang === 'en' ? '?l=en' : '';
  return (
    <>
      <section className="relative bg-page text-white pt-24 sm:pt-32 lg:pt-40 overflow-hidden">
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 text-center">
          <Title text={t.final.title} accent={t.final.accent} className="final-title mx-auto max-w-[14ch]" />
          <p className="mx-auto mt-6 max-w-[38ch] text-xl sm:text-2xl font-medium leading-snug text-mist">{t.final.lead}</p>
          <div className="mt-10 flex justify-center"><StoreBadges dark /></div>
          {storesPending && <Waitlist />}
        </div>
        {/* The top of this still is empty page colour, so it tucks up under the text. */}
        <div className="scene-rise relative -mt-[4vw] lg:-mt-[14vw]" aria-hidden>
          <Scene name="wide" className="lift block w-full aspect-[16/10] min-h-[340px] object-cover object-[50%_100%]" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-page to-transparent" />
        </div>
      </section>

      <footer className="bg-page text-mist">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12 grid gap-8 lg:grid-cols-[auto_1fr_auto] lg:items-start">
          <span className="inline-flex items-center gap-2.5 text-white">
            <img src={logo} width={32} height={32} alt="" aria-hidden className="rounded-[22%]" />
            <span className="text-lg font-bold">Vitalis</span>
          </span>
          <div>
            <p className="well inline-flex max-w-[64ch] items-start gap-3 px-4 py-3.5 text-sm leading-relaxed">
              <Phone size={18} className="mt-0.5 shrink-0 text-mint" aria-hidden />
              <span>
                {t.footer.disclaimer}{' '}
                <a className="font-semibold text-white underline underline-offset-2" href="tel:127">127</a> {t.footer.or}{' '}
                <a className="font-semibold text-white underline underline-offset-2" href="tel:112">112</a>.
              </span>
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-sm font-semibold text-white">
              <li><a className="underline underline-offset-4 decoration-white/40 hover:decoration-white" href={`/privacy${q}`}>{t.footer.privacy}</a></li>
              <li><a className="underline underline-offset-4 decoration-white/40 hover:decoration-white" href={`/terms${q}`}>{t.footer.terms}</a></li>
              <li><a className="underline underline-offset-4 decoration-white/40 hover:decoration-white" href="/verify">{t.footer.verify}</a></li>
            </ul>
            <p className="mt-4 text-xs text-mist/80">{t.footer.map}</p>
          </div>
          <LangSwitch />
        </div>
      </footer>
    </>
  );
};
