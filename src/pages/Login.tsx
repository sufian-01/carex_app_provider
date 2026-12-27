import { FormEvent, useEffect, useState } from 'react';
import { ErrorText, InstallPrompt } from '../components';
import { ROLE } from '../config';
import { api } from '../lib/api';
import { errMsg } from '../lib/hooks';
import { requestOtp, verifyOtp } from '../lib/session';

type Mode = 'phone' | 'email';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COPY = (ROLE as string) === 'customer'
  ? { title: 'Trusted care for your family', sub: 'Sign in to book verified caregivers near you.' }
  : { title: 'Earn with CareX', sub: 'Sign in to start or continue your provider application.' };

export default function Login() {
  const [channels, setChannels] = useState<{ phone: boolean; email: boolean } | null>(null);
  const [mode, setMode] = useState<Mode>('phone');
  const [id, setId] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    api<{ phone: boolean; email: boolean }>('/auth/channels', { auth: false })
      .then((c) => { setChannels(c); setMode(c.phone ? 'phone' : 'email'); })
      .catch(() => setChannels({ phone: true, email: true }));
  }, []);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);

  const valid = mode === 'phone' ? /^[6-9]\d{9}$/.test(id) : EMAIL_RE.test(id.trim());
  function pick(m: Mode) { setMode(m); setId(''); setErr(''); setSent(false); setOtp(''); }

  async function send(e?: FormEvent) {
    e?.preventDefault();
    if (!valid) return setErr(mode === 'phone' ? 'Enter a valid 10-digit mobile number.' : 'Enter a valid email address.');
    setBusy(true); setErr('');
    try { await requestOtp(id.trim()); setSent(true); setWait(30); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  }
  async function verify(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    try { await verifyOtp(id.trim(), otp); } catch (x) { setErr(errMsg(x)); setBusy(false); }
  }

  if (!channels) return <main className="scr" style={{ justifyContent: 'center' }}><div role="status" className="mt">Loading…</div></main>;
  const both = channels.phone && channels.email;
  return (
    <main className="scr" style={{ justifyContent: 'center' }}>
      <div className="brand"><img src="/logo-wordmark.png" alt="CareX" width={196} height={60} /><span>Care when you need it. Help when it matters.</span><span className="pill ok" style={{ alignSelf: "center" }}>Partner app</span></div>
      <h1>{COPY.title}</h1>
      <p className="tx2" style={{ margin: 0 }}>{COPY.sub}</p>
      <InstallPrompt />
      {!channels.phone && !channels.email && <div className="banner">Sign in is not available right now. Please try again later.</div>}
      {both && (
        <div className="chips" role="tablist" aria-label="Sign in with">
          <button role="tab" aria-selected={mode === 'phone'} className={'chip' + (mode === 'phone' ? ' on' : '')} onClick={() => pick('phone')}>Mobile number</button>
          <button role="tab" aria-selected={mode === 'email'} className={'chip' + (mode === 'email' ? ' on' : '')} onClick={() => pick('email')}>Email</button>
        </div>
      )}
      {!sent ? (
        <form onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div><label htmlFor="id">{mode === 'phone' ? 'Mobile number' : 'Email address'}</label>
            {mode === 'phone'
              ? <input id="id" className="in" inputMode="numeric" maxLength={10} autoComplete="tel-national" value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, ''))} />
              : <input id="id" className="in" type="email" autoComplete="email" value={id} onChange={(e) => setId(e.target.value)} />}</div>
          <ErrorText error={err} />
          <button className="btn p" type="submit" disabled={busy || (!channels.phone && !channels.email)}>{busy ? 'Sending…' : 'Send code'}</button>
        </form>
      ) : (
        <form onSubmit={verify} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div><label htmlFor="otp">Enter the 6-digit code sent to {id}</label>
            <input id="otp" className="in" inputMode="numeric" maxLength={6} autoComplete="one-time-code" autoFocus value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} /></div>
          <ErrorText error={err} />
          <button className="btn p" type="submit" disabled={busy || otp.length < 4}>{busy ? 'Checking…' : 'Verify and continue'}</button>
          <button className="btn" type="button" disabled={wait > 0 || busy} onClick={() => send()}>{wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}</button>
          <button className="btn" type="button" onClick={() => { setSent(false); setOtp(''); setErr(''); }}>Change {mode === 'phone' ? 'number' : 'email'}</button>
        </form>
      )}
      <p className="mt" style={{ margin: 0 }}>By continuing you agree to our terms and privacy policy.</p>
    </main>
  );
}
