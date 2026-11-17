import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Logo } from './components/Logo';

interface Result {
  valid: boolean;
  holderName: string;
  badgeLabel: string;
  score: number;
  issuedAt: string;
  expiresAt: string;
}

const API = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000/api';

/** Public page behind the QR code on every Vitalis training certificate. */
export const Verify = ({ token }: { token: string }) => {
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [badCode, setBadCode] = useState(false);

  // Opened without a code (the site's footer links here): take a pasted code or a whole certificate link.
  const check = (e: FormEvent) => {
    e.preventDefault();
    const last = code.trim().split(/[/?#]/).filter(Boolean).pop() ?? '';
    if (/^[a-f0-9]{8,64}$/i.test(last)) window.location.assign(`/verify/${last}`);
    else setBadCode(true);
  };

  useEffect(() => {
    if (!token) return;
    if (!/^[a-f0-9]{8,64}$/i.test(token)) { setError('This link is not a valid certificate link.'); return; }
    fetch(`${API}/training/certifications/verify/${token}`)
      .then(async r => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error ?? 'Certificate not found');
        setData(body);
      })
      .catch(e => setError(e.message || 'Could not reach Vitalis. Try again.'));
  }, [token]);

  const date = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const ok = !!data?.valid;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <a href="/" className="mb-10"><Logo /></a>
      <main className="w-full max-w-md rounded-2xl bg-white border border-border p-8 text-center" aria-live="polite">
        {!token ? (
          <form onSubmit={check} noValidate>
            <h1 className="text-2xl font-bold">Check a certificate</h1>
            <label htmlFor="code" className="mt-2 block text-muted">Paste the code or the link from a Vitalis certificate.</label>
            <input
              id="code" value={code} onChange={e => { setCode(e.target.value); setBadCode(false); }} autoComplete="off" spellCheck={false}
              aria-invalid={badCode} aria-describedby={badCode ? 'code-error' : undefined}
              className="mt-5 h-12 w-full rounded-xl border border-border bg-paper px-4 font-mono text-sm"
            />
            {badCode && <p id="code-error" className="mt-2 text-sm font-semibold text-sos">That is not a certificate code. Codes are 8 to 64 letters a–f and digits.</p>}
            <button type="submit" className="mt-4 h-12 w-full rounded-xl bg-teal-deep font-semibold text-white">Check</button>
          </form>
        ) : !data && !error ? (
          <p className="text-muted">Checking certificate…</p>
        ) : error ? (
          <>
            <XCircle size={48} className="mx-auto text-sos" aria-hidden />
            <h1 className="mt-4 text-2xl font-bold">Not verified</h1>
            <p className="mt-2 text-muted">{error}</p>
          </>
        ) : (
          <>
            {ok ? <CheckCircle2 size={48} className="mx-auto text-teal" aria-hidden /> : <XCircle size={48} className="mx-auto text-sos" aria-hidden />}
            <h1 className="mt-4 text-2xl font-bold">{ok ? 'Valid certificate' : 'Certificate expired'}</h1>
            <p className="mt-6 text-muted">Issued to</p>
            <p className="text-2xl font-bold">{data!.holderName}</p>
            <p className="mt-4 text-lg font-semibold text-teal-deep">{data!.badgeLabel}</p>
            <dl className="mt-6 grid grid-cols-3 gap-2 text-sm">
              <div><dt className="text-muted">Score</dt><dd className="font-semibold tabular-nums">{data!.score}%</dd></div>
              <div><dt className="text-muted">Issued</dt><dd className="font-semibold">{date(data!.issuedAt)}</dd></div>
              <div><dt className="text-muted">{ok ? 'Valid until' : 'Expired'}</dt><dd className="font-semibold">{date(data!.expiresAt)}</dd></div>
            </dl>
          </>
        )}
      </main>
      <p className="mt-6 max-w-sm text-center text-sm text-muted">Vitalis first-aid training is educational and does not replace accredited in-person courses.</p>
    </div>
  );
};
