import { ArrowRight, CircleNotch, Eye, EyeSlash, User, UserSwitch, WarningCircle } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { setSession } from '../../store';
import { pushToast } from '../../components/toast/toast';
import { Logo } from '../../components/ui/logo';
import { Digits } from '../../components/ui/digits';
import { useNow } from '../../lib/useNow';
import { greeting } from '../../lib/format';
import { cn } from '../../lib/utils';
import { CONSOLE_HOME } from '../../lib/roles';
// The website's Blender render of central Tirana as a 12 s loop (scripts/city/encode.py).
import cityVideo from '../../assets/login-city.mp4';
import cityPoster from '../../assets/login-city.webp';

// Which API this build talks to: named when it can't be reached, so a console pointed at the wrong
// server doesn't just say "sign in failed".
const SERVER = new URL(api.defaults.baseURL ?? '/', window.location.href).host;

// Seeded demo account, dev builds against a local API only: the live server has its own password.
// Vite drops this array from production bundles.
const DEMO_OPERATOR_ACCOUNTS = import.meta.env.DEV && /^(localhost|127\.0\.0\.1)(:|$)/.test(SERVER)
  ? [
      { label: 'Operator', email: 'aleks@vitalis.com', password: 'AlexNo11$' },
      { label: 'Admin', email: 'admin@vitalis.com', password: 'Admin1234!' },
      { label: 'Hospital', email: 'hospital@vitalis.com', password: 'Hospital1!' },
      { label: 'Clinician', email: 'doctor@vitalis.com', password: 'Doctor1!' },
    ]
  : [];

// Who last signed in on this computer (name and email, never the password), so the next sign-in
// at the same desk is just a password. "Use another account" forgets it.
const REMEMBER = 'vitalis.lastUser';
type Known = { name: string; email: string };
const readKnown = (): Known | null => {
  try { const v = JSON.parse(localStorage.getItem(REMEMBER) ?? 'null'); return v?.email ? v : null; } catch { return null; }
};

const TZ = 'Europe/Tirane';
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...o }).format(d);

/** Tirana time on the film: dispatch runs on it. Ticks on its own so nothing else re-renders. */
const FilmClock = () => {
  const now = new Date(useNow());
  return (
    <div className="shrink-0 text-right">
      <Digits value={fmt(now, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })} className="block text-[56px] leading-none font-semibold tracking-[-0.03em]" />
      <p className="mt-2 text-[14px] text-white/80">{fmt(now, { weekday: 'long', day: 'numeric', month: 'long' })} · Tirana</p>
    </div>
  );
};

/**
 * The film: plays only while it can be seen and the person hasn't asked for less motion; otherwise
 * its first frame stands still. Hardware-decoded H.264, about 1 MB, bundled with the app.
 */
const CityFilm = () => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { if (still.matches || document.hidden) video.pause(); else void video.play().catch(() => {}); };
    sync();
    still.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => { still.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync); };
  }, []);
  return <video ref={ref} src={cityVideo} poster={cityPoster} muted loop playsInline preload="auto" aria-hidden className="absolute inset-0 w-full h-full object-cover object-[60%_50%]" />;
};

// One field vocabulary with the console: white pills on the canvas, the same ring on focus.
const pill = 'flex items-center h-14 w-full rounded-full bg-card pl-6 pr-2 shadow-card ring-1 ring-border/70 transition-shadow focus-within:ring-2 focus-within:ring-ring';
const field = 'min-w-0 flex-1 bg-transparent text-[16px] text-foreground placeholder:text-muted-foreground outline-none';
const roundButton = 'w-10 h-10 shrink-0 grid place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

export const Login = () => {
  const [known, setKnown] = useState<Known | null>(readKnown);
  const [email, setEmail] = useState(() => readKnown()?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const nav = useNavigate();

  const switchAccount = (account?: { email: string; password: string }) => {
    localStorage.removeItem(REMEMBER);
    setKnown(null);
    setEmail(account?.email ?? '');
    setPassword(account?.password ?? '');
    setErr(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      const { data } = await api.post('/auth/login', { email, password });

      // Staff and clinicians (doctor, nurse). Everyone else uses the phone app.
      const home = CONSOLE_HOME[data.user.role];
      if (!home) {
        setErr('This console is for staff and clinicians. Use the mobile app instead.');
        return;
      }

      localStorage.setItem(REMEMBER, JSON.stringify({ name: data.user.name, email: data.user.email }));
      setSession(data);
      pushToast({ tone: 'success', title: 'Welcome back', body: data.user.email });
      nav(home);
    } catch (e: any) {
      setErr(e.response?.data?.error
        ?? (e.response ? 'Sign in failed' : `Can't reach the server at ${SERVER}. Check that it's running and that this computer is online.`));
      setPassword('');
      passwordRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-foreground lg:h-screen lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(440px,1fr)] lg:gap-4 lg:p-4">
      {/* Left: the city film in a rounded frame, with the brand on top and what Vitalis does at the bottom. */}
      <section className="login-film relative hidden lg:block overflow-hidden rounded-[32px] bg-[hsl(176_70%_8%)] text-white shadow-lift">
        <CityFilm />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,hsl(176_70%_5%/0.5)_0%,transparent_26%,transparent_52%,hsl(176_70%_5%/0.85)_100%)]" />
        <div className="absolute left-8 top-7 flex items-center gap-3">
          <Logo size={40} className="rounded-[11px] shadow-[0_8px_18px_-8px_hsl(176_70%_3%/0.9)]" />
          <div className="leading-none">
            <div className="text-[18px] font-extrabold tracking-[-0.02em]">Vitalis</div>
            <div className="mt-1 text-[12px] text-white/75">Command</div>
          </div>
        </div>
        <div className="absolute inset-x-8 bottom-8 flex items-end justify-between gap-10">
          <div className="max-w-[30ch]">
            <p className="text-[28px] xl:text-[34px] leading-[1.08] font-extrabold tracking-[-0.025em] text-balance">Help, the moment an SOS is sent.</p>
            <p className="mt-3 hidden xl:block text-[15px] leading-relaxed text-white/80 text-pretty">The nearest responder and the closest defibrillator, found and on their way while the call is still coming in.</p>
          </div>
          <FilmClock />
        </div>
      </section>

      {/* Right: the sign-in, on the same canvas and in the same pieces as the console behind it. */}
      <main className="flex min-h-screen lg:min-h-0 flex-col px-8 py-7 lg:px-10">
        <div className="flex items-center gap-2.5 lg:hidden">
          <Logo size={36} className="rounded-[10px]" />
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">Vitalis <span className="font-medium text-muted-foreground">Command</span></span>
        </div>

        <div className="flex-1 grid place-items-center py-10">
          <div className="stagger w-full max-w-[380px]" style={{ ['--base' as string]: '120ms' }}>
            <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-[-0.03em]">{greeting()}</h1>
            <p className="mt-2 text-[16px] text-muted-foreground">Sign in to Vitalis Command.</p>

            {/* Who is signing in: the remembered person, or a plain avatar until this computer knows. */}
            <div className="mt-8 flex items-center gap-4 rounded-[24px] bg-card p-3 pr-3.5 shadow-card">
              <span className="w-14 h-14 shrink-0 grid place-items-center rounded-full bg-[hsl(173_55%_92%)] text-primary" aria-hidden>
                {known ? <span className="text-[24px] font-bold">{known.name.trim().slice(0, 1).toUpperCase()}</span> : <User size={28} weight="fill" className="opacity-80" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold truncate">{known ? known.name : 'Staff sign-in'}</p>
                <p className="text-[13px] text-muted-foreground truncate">{known ? known.email : 'Use the email your administrator set up'}</p>
              </div>
              {known && (
                <button type="button" onClick={() => switchAccount()} aria-label="Use another account" title="Use another account"
                  className={cn(roundButton, 'text-muted-foreground hover:text-foreground hover:bg-muted')}>
                  <UserSwitch size={20} />
                </button>
              )}
            </div>

            <form onSubmit={submit} className="mt-4 space-y-3">
              {known ? (
                // Password managers still need the username beside the password.
                <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
              ) : (
                <label className={pill}>
                  <span className="sr-only">Email</span>
                  <input type="email" autoComplete="username" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus className={field} />
                </label>
              )}
              <label className={pill}>
                <span className="sr-only">Password</span>
                <input
                  ref={passwordRef}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={8}
                  required
                  autoFocus={!!known}
                  className={cn(field, password && !showPassword && 'text-[20px] tracking-[0.18em]')}
                />
                <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}
                  className={cn(roundButton, 'text-muted-foreground hover:text-foreground hover:bg-muted')}>
                  {showPassword ? <EyeSlash size={19} /> : <Eye size={19} />}
                </button>
                <button type="submit" disabled={loading} aria-label="Sign in" className={cn(roundButton, 'ml-1 w-11 h-11 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-70 shadow-[0_10px_20px_-10px_hsl(175_77%_15%/0.8)]')}>
                  {loading ? <CircleNotch size={19} weight="bold" className="animate-spin" /> : <ArrowRight size={19} weight="bold" />}
                </button>
              </label>
              <p className="sr-only" aria-live="polite">{loading ? 'Signing in…' : ''}</p>
              {err && (
                <p role="alert" className="flex items-start gap-2.5 rounded-2xl bg-[hsl(var(--sos))] px-4 py-3 text-[14px] font-medium text-white text-pretty shadow-[0_14px_30px_-14px_hsl(0_72%_30%/0.7)]">
                  <WarningCircle size={20} weight="fill" className="shrink-0" />{err}
                </p>
              )}
            </form>

            {DEMO_OPERATOR_ACCOUNTS.length > 0 && (
              <div className="mt-7 flex flex-wrap items-center gap-2" role="group" aria-label="Demo accounts, development only">
                <span className="mr-1 text-[13px] text-muted-foreground">Demo</span>
                {DEMO_OPERATOR_ACCOUNTS.map(account => (
                  <button key={account.email} type="button" onClick={() => switchAccount(account)}
                    className="h-8 px-3.5 rounded-full bg-card text-[13px] font-medium text-foreground/80 shadow-card hover:bg-accent hover:text-accent-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {account.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="mx-auto w-full max-w-[380px] space-y-1 text-[13px] text-muted-foreground">
          <p>Forgot your password? Ask your administrator.</p>
          <p>Authorised staff only · every action is logged</p>
        </footer>
      </main>
    </div>
  );
};
