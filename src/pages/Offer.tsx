import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Job, setState, useStore } from '../lib/store';

const TOTAL = 45;
const rupee = (n: number) => '₹' + n.toLocaleString('en-IN');

export default function OfferPage() {
  const { offer } = useStore();
  const nav = useNavigate();
  const [left, setLeft] = useState(TOTAL);

  useEffect(() => {
    const t = setInterval(() => setLeft((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left <= 0) { setState({ offer: null }); nav('/', { replace: true }); }
  }, [left, nav]);

  if (!offer) return <Navigate to="/" replace />;

  function accept() {
    // TODO backend: POST /v1/provider/offers/{id}/accept (first accept wins; handle "already taken")
    const job: Job = { id: offer!.id, customer: 'Priya Singh', address: 'Flat 4B, Abul Fazal Enclave, Jamia Nagar', note: offer!.note, earn: offer!.earn, otp: '4827', stage: 'enroute', pay: 'online' };
    setState({ job, offer: null });
    nav('/job', { replace: true });
  }
  function decline() { setState({ offer: null }); nav('/', { replace: true }); }

  return (
    <main className="scr" style={{ background: 'var(--s1)' }}>
      <div className="row"><span style={{ color: 'var(--pri-h)', fontWeight: 600, fontSize: 13 }}>NEW REQUEST</span>
        <h1 aria-live="off" style={{ color: 'var(--warn)' }}>0:{String(Math.max(left, 0)).padStart(2, '0')}</h1></div>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={left} aria-label="Time left to respond"><div style={{ width: `${(left / TOTAL) * 100}%` }} /></div>
      <h1 style={{ fontSize: 28, marginTop: 8 }}>{offer.service}</h1>
      <div className="card hi" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row"><span>Distance</span><b>{offer.distanceKm} km · {offer.etaMin} min</b></div>
        <div className="row"><span>Duration</span><b>{offer.hours} hours</b></div>
        <div className="row"><span>When</span><b>Now</b></div>
        <div className="row"><span>Pickup area</span><b>{offer.area}</b></div>
      </div>
      <div className="card hi"><div className="mt">You'll earn</div><h1 style={{ fontSize: 34, color: 'var(--ok)' }}>{rupee(offer.earn)}</h1>
        <div className="mt">After 20% CareX commission. Customer note: {offer.note}</div></div>
      <div className="mt" style={{ textAlign: 'center' }}>Exact address is shown after you accept.</div>
      <div className="flex1" />
      <button className="btn ok" onClick={accept}>Accept request</button>
      <button className="btn" onClick={decline}>Decline</button>
    </main>
  );
}
