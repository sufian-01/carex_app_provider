import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ContactLink, ErrorText, InstallPrompt, PhotoPicker } from '../components';
import { LANDING_URL } from '../config';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { errMsg, useQuery } from '../lib/hooks';
import { logout, useSession } from '../lib/session';
import { Availability } from '../lib/types';
import { useProfile } from '../profile';

export default function Profile() {
  const { user } = useSession();
  const { profile, reload } = useProfile();
  const svc = useQuery(() => api<Availability>('/catalog/services'), []);
  const [rates, setRates] = useState<Record<string, string>>(() => Object.fromEntries(profile.services.map((s) => [s.service_slug, String(s.rate_paise / 100)])));
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  async function save() {
    setErr(''); setMsg('');
    const body = Object.entries(rates).map(([service_slug, v]) => ({ service_slug, rate_paise: Math.round(Number(v) * 100) }));
    if (body.some((r) => !(r.rate_paise >= 5000 && r.rate_paise <= 500000))) return setErr('Rates must be between ₹50 and ₹5,000.');
    try { await api('/provider/services', { method: 'PUT', body }); await reload(); setMsg('Rates saved.'); } catch (e) { setErr(errMsg(e)); }
  }
  const name = (slug: string) => svc.data?.services.find((s) => s.slug === slug)?.name ?? slug;
  return (
    <main className="scr">
      <h1>Profile</h1>
      <PhotoPicker user={user!} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row"><span>Name</span><b>{profile.name}</b></div>
        <div className="row"><span>Mobile</span><b>{user!.phone ? `+${user!.phone}` : 'Not added'}</b></div>
        <div className="row"><span>Email</span><b>{user!.email ?? 'Not added'}</b></div>
        <div className="row"><span>Experience</span><b>{profile.years_exp} yrs</b></div>
        <div className="row"><span>Rating</span><b>{profile.rating_count ? `${profile.rating_avg} ★ (${profile.rating_count})` : 'New'}</b></div>
      </div>
      <ContactLink user={user!} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <b>Your hourly rates</b>
        {Object.keys(rates).map((slug) => (
          <div key={slug}><label htmlFor={`r-${slug}`}>{name(slug)} (₹/hr)</label>
            <input id={`r-${slug}`} className="in" inputMode="numeric" value={rates[slug]} onChange={(e) => { setRates((r) => ({ ...r, [slug]: e.target.value.replace(/\D/g, '').slice(0, 4) })); setMsg(''); }} />
            <div className="mt">Currently {rupees(profile.services.find((s) => s.service_slug === slug)?.rate_paise ?? 0)}/hr</div></div>))}
        <button className="btn" onClick={save}>Save rates</button>
        {msg && <div role="status" className="mt">{msg}</div>}<ErrorText error={err} />
      </div>
      <Link to="/report" className="btn">Report a problem or safety concern</Link>
      <InstallPrompt />
      <a className="mt" href={`${LANDING_URL}/provider-policy`} style={{ textAlign: 'center' }}>Provider policy</a>
      <div className="flex1" />
      <button className="btn bad" onClick={logout}>Sign out</button>
    </main>
  );
}
