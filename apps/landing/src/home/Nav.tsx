import { useLang, type Lang } from '../i18n';
import logo from '../assets/logo.png';

export const LangSwitch = ({ light = true }: { light?: boolean }) => {
  const { lang, setLang, t } = useLang();
  return (
    <div role="group" aria-label={t.nav.language} className={`inline-flex rounded-xl p-1 text-sm font-semibold ${light ? 'bg-white/10' : 'bg-ink/[0.06]'}`}>
      {(['sq', 'en'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`min-w-11 h-9 rounded-lg px-3 uppercase transition-colors duration-200 ${
            lang === l ? (light ? 'bg-white text-ink' : 'bg-ink text-white') : light ? 'text-white/80 hover:text-white' : 'text-ink/70 hover:text-ink'}`}
        >
          {l === 'sq' ? 'SQ' : 'EN'}
        </button>
      ))}
    </div>
  );
};

/** A floating bar: logo, language, the way to the app. */
export const Nav = () => {
  const { t } = useLang();

  return (
    <header className="fixed inset-x-3 top-3 z-30 mx-auto max-w-5xl rounded-2xl bg-[#052B28] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_16px_30px_-14px_rgba(2,24,22,0.9)]">
      <div className="flex h-14 items-center justify-between gap-4 pl-4 pr-2.5">
        <a href="/" className="inline-flex items-center gap-2.5" aria-label="Vitalis">
          <img src={logo} width={34} height={34} alt="" className="rounded-[22%]" />
          <span className="text-lg font-bold tracking-[-0.01em]">Vitalis</span>
        </a>
        <div className="flex items-center gap-3">
          <LangSwitch />
          <a
            href="#get"
            className="hidden sm:inline-flex h-10 items-center rounded-xl bg-mint px-5 text-sm font-bold text-ink transition-colors duration-200 hover:bg-white"
          >
            {t.nav.getApp}
          </a>
        </div>
      </div>
    </header>
  );
};
