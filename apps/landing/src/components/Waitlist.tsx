import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLang } from '../i18n';

const API = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000/api';
// The same test the API applies (apps/api/src/modules/waitlist): an email, or a phone number of 8 to 15 digits.
const valid = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim()) || /^\+?\d{8,15}$/.test(s.replace(/[\s().-]/g, ''));

/** Until the apps are in the stores: leave an email or a phone number to hear when they are. */
export const Waitlist = () => {
  const { t, lang } = useLang();
  const w = t.waitlist;
  const [role, setRole] = useState<'citizen' | 'medic'>('citizen');
  const [contact, setContact] = useState('');
  const [website, setWebsite] = useState('');   // a field people never see; scripts that fill it in are quietly dropped by the API
  const [state, setState] = useState<'idle' | 'invalid' | 'sending' | 'error' | 'done'>('idle');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid(contact)) return setState('invalid');
    setState('sending');
    try {
      const res = await fetch(`${API}/waitlist`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contact, role, lang, website }) });
      setState(res.ok ? 'done' : res.status === 400 ? 'invalid' : 'error');
    } catch { setState('error'); }
  };

  if (state === 'done') {
    return (
      <p role="status" className="panel mx-auto mt-10 flex max-w-xl items-center gap-4 p-7 text-left text-lg font-semibold">
        <CheckCircle2 size={28} className="shrink-0 text-mint" aria-hidden />{w.done}
      </p>
    );
  }
  const problem = state === 'invalid' ? w.invalid : state === 'error' ? w.error : null;
  return (
    <form onSubmit={submit} noValidate className="panel mx-auto mt-10 max-w-xl p-7 text-left sm:p-9">
      <h3 className="text-2xl font-bold">{w.title}</h3>
      <p className="mt-2 text-mist leading-relaxed">{w.lead}</p>
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-mist">{w.who}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(['citizen', 'medic'] as const).map((r) => (
            <label key={r} className="choice">
              <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} className="sr-only" />
              <span className="choice-dot" aria-hidden />
              {w[r]}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="waitlist-contact" className="mt-5 block text-sm font-semibold text-mist">{w.contact}</label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id="waitlist-contact" type="text" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder={w.placeholder}
          value={contact} onChange={(e) => { setContact(e.target.value); if (state !== 'sending') setState('idle'); }}
          aria-invalid={state === 'invalid'} aria-describedby={`waitlist-note${problem ? ' waitlist-problem' : ''}`}
          className="field h-14 w-full min-w-0 shrink-0 rounded-xl px-4 text-lg sm:w-auto sm:flex-1"
        />
        <button type="submit" disabled={state === 'sending'} className="h-14 shrink-0 rounded-xl bg-mint px-6 text-lg font-bold text-ink transition-colors hover:bg-white disabled:opacity-70">
          {state === 'sending' ? w.sending : w.submit}
        </button>
      </div>
      <div className="hidden" aria-hidden>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <p role="alert" id="waitlist-problem" className="mt-3 text-sm font-semibold text-[#FFB4B4] empty:hidden">{problem}</p>
      <p id="waitlist-note" className="mt-3 text-sm text-mist leading-relaxed">
        {w.consent}{' '}
        <a href={lang === 'en' ? '/privacy?l=en' : '/privacy'} className="font-semibold text-white underline underline-offset-2">{t.footer.privacy}</a>
      </p>
    </form>
  );
};
