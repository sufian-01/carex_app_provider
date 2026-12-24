import { useState } from 'react';
import { PhotoPicker } from '../components';
import { setState, useStore } from '../lib/store';

const SERVICES = ['Hospital companion', 'Elder care at home', 'Post-surgery support', 'Daily companionship'];
const DOCS: { key: 'id' | 'address' | 'photo' | 'cert'; title: string; hint: string; required: boolean }[] = [
  { key: 'id', title: 'Govt ID (Aadhaar / PAN)', hint: 'Required', required: true },
  { key: 'address', title: 'Address proof', hint: 'Required', required: true },
  { key: 'cert', title: 'Certificates', hint: 'Optional · nursing, first aid, training', required: false }
];
const LANDING = import.meta.env.VITE_LANDING_URL ?? 'http://localhost:8080';

export default function Onboarding() {
  const s = useStore();
  const [step, setStep] = useState(1);
  const [err, setErr] = useState('');
  const [other, setOther] = useState('');
  const missingContact = s.phone ? 'email' : 'phone';

  function next() {
    setErr('');
    if (step === 1) {
      if (!s.photo) return setErr('Add a clear profile photo of your face.');
      if (s.name.trim().length < 3) return setErr('Enter your full legal name.');
      if (other && !(/^[6-9]\d{9}$/.test(other) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(other))) return setErr('Enter a valid second contact or leave it empty.');
      if (other) setState(/@/.test(other) ? { email: other.toLowerCase() } : { phone: other }); // TODO backend: verify via /v1/me/contact/otp
      if (!s.exp) return setErr('Enter your years of experience.');
      if (!s.services.length) return setErr('Pick at least one service.');
      if (!s.rate || Number(s.rate) < 50) return setErr('Enter your hourly rate.');
    }
    if (step === 2 && !DOCS.filter((d) => d.required).every((d) => s.docs[d.key])) return setErr('Upload all required documents.');
    setStep(step + 1);
  }
  function submit() {
    if (!s.policy) return setErr('Please accept the policy to continue.');
    // TODO backend: POST /v1/provider/submit-review
    setState({ status: 'under_review' });
  }
  const toggle = (v: string) => setState({ services: s.services.includes(v) ? s.services.filter((x) => x !== v) : [...s.services, v] });

  return (
    <main className="scr">
      <div className="steps" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= step ? 'd' : ''} />)}</div>
      <div className="mt">Step {step} of 3</div>

      {step === 1 && (<>
        <h1>Tell us about you</h1>
        <PhotoPicker name={s.name} photo={s.photo} onChange={(p) => setState({ photo: p })} label="Add your photo" />
        <div><label htmlFor="n">Full legal name</label><input id="n" className="in" value={s.name} onChange={(e) => setState({ name: e.target.value })} /></div>
        <div><label htmlFor="e">Years of experience</label><input id="e" className="in" inputMode="numeric" value={s.exp} onChange={(e) => setState({ exp: e.target.value.replace(/\D/g, '') })} /></div>
        <div><div className="mt" style={{ marginBottom: 6 }}>Services you offer</div>
          <div className="chips">{SERVICES.map((v) => (
            <button key={v} type="button" className={'chip' + (s.services.includes(v) ? ' on' : '')} aria-pressed={s.services.includes(v)} onClick={() => toggle(v)}>{v}</button>))}
          </div></div>
        <div><label htmlFor="oc">{missingContact === 'email' ? 'Email (optional, second way to sign in)' : 'Mobile number (optional, customers may call you after booking)'}</label>
          <input id="oc" className="in" value={other} onChange={(e) => setOther(e.target.value.trim())} inputMode={missingContact === 'email' ? 'email' : 'numeric'} /></div>
        <div><label htmlFor="r">Your rate per hour (₹)</label><input id="r" className="in" inputMode="numeric" value={s.rate} onChange={(e) => setState({ rate: e.target.value.replace(/\D/g, '') })} /></div>
      </>)}

      {step === 2 && (<>
        <h1>Verify your identity</h1>
        <p className="tx2" style={{ margin: 0 }}>Files are stored privately. Only the CareX review team can see them.</p>
        {DOCS.map((d) => (
          <div key={d.key} className={'card' + (s.docs[d.key] ? '' : ' dash')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div><b>{d.title}</b><div className="mt" style={s.docs[d.key] ? { color: 'var(--ok)' } : undefined}>{s.docs[d.key] ? 'Uploaded' : d.hint}</div></div>
            <label className="btn sm p" style={{ margin: 0, cursor: 'pointer', color: 'var(--bg)', fontSize: 14 }}>
              {s.docs[d.key] ? 'Replace' : 'Upload'}
              {/* TODO backend: upload to signed URL. Mock only records that a file was chosen. */}
              <input type="file" accept="image/*,application/pdf" hidden onChange={(e) => { if (e.target.files?.length) setState({ docs: { ...s.docs, [d.key]: true } }); }} />
            </label>
          </div>
        ))}
      </>)}

      {step === 3 && (<>
        <h1>Our provider policy</h1>
        <div className="card tx2" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div>• Treat every customer with dignity and patience.</div>
          <div>• Do not take payment outside the app, except bookings set as pay-after-service.</div>
          <div>• Arrive on time. Repeated no-shows lead to suspension.</div>
          <div>• Start service only with the customer's OTP.</div>
          <div>• If your rating stays below 3.5 stars, we review your account.</div>
        </div>
        <a href={`${LANDING}/provider-policy.html`} target="_blank" rel="noreferrer" style={{ color: 'var(--pri-h)', fontSize: 14 }}>Read the full policy</a>
        <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', color: 'var(--tx2)', fontSize: 14, cursor: 'pointer', marginBottom: 0 }}>
          <input type="checkbox" checked={s.policy} onChange={(e) => setState({ policy: e.target.checked })} style={{ width: 24, height: 24, flex: 'none' }} />
          I have read and agree to the CareX provider policy and consent to a background check.
        </label>
      </>)}

      {err && <div role="alert" className="err">{err}</div>}
      <div className="flex1" />
      {step < 3 ? <button className="btn p" onClick={next}>Continue</button> : <button className="btn p" onClick={submit}>Submit for review</button>}
      {step > 1 && <button className="btn" onClick={() => { setErr(''); setStep(step - 1); }}>Back</button>}
    </main>
  );
}
