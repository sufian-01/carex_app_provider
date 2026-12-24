import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar } from '../components';
import { Offer, setState, useStore } from '../lib/store';

const rupee = (n: number) => '₹' + n.toLocaleString('en-IN');

// DEV only: stands in for a backend push (WebSocket / Web Push) that delivers a dispatch offer.
function fakeOffer(): Offer {
  return { id: String(Date.now()), service: 'Hospital companion', distanceKm: 1.2, etaMin: 6, hours: 3, area: 'Jamia Nagar', earn: 840, note: 'Wheelchair needed.' };
}

export default function Home() {
  const s = useStore();
  const nav = useNavigate();
  useEffect(() => { if (s.offer && s.online) nav('/offer'); }, [s.offer, s.online, nav]);

  const today = s.earnings.reduce((a, e) => a + e.amount, 0);
  const activeJob = s.job && s.job.stage !== 'done';

  return (
    <main className="scr">
      <div className="row"><div><div className="mt">Welcome back</div><h1>{s.name.split(' ')[0] || 'Provider'}</h1></div><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="pill ok">Verified</span><Avatar name={s.name} photo={s.photo} size={44} /></div></div>

      <div className="card hi" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderColor: s.online ? 'rgba(16,185,129,.3)' : undefined }}>
        <div><b style={{ fontSize: 18 }}>{s.online ? "You're online" : "You're offline"}</b>
          <div className="mt">{s.online ? 'Requests within 5 km will reach you' : 'Go online to receive requests'}</div></div>
        <button type="button" role="switch" aria-checked={s.online} aria-label="Online status" className={'sw' + (s.online ? ' on' : '')} onClick={() => setState({ online: !s.online })} />
      </div>

      {activeJob && <Link to="/job" className="card hi" style={{ display: 'block' }}><b>Active job · {s.job!.customer}</b><div className="mt">Tap to continue</div></Link>}

      <div className="grid2">
        <div className="card"><div className="mt">Earned</div><h1>{rupee(today)}</h1></div>
        <div className="card"><div className="mt">Rating</div><h1>4.9 ★</h1></div>
      </div>

      <div className="card dash" style={{ textAlign: 'center', padding: '26px 14px' }}>
        <div className="mt">{s.online ? 'Waiting for requests near you…' : 'Turn online to start receiving requests'}</div>
      </div>

      <div className="flex1" />
      {import.meta.env.DEV && s.online && <button className="btn dev" onClick={() => setState({ offer: fakeOffer() })}>DEV: simulate incoming request</button>}
    </main>
  );
}
