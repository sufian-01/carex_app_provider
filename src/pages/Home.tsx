import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar, ErrorText, InstallPrompt } from '../components';
import { api, ApiError } from '../lib/api';
import { getPosition } from '../lib/geo';
import { rupees } from '../lib/format';
import { errMsg, useQuery } from '../lib/hooks';
import { useSession } from '../lib/session';
import { Booking, Offer } from '../lib/types';
import { useProfile } from '../profile';

function OfferSheet({ offer, onDone }: { offer: Offer; onDone: () => void }) {
  const nav = useNavigate();
  const [left, setLeft] = useState(offer.seconds_left);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const total = Math.max(offer.seconds_left, 45);
  useEffect(() => { const t = setInterval(() => setLeft((x) => Math.max(x - 1, 0)), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (left <= 0) onDone(); }, [left, onDone]);
  useEffect(() => { navigator.vibrate?.([200, 100, 200]); }, []);

  async function accept() {
    setBusy(true); setErr('');
    try { await api(`/provider/offers/${offer.id}/accept`, { body: {} }); nav(`/job/${offer.booking_id}`); onDone(); }
    catch (e) { setErr(e instanceof ApiError && e.code === 'already_taken' ? 'Another provider accepted this request first.' : errMsg(e)); setBusy(false); if (e instanceof ApiError && e.status === 409) setTimeout(onDone, 1800); }
  }
  async function decline() { setBusy(true); try { await api(`/provider/offers/${offer.id}/reject`, { body: {} }); } catch { /* ignore */ } onDone(); }

  return (
    <div role="dialog" aria-modal="true" aria-label="New request" style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'var(--s1)', display: 'flex', flexDirection: 'column' }}>
      <div className="scr">
        <div className="row"><span style={{ color: 'var(--pri-h)', fontWeight: 600, fontSize: 13 }}>NEW REQUEST</span><h1 style={{ color: 'var(--warn)' }}>0:{String(left).padStart(2, '0')}</h1></div>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={left} aria-label="Time left to respond"><div style={{ width: `${(left / total) * 100}%` }} /></div>
        <h1 style={{ fontSize: 28, marginTop: 8 }}>{offer.service_name}</h1>
        <div className="card hi" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="row"><span>Distance</span><b>{offer.distance_km} km</b></div>
          <div className="row"><span>Duration</span><b>{offer.hours} hours</b></div>
          <div className="row"><span>When</span><b>{offer.scheduled_at ? new Date(offer.scheduled_at).toLocaleString('en-IN') : 'Now'}</b></div>
          <div className="row"><span>Area</span><b>{offer.area}</b></div>
        </div>
        <div className="card hi"><div className="mt">You'll earn</div><h1 style={{ fontSize: 34, color: 'var(--ok)' }}>{rupees(offer.earn_paise)}</h1>
          <div className="mt">After CareX commission.{offer.note ? ` Customer note: ${offer.note}` : ''}</div></div>
        <div className="mt" style={{ textAlign: 'center' }}>Exact address is shown after you accept.</div>
        <ErrorText error={err} />
        <div className="flex1" />
        <button className="btn ok" onClick={accept} disabled={busy}>Accept request</button>
        <button className="btn" onClick={decline} disabled={busy}>Decline</button>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useSession();
  const { profile, reload } = useProfile();
  const online = profile.is_online;
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);

  const offers = useQuery(() => (online ? api<Offer[]>('/provider/offers') : Promise.resolve([] as Offer[])), [online], online ? 4000 : 0);
  const jobs = useQuery(() => api<Booking[]>('/provider/bookings?limit=10'), [], 8000);
  const active = jobs.data?.find((b) => ['accepted', 'confirmed', 'in_progress'].includes(b.status));
  const offer = offers.data?.find((o) => !dismissed.includes(o.id));

  // keep location fresh while online, and keep the screen awake (PWAs cannot track in the background)
  const wake = useRef<{ release(): Promise<void> } | null>(null);
  useEffect(() => {
    if (!online) return;
    const beat = () => getPosition().then((p) => api('/provider/location', { body: p })).catch(() => {});
    const t = setInterval(beat, 45000);
    (navigator as unknown as { wakeLock?: { request(t: string): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen').then((w) => { wake.current = w; }).catch(() => {});
    return () => { clearInterval(t); wake.current?.release().catch(() => {}); };
  }, [online]);

  async function toggle() {
    setBusy(true); setErr('');
    try {
      if (!online) { const p = await getPosition(); await api('/provider/online', { body: { online: true, ...p } }); }
      else await api('/provider/online', { body: { online: false } });
      await reload();
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  }

  return (
    <main className="scr">
      <div className="row"><div><div className="mt">Welcome back</div><h1>{(user?.name || profile.name).split(' ')[0]}</h1></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="pill ok">Verified</span><Avatar name={profile.name} src={profile.photo_url} size={44} /></div></div>
      <InstallPrompt />
      <div className="card hi" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderColor: online ? 'rgba(16,185,129,.3)' : undefined }}>
        <div><b style={{ fontSize: 18 }}>{online ? "You're online" : "You're offline"}</b>
          <div className="mt">{online ? 'Keep this app open to receive requests' : 'Go online to receive requests'}</div></div>
        <button type="button" role="switch" aria-checked={online} aria-label="Online status" disabled={busy} className={'sw' + (online ? ' on' : '')} onClick={toggle} />
      </div>
      <ErrorText error={err} />
      {active && <Link to={`/job/${active.id}`} className="card hi" style={{ display: 'block' }}><b>Active job · {active.customer?.name || active.service_name}</b><div className="mt">{active.status === 'accepted' ? 'Waiting for customer to confirm' : 'Tap to continue'}</div></Link>}
      <div className="grid2">
        <div className="card"><div className="mt">Jobs done</div><h1>{profile.jobs_done}</h1></div>
        <div className="card"><div className="mt">Rating</div><h1>{profile.rating_count ? `${profile.rating_avg} ★` : 'New'}</h1></div>
      </div>
      <div className="card dash" style={{ textAlign: 'center', padding: '26px 14px' }}>
        <div className="mt">{online ? 'Waiting for requests near you…' : 'Turn online to start receiving requests'}</div>
      </div>
      {offer && <OfferSheet key={offer.id} offer={offer} onDone={() => { setDismissed((d) => [...d, offer.id]); offers.reload(); }} />}
    </main>
  );
}
