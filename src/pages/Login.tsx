import { FormEvent, useState } from 'react';
import { setState } from '../lib/store';

// DEMO: OTP is fixed. Replace with POST /v1/auth/otp/request + /v1/auth/otp/verify (role=provider) once wired to carex-backend.
const DEMO_OTP = '123456';
const ROLE_TITLE = 'Earn with CareX';
const ROLE_SUB = 'Sign in to start or continue your provider application.';

type Mode = 'phone' | 'email';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const [mode, setMode] = useState<Mode>('phone');
  const [id, setId] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const valid = mode === 'phone' ? /^[6-9]\d{9}$/.test(id) : EMAIL_RE.test(id.trim());
  function pick(m: Mode) { setMode(m); setId(''); setErr(''); setSent(false); setOtp(''); }
  function send(e: FormEvent) {
    e.preventDefault();
    if (!valid) return setErr(mode === 'phone' ? 'Enter a valid 10-digit mobile number.' : 'Enter a valid email address.');
    setErr(''); setSent(true);
  }
  function verify(e: FormEvent) {
    e.preventDefault();
    if (otp !== DEMO_OTP) return setErr('That code is not right. Try again.');
    setState(mode === 'phone' ? { loggedIn: true, phone: id } : { loggedIn: true, email: id.trim().toLowerCase() });
  }

  return (
    <main className="scr" style={{ justifyContent: 'center' }}>
      <img src="/logo.png" alt="CareX" className="logo" />
      <h1>{ROLE_TITLE}</h1>
      <p className="tx2" style={{ margin: 0 }}>{ROLE_SUB}</p>
      <div className="chips" role="tablist" aria-label="Sign in with">
        <button role="tab" aria-selected={mode === 'phone'} className={'chip' + (mode === 'phone' ? ' on' : '')} onClick={() => pick('phone')}>Mobile number</button>
        <button role="tab" aria-selected={mode === 'email'} className={'chip' + (mode === 'email' ? ' on' : '')} onClick={() => pick('email')}>Email</button>
      </div>
      {!sent ? (
        <form onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div><label htmlFor="id">{mode === 'phone' ? 'Mobile number' : 'Email address'}</label>
            {mode === 'phone'
              ? <input id="id" className="in" inputMode="numeric" maxLength={10} autoComplete="tel-national" value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, ''))} />
              : <input id="id" className="in" type="email" autoComplete="email" value={id} onChange={(e) => setId(e.target.value)} />}</div>
          {err && <div role="alert" className="err">{err}</div>}
          <button className="btn p" type="submit">Send code</button>
        </form>
      ) : (
        <form onSubmit={verify} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div><label htmlFor="otp">Enter the 6-digit code sent to {id}</label>
            <input id="otp" className="in" inputMode="numeric" maxLength={6} autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} /></div>
          <div className="mt">Demo mode: use code {DEMO_OTP}.</div>
          {err && <div role="alert" className="err">{err}</div>}
          <button className="btn p" type="submit">Verify and continue</button>
          <button className="btn" type="button" onClick={() => { setSent(false); setOtp(''); setErr(''); }}>Change {mode === 'phone' ? 'number' : 'email'}</button>
        </form>
      )}
    </main>
  );
}
