import { FormEvent, useEffect, useState } from 'react';
import { api, mediaUrl } from './lib/api';
import { errMsg } from './lib/hooks';
import { resizeImage } from './lib/image';
import { getDeferred, isIos, isStandalone, subscribeInstall } from './lib/install';
import { initials } from './lib/format';
import { refreshUser, User } from './lib/session';

export function Avatar({ name, src, size = 48 }: { name: string; src?: string | null; size?: number }) {
  const url = mediaUrl(src);
  if (url) return <img src={url} alt="" width={size} height={size} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flex: 'none', background: 'var(--s3)' }} />;
  return <div className="av" aria-hidden="true" style={{ width: size, height: size, fontSize: size / 3 }}>{initials(name)}</div>;
}

export function ErrorText({ error }: { error: string }) {
  return error ? <div role="alert" className="err">{error}</div> : null;
}

export function Loading({ text = 'Loading…' }: { text?: string }) {
  return <div role="status" className="mt" style={{ padding: 24, textAlign: 'center' }}>{text}</div>;
}

/** Picks a photo, downsizes it and uploads it as the profile photo. */
export function PhotoPicker({ user, label = 'Add photo' }: { user: User; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function pick(f?: File) {
    if (!f) return;
    setBusy(true); setErr('');
    try {
      const blob = await resizeImage(f, 640, true);
      const fd = new FormData();
      fd.append('file', blob, 'photo.jpg');
      await api('/me/photo', { body: fd });
      await refreshUser();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <Avatar name={user.name} src={user.photo_url} size={72} />
      <div>
        <label className="btn sm" style={{ cursor: busy ? 'wait' : 'pointer', margin: 0, color: 'var(--tx)' }}>
          {busy ? 'Uploading…' : user.photo_url ? 'Change photo' : label}
          <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <ErrorText error={err} />
      </div>
    </div>
  );
}

/** Add the second sign-in method (email or phone) with OTP verification. */
export function ContactLink({ user }: { user: User }) {
  const missing = user.phone ? 'email' : 'phone';
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user.phone && user.email) return null;
  const label = missing === 'email' ? 'email address' : 'mobile number';

  async function send(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try { await api('/me/contact/otp', { body: { identifier: value.trim() } }); setSent(true); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  }
  async function verify(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try { await api('/me/contact/verify', { body: { identifier: value.trim(), code } }); await refreshUser(); setOpen(false); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  }
  if (!open) return <button type="button" className="btn" onClick={() => setOpen(true)}>Add {label} (second way to sign in)</button>;
  return (
    <form onSubmit={sent ? verify : send} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {!sent ? (
        <div><label htmlFor="cl">Your {label}</label>
          <input id="cl" className="in" type={missing === 'email' ? 'email' : 'tel'} inputMode={missing === 'email' ? 'email' : 'numeric'} value={value}
            onChange={(e) => setValue(missing === 'email' ? e.target.value : e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
      ) : (
        <div><label htmlFor="clc">Enter the code we sent to {value}</label>
          <input id="clc" className="in" inputMode="numeric" maxLength={6} autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} /></div>
      )}
      <ErrorText error={err} />
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn p" type="submit" disabled={busy}>{sent ? 'Verify' : 'Send code'}</button>
        <button className="btn" type="button" onClick={() => { setOpen(false); setSent(false); setErr(''); }}>Cancel</button>
      </div>
    </form>
  );
}

/** "Install the app" card: native prompt on Chrome/Android, instructions on iOS Safari. Hidden once installed. */
export function InstallPrompt() {
  const [, tick] = useState(0);
  const [hidden, setHidden] = useState(() => Number(localStorage.getItem('carex-install-dismissed') ?? 0) > Date.now());
  useEffect(() => subscribeInstall(() => tick((n) => n + 1)), []);
  if (hidden || isStandalone()) return null;
  const deferred = getDeferred();
  const ios = isIos();
  if (!deferred && !ios) return null;
  const dismiss = () => { localStorage.setItem('carex-install-dismissed', String(Date.now() + 7 * 864e5)); setHidden(true); };
  return (
    <div className="card hi install" role="region" aria-label="Install app">
      <img src="/icon-192.png" alt="" width={44} height={44} style={{ borderRadius: 10 }} />
      <div className="flex1">
        <b>Install the CareX app</b>
        <div className="mt">{deferred ? 'Add it to your home screen. Opens full screen, no app store.' : 'Tap the Share button, then "Add to Home Screen".'}</div>
      </div>
      {deferred && <button className="btn p sm" onClick={async () => { await deferred.prompt(); const c = await deferred.userChoice; if (c.outcome === 'accepted') setHidden(true); }}>Install</button>}
      <button className="btn sm" aria-label="Dismiss" onClick={dismiss}>✕</button>
    </div>
  );
}
