import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Ambulance, CalendarDots, Sliders, Siren, ChartBar, Drone, FilePdf, Hospital, SealCheck, SignOut, UsersThree, type Icon,
} from '@phosphor-icons/react';
import { Defibrillator } from '../ui/aed-icon';
import { Tile } from '../ui/tile';
import { Digits } from '../ui/digits';
import { useNow } from '../../lib/useNow';
import { ReactNode, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BASE } from '../../lib/motion';
import { useSession, logout } from '../../store';
import { socket } from '../../realtime/socket';
import { api } from '../../api/client';
import { cn } from '../../lib/utils';
import { exportPdf } from '../../lib/exportPdf';
import { pushToast } from '../toast/toast';
import { Logo } from '../ui/logo';
import { CONSOLE_HOME, roleLabel } from '../../lib/roles';
import { greeting } from '../../lib/format';

/**
 * Sections named for what each role does; a section with several pages shows them as tabs.
 * The API checks every route again: this only decides what each role is shown.
 */
type Section = { label: string; icon: Icon; to: string; roles: string[]; tabs?: { to: string; label: string }[] };

const SECTIONS: Section[] = [
  { label: 'Live calls', icon: Siren, to: '/command', roles: ['eso'] },
  { label: 'Defibrillators', icon: Defibrillator, to: '/command/aeds', roles: ['eso'] },
  { label: 'Drones', icon: Drone, to: '/command/drones', roles: ['eso'] },
  { label: 'Call log', icon: SealCheck, to: '/command/ledger', roles: ['eso'] },
  { label: 'Incoming patients', icon: Ambulance, to: '/command/hospital/incoming', roles: ['hospital'] },
  { label: 'Hospital', icon: Hospital, to: '/command/hospital', roles: ['hospital'] },
  { label: 'Consultations', icon: CalendarDots, to: '/command/clinic', roles: ['doctor', 'nurse'] },
  { label: 'Clinic settings', icon: Sliders, to: '/command/clinic/settings', roles: ['doctor', 'nurse'] },
  { label: 'People', icon: UsersThree, to: '/command/admin/users', roles: ['admin'], tabs: [
    { to: '/command/admin/users', label: 'Users' },
    { to: '/command/admin/doctor-applications', label: 'Applications' },
    { to: '/command/admin/feedback', label: 'Feedback' },
    { to: '/command/admin/audit', label: 'Audit' },
  ] },
  { label: 'Reports', icon: ChartBar, to: '/command/analytics', roles: ['admin'], tabs: [
    { to: '/command/analytics', label: 'Overview' },
    { to: '/command/platform', label: 'Platform' },
    { to: '/command/ledger', label: 'Call log' },
  ] },
];

const sectionsFor = (role?: string) => SECTIONS.filter(s => s.roles.includes(role ?? ''));
const sectionOf = (path: string, role?: string) =>
  sectionsFor(role).find(s => s.tabs ? s.tabs.some(t => path.startsWith(t.to)) : path === s.to || path === `${s.to}/`);

const time = (d: Date, timeZone?: string) => d.toLocaleTimeString('en-GB', { hourCycle: 'h23', timeZone });

/** Socket link state, for the status chip in every page header. */
const useLive = () => {
  const [live, setLive] = useState(socket.connected);
  useEffect(() => {
    const up = () => setLive(true);
    const down = () => setLive(false);
    socket.on('connect', up);
    socket.on('disconnect', down);
    // The socket often connects before this mounts; read its state now so the light is not stale.
    setLive(socket.connected);
    return () => { socket.off('connect', up); socket.off('disconnect', down); };
  }, []);
  return live;
};

/** The rail's label for an icon: shown beside it on hover and on keyboard focus. */
const Tip = ({ children }: { children: ReactNode }) => (
  <span
    role="tooltip"
    className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 -translate-x-1 whitespace-nowrap rounded-full bg-foreground px-3 py-1.5 text-[13px] font-medium text-white opacity-0 shadow-lift transition duration-150 motion-reduce:transition-none motion-reduce:translate-x-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
  >
    {children}
  </span>
);

const railButton = 'group relative grid place-items-center w-12 h-12 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card';

export const CommandShell = () => {
  const user = useSession().user;
  const nav = useNavigate();
  const location = useLocation();
  const sections = sectionsFor(user?.role);
  const current = sectionOf(location.pathname, user?.role);

  // A connected cabinet opened with nobody given its code: whatever page the operator is on.
  useEffect(() => {
    const onAlert = (a: { id: string; name: string }) => pushToast({
      tone: 'error',
      title: 'Defibrillator cabinet opened',
      body: `${a.name}: nobody was given the code. Check the cabinet and its log.`,
      ttl: 60_000,
    });
    socket.on('aed:alert', onAlert);
    return () => { socket.off('aed:alert', onAlert); };
  }, []);

  // The server forgets the refresh token first, so a copied one stops working too.
  const signOut = async () => { await api.post('/auth/logout').catch(() => {}); logout(); nav('/login'); };

  // A page outside this role's sections (an old link, the index for a non-operator): go home.
  const home = CONSOLE_HOME[user?.role ?? ''];
  if (!home) return <Navigate to="/login" replace />;
  if (!current) return <Navigate to={home} replace />;

  return (
    // The canvas, with the navigation rail floating at the left and the page beside it.
    <div className="h-screen grid grid-cols-[104px_minmax(0,1fr)] bg-canvas print:block print:h-auto print:bg-white">
      <aside className="relative z-20 flex flex-col items-center min-h-0 pl-5 pr-3 pt-7 pb-5 print:hidden">
        <Link to={home} aria-label="Vitalis Command, home" className="rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas">
          <Logo size={44} className="rounded-[12px] shadow-[0_8px_18px_-8px_hsl(175_77%_15%/0.6)]" />
        </Link>

        <nav aria-label="Sections" className="mt-8 flex-1 min-h-0 w-[72px] flex flex-col items-center gap-2 rounded-[36px] bg-card py-3 shadow-card">
          {sections.map(section => {
            const { to, label, icon: I } = section;
            const isActive = section === current;
            return (
              <Link
                key={to}
                to={to}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                className={cn(railButton, isActive ? 'text-primary-foreground' : 'text-foreground/70 hover:text-foreground hover:bg-muted')}
              >
                {/* One deep-green disc that slides to whichever section is open. */}
                {isActive && (
                  <motion.span layoutId="rail-active" transition={BASE} className="absolute inset-0 rounded-full bg-primary shadow-[0_10px_20px_-10px_hsl(175_77%_15%/0.8)]" />
                )}
                <I size={22} weight={isActive ? 'fill' : 'regular'} className="relative" />
                <Tip>{label}</Tip>
              </Link>
            );
          })}

          <div className="mt-auto flex flex-col items-center gap-2">
            <button onClick={signOut} aria-label="Sign out" className={cn(railButton, 'text-foreground/70 hover:text-foreground hover:bg-muted')}>
              <SignOut size={22} />
              <Tip>Sign out</Tip>
            </button>
            <div role="img" aria-label={`Signed in as ${user?.name ?? 'Operator'}, ${roleLabel(user?.role ?? '')}`} className={cn(railButton, 'bg-[hsl(173_55%_92%)] text-primary text-[16px] font-bold')}>
              <span aria-hidden>{(user?.name ?? '?').slice(0, 1).toUpperCase()}</span>
              <Tip>{user?.name ?? 'Operator'} · {roleLabel(user?.role ?? '')}</Tip>
            </div>
          </div>
        </nav>
      </aside>

      <main className="min-w-0 min-h-0 overflow-auto print:overflow-visible">
        {/* Each page builds itself in (index.css: entrance choreography); keyed so it replays per visit. */}
        <div key={location.pathname} className="text-foreground">
          <Suspense fallback={null}><Outlet /></Suspense>
        </div>
      </main>
    </div>
  );
};

/** Link state as a chip: teal and calm while live, amber the moment the link drops. */
const LiveChip = () => {
  const live = useLive();
  return (
    <div
      aria-live="polite"
      className={cn(
        'flex items-center gap-2 h-12 rounded-full px-4 text-[14px] font-semibold shadow-card transition-colors',
        live ? 'bg-card text-foreground' : 'bg-[hsl(var(--warn))] text-white',
      )}
    >
      <span className={cn('w-2.5 h-2.5 rounded-full', live ? 'bg-[hsl(var(--teal))] animate-live shadow-[0_0_0_4px_hsl(var(--teal)/0.18)]' : 'bg-white')} />
      {live ? 'Live' : 'Reconnecting'}
    </div>
  );
};

/** Tirana time (dispatch runs on it) with UTC beside it for anyone talking to other networks. */
const ClockChip = () => {
  const now = new Date(useNow());
  return (
    <div className="hidden lg:flex items-center h-12 rounded-full bg-card px-5 shadow-card">
      <span className="flex items-baseline gap-2 text-[13px] text-muted-foreground">
        <Digits value={time(now, 'Europe/Tirane')} className="text-[17px] font-bold tracking-[-0.01em] text-foreground" />
        Tirana
        <span className="ml-1.5"><Digits value={time(now, 'UTC').slice(0, 5)} /> UTC</span>
      </span>
    </div>
  );
};

/**
 * Page header on the canvas. A role's home page greets the person and names the page in the line
 * under it; every other page leads with its title. Link state and the clock sit on the right of
 * every page, after the page's own actions.
 */
export const PageHeader = ({ title, subtitle, actions, icon, noPrint }: { title: string; subtitle?: string; actions?: ReactNode; icon?: Icon; noPrint?: boolean }) => {
  const { pathname } = useLocation();
  const user = useSession().user;
  const tabs = sectionOf(pathname, user?.role)?.tabs;
  const isHome = CONSOLE_HOME[user?.role ?? ''] === pathname;
  return (
    <header className={cn('page-band flex flex-wrap items-start justify-between gap-x-6 gap-y-4 px-6 pt-7 pb-6', noPrint && 'print:hidden')}>
      {/* The title side takes what the chips leave and wraps its line under the title, so the chips stay on the first row. */}
      <div className="min-w-0 flex-1 basis-[320px]">
        <div className="flex items-center gap-4 min-w-0">
          {icon && !isHome && <Tile icon={icon} tone="teal" size="lg" round className="bg-card shadow-card" />}
          <div className="min-w-0">
            <h1 className="text-[30px] leading-[1.1] font-extrabold tracking-[-0.025em] text-foreground">{isHome ? greeting(user?.name) : title}</h1>
            {(subtitle || isHome) && (
              <p className="mt-1.5 text-[15px] text-muted-foreground text-pretty">
                {isHome ? <><span className="font-semibold text-foreground">{title}</span>{subtitle ? ` · ${subtitle}` : ''}</> : subtitle}
              </p>
            )}
          </div>
        </div>
        {tabs && (
          <nav className="print:hidden mt-5 inline-flex gap-1 rounded-full bg-card p-1 shadow-card" aria-label="Pages in this section">
            {tabs.map(t => {
              const on = pathname.startsWith(t.to);
              return (
                <Link key={t.to} to={t.to} aria-current={on ? 'page' : undefined}
                  className={cn('h-9 px-4 grid place-items-center rounded-full text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    on ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>
                  {t.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3 print:hidden">
        {actions}
        <LiveChip />
        <ClockChip />
      </div>
    </header>
  );
};

/**
 * Header button that saves the page as a PDF report. `name` goes into the suggested file name;
 * `prepare` runs first (e.g. checking the call log so the paper says whether it is intact).
 */
export const ExportPdfButton = ({ name, prepare }: { name: string; prepare?: () => Promise<unknown> }) => (
  <button onClick={async () => { await prepare?.(); await new Promise(r => setTimeout(r, 150)); await exportPdf(name); }}
    className="inline-flex items-center gap-2 h-12 px-5 rounded-full bg-primary text-primary-foreground text-[14px] font-semibold shadow-card hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas">
    <FilePdf size={18} weight="bold" /> Export PDF
  </button>
);
