import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, ErrorText, Loading } from '../components';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { errMsg, useQuery } from '../lib/hooks';
import { Booking } from '../lib/types';

export default function JobPage() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const [poll, setPoll] = useState(4000);
  const q = useQuery(async () => {
    const b = await api<Booking>(`/provider/bookings/${id}`);
    setPoll(['accepted', 'confirmed', 'in_progress'].includes(b.status) ? 4000 : 0);
    return b;
  }, [id], poll);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function act(path: string, body: unknown = {}) {
    setBusy(true); setErr('');
    try { await api(`/provider/bookings/${id}${path}`, { body }); await q.reload(); setPoll(4000); } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  }
  const b = q.data;
  if (!b) return <main className="scr">{q.loading ? <Loading /> : <><div className="banner" role="alert">{q.error?.message ?? 'Job not found'}</div><Link to="/" className="btn">Home</Link></>}</main>;
  const Report = <Link to={`/report?booking=${b.id}`} className="mt" style={{ textAlign: 'center', textDecoration: 'underline', padding: 8 }}>Report a problem with this job</Link>;
  const Back = <button className="btn sm" onClick={() => nav('/')} aria-label="Home">‹ Home</button>;
  const collect = b.pay_mode === 'cash' ? b.total_paise - b.cash_lock_paise : 0;

  if (b.status === 'accepted') return (
    <main className="scr">{Back}<span className="pill warn">Waiting for customer</span><h1>You got the booking</h1>
      <p className="tx2">The customer needs to confirm. This page updates by itself. Please don't leave yet.</p>
      <div className="card"><b>{b.service_name}</b><div className="mt">{b.hours} hrs · {b.scheduled_at ? new Date(b.scheduled_at).toLocaleString('en-IN') : 'Now'}</div></div>
      <ErrorText error={err} /><div className="flex1" /><button className="btn" disabled={busy} onClick={() => confirm('Cancel this job?') && act('/cancel', { reason: 'Provider cancelled' })}>Cancel job</button></main>);

  if (b.status === 'confirmed' || b.status === 'in_progress') return (
    <main className="scr">
      {Back}
      <span className="pill pri">{b.status === 'confirmed' ? 'Head to the customer' : 'Service in progress'}</span>
      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Avatar name={b.customer?.name ?? ''} src={b.customer?.photo_url} />
        <div className="flex1"><b>{b.customer?.name || 'Customer'}</b><div className="mt">{b.service_name} · {b.hours} hrs</div></div>
        {b.customer?.phone && <a className="btn sm" href={`tel:+${b.customer.phone}`}>Call</a>}
      </div>
      <div className="card"><div className="mt">Address</div><div>{b.address_line}</div>{b.note && <div className="mt" style={{ marginTop: 6 }}>Note: {b.note}</div>}</div>
      <a className="btn p" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`}>Navigate</a>
      {b.status === 'confirmed' ? (
        <div className="card hi">
          <label htmlFor="otp">Enter the customer's 4-digit code to start</label>
          <input id="otp" className="in" inputMode="numeric" maxLength={4} autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} style={{ textAlign: 'center', fontSize: 22, letterSpacing: '.3em' }} />
        </div>) : <div className="card hi"><b>Service started</b><div className="mt">Tap complete when the visit is finished.</div></div>}
      <div className="mt" style={{ textAlign: 'center' }}>{b.pay_mode === 'online' ? 'Paid online. Nothing to collect.' : `Collect ${rupees(collect)} from the customer (cash or UPI).`}</div>
      <ErrorText error={err} />
      <div className="flex1" />
      {b.status === 'confirmed'
        ? <button className="btn p" disabled={busy || code.length !== 4} onClick={() => act('/start', { code })}>Start service</button>
        : <button className="btn ok" disabled={busy} onClick={() => confirm('Mark this service as complete?') && act('/complete')}>Complete service</button>}
      {b.status === 'confirmed' && <button className="btn" disabled={busy} onClick={() => confirm('Cancel this job? Repeated cancellations affect your account.') && act('/cancel', { reason: 'Provider cancelled' })}>Cancel job</button>}
      {Report}
    </main>);

  if (b.status === 'completed') return (
    <main className="scr">{Back}<span className="pill ok">Completed</span><h1>Well done</h1>
      <div className="card"><div className="row"><span>Booking total</span><b>{rupees(b.total_paise)}</b></div>
        <div className="mt">{b.pay_mode === 'online' ? 'Your earnings are added to your wallet.' : `Make sure you collected ${rupees(collect)} from the customer. CareX's share is deducted from your wallet.`}</div></div>
      <div className="flex1" /><Link to="/earnings" className="btn p">See earnings</Link>{Report}</main>);

  return <main className="scr">{Back}<h1>Job {b.status === 'cancelled' ? 'cancelled' : 'closed'}</h1><p className="tx2">This job is no longer active.</p><Link to="/" className="btn p">Back to home</Link></main>;
}
