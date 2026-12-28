import { useEffect, useState } from 'react';
import { ContactLink, ErrorText, Loading, PhotoPicker } from '../components';
import { LANDING_URL } from '../config';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { errMsg, useQuery } from '../lib/hooks';
import { resizeImage } from '../lib/image';
import { User } from '../lib/session';
import { Availability, Doc } from '../lib/types';
import { useProfile } from '../profile';

const DOCS: { type: Doc['doc_type']; title: string; hint: string; required: boolean }[] = [
  { type: 'govt_id', title: 'Govt ID (Aadhaar / PAN / Voter ID)', hint: 'Required · clear photo of the front', required: true },
  { type: 'address_proof', title: 'Address proof', hint: 'Required · utility bill, rent agreement, Aadhaar back', required: true },
  { type: 'certificate', title: 'Certificates', hint: 'Optional · nursing, first aid, training', required: false }
];

export default function Onboarding({ user }: { user: User }) {
  const { profile, reload } = useProfile();
  const svc = useQuery(() => api<Availability>('/catalog/services'), []);
  const [step, setStep] = useState(1);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(profile.name || user.name);
  const [years, setYears] = useState(profile.years_exp ? String(profile.years_exp) : '');
  const [langs, setLangs] = useState(profile.languages);
  const [bio, setBio] = useState(profile.bio);
  const [rates, setRates] = useState<Record<string, string>>(() => Object.fromEntries(profile.services.map((s) => [s.service_slug, String(s.rate_paise / 100)])));
  const [policy, setPolicy] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  if (!svc.data) return <main className="scr"><Loading /></main>;

  const toggle = (slug: string, suggested: number) => setRates((r) => { const n = { ...r }; if (slug in n) delete n[slug]; else n[slug] = String(suggested / 100); return n; });

  async function saveDetails() {
    setErr('');
    if (!user.photo_url) return setErr('Add a clear photo of your face.');
    if (name.trim().length < 2) return setErr('Enter your full legal name.');
    if (years === '' || Number(years) > 60) return setErr('Enter your years of experience.');
    const slugs = Object.keys(rates);
    if (!slugs.length) return setErr('Pick at least one service.');
    for (const s of slugs) { const v = Number(rates[s]); if (!(v >= 50 && v <= 5000)) return setErr('Hourly rates must be between ₹50 and ₹5,000.'); }
    setBusy(true);
    try {
      await api('/provider/profile', { method: 'PUT', body: { name: name.trim(), years_exp: Number(years), languages: langs.trim(), bio: bio.trim() } });
      await api('/provider/services', { method: 'PUT', body: slugs.map((s) => ({ service_slug: s, rate_paise: Math.round(Number(rates[s]) * 100) })) });
      await reload(); setStep(2);
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  }

  async function upload(type: Doc['doc_type'], f?: File) {
    if (!f) return;
    setErr(''); setBusy(true);
    try {
      let blob: Blob = f;
      if (f.type.startsWith('image/')) blob = await resizeImage(f, 1600, false, 0.8);
      else if (f.type !== 'application/pdf') throw new Error('Upload a photo or a PDF.');
      if (blob.size > 5 * 1024 * 1024) throw new Error('File is too large. Max 5 MB.');
      const fd = new FormData();
      fd.append('doc_type', type);
      fd.append('file', blob, f.type === 'application/pdf' ? 'doc.pdf' : 'doc.jpg');
      await api('/provider/documents', { body: fd });
      await reload();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  }

  async function submit() {
    setErr('');
    if (!policy) return setErr('Please accept the policy to continue.');
    setBusy(true);
    try { await api('/provider/submit-review', { body: {} }); await reload(); } catch (e) { setErr(errMsg(e)); setBusy(false); }
  }

  const latest = (t: Doc['doc_type']) => [...profile.documents].reverse().find((d) => d.doc_type === t);
  const docsOk = DOCS.filter((d) => d.required).every((d) => { const x = latest(d.type); return x && x.status !== 'rejected'; });

  return (
    <main className="scr">
      <div className="steps" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= step ? 'd' : ''} />)}</div>
      <div className="mt">Step {step} of 3</div>
      {profile.review_note && <div className="banner" role="alert"><b>{profile.review_status === 'rejected' ? 'Not approved' : 'More information needed'}:</b> {profile.review_note}</div>}

      {step === 1 && (<>
        <h1>Tell us about you</h1>
        <PhotoPicker user={user} label="Add your photo" />
        <div><label htmlFor="n">Full legal name</label><input id="n" className="in" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label htmlFor="e">Years of experience</label><input id="e" className="in" inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value.replace(/\D/g, '').slice(0, 2))} /></div>
        <div><label htmlFor="l">Languages you speak</label><input id="l" className="in" placeholder="Hindi, Urdu, English" value={langs} onChange={(e) => setLangs(e.target.value)} /></div>
        <div><label htmlFor="b">About you (optional)</label><textarea id="b" className="in" rows={3} maxLength={1000} style={{ padding: 12 }} value={bio} onChange={(e) => setBio(e.target.value)} /></div>
        <div><div className="mt" style={{ marginBottom: 6 }}>Services you offer</div>
          <div className="chips">{svc.data.services.map((s) => (
            <button key={s.slug} type="button" className={'chip' + (s.slug in rates ? ' on' : '')} aria-pressed={s.slug in rates} onClick={() => toggle(s.slug, s.suggested_rate_paise)}>{s.name}</button>))}</div></div>
        {svc.data.services.filter((s) => s.slug in rates).map((s) => (
          <div key={s.slug}><label htmlFor={`r-${s.slug}`}>{s.name}: your rate per hour (₹)</label>
            <input id={`r-${s.slug}`} className="in" inputMode="numeric" value={rates[s.slug]} onChange={(e) => setRates((r) => ({ ...r, [s.slug]: e.target.value.replace(/\D/g, '').slice(0, 4) }))} />
            <div className="mt">Suggested: {rupees(s.suggested_rate_paise)}/hr. Customers see your rate when they pick you.</div></div>))}
        <ContactLink user={user} />
      </>)}

      {step === 2 && (<>
        <h1>Verify your identity</h1>
        <p className="tx2" style={{ margin: 0 }}>Files are stored privately. Only the CareX review team can see them. Take clear, well-lit photos.</p>
        {DOCS.map((d) => {
          const x = latest(d.type);
          return (
            <div key={d.type} className={'card' + (x ? '' : ' dash')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div><b>{d.title}</b>
                <div className="mt" style={x ? { color: x.status === 'rejected' ? 'var(--bad)' : 'var(--ok)' } : undefined}>{x ? (x.status === 'rejected' ? `Rejected${x.note ? `: ${x.note}` : ''}. Upload again.` : x.status === 'accepted' ? 'Accepted' : 'Uploaded') : d.hint}</div></div>
              <label className="btn sm p" style={{ margin: 0, cursor: busy ? 'wait' : 'pointer', color: 'var(--bg)' }}>
                {x ? 'Replace' : 'Upload'}
                <input type="file" accept="image/*,application/pdf" hidden disabled={busy} onChange={(e) => { upload(d.type, e.target.files?.[0]); e.target.value = ''; }} />
              </label>
            </div>);
        })}
      </>)}

      {step === 3 && (<>
        <h1>Our provider policy</h1>
        <div className="card tx2" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div>• Treat every customer with dignity and patience.</div>
          <div>• Do not ask customers to pay outside the app, except bookings set as pay-after-service.</div>
          <div>• Arrive on time. Repeated no-shows lead to suspension.</div>
          <div>• Start service only with the customer's OTP.</div>
          <div>• If your rating stays below 3.5 stars, we review your account.</div>
        </div>
        <a href={`${LANDING_URL}/provider-policy`} target="_blank" rel="noreferrer" style={{ color: 'var(--pri-h)', fontSize: 14 }}>Read the full policy</a>
        <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', color: 'var(--tx2)', fontSize: 14, cursor: 'pointer', marginBottom: 0 }}>
          <input type="checkbox" checked={policy} onChange={(e) => setPolicy(e.target.checked)} style={{ width: 24, height: 24, flex: 'none' }} />
          I have read and agree to the CareX provider policy and consent to a background check.
        </label>
      </>)}

      <ErrorText error={err} />
      <div className="flex1" />
      {step === 1 && <button className="btn p" onClick={saveDetails} disabled={busy}>{busy ? 'Saving…' : 'Continue'}</button>}
      {step === 2 && <button className="btn p" onClick={() => { if (!docsOk) return setErr('Upload your ID and address proof to continue.'); setErr(''); setStep(3); }} disabled={busy}>Continue</button>}
      {step === 3 && <button className="btn p" onClick={submit} disabled={busy}>{busy ? 'Submitting…' : 'Submit for review'}</button>}
      {step > 1 && <button className="btn" onClick={() => { setErr(''); setStep(step - 1); }} disabled={busy}>Back</button>}
    </main>
  );
}
