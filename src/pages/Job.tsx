import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { setState, useStore } from '../lib/store';

export default function JobPage() {
  const s = useStore();
  const nav = useNavigate();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const job = s.job;
  if (!job || job.stage === 'done') return <Navigate to="/" replace />;

  function start() {
    // TODO backend: POST /v1/provider/bookings/{id}/start { otp }
    if (code !== job!.otp) return setErr('Wrong code. Ask the customer to check their app.');
    setErr(''); setState({ job: { ...job!, stage: 'started' } });
  }
  function complete() {
    // TODO backend: POST /v1/provider/bookings/{id}/complete
    setState({ job: { ...job!, stage: 'done' }, earnings: [{ label: `${job!.customer} · ${job!.pay}`, amount: job!.earn, pay: job!.pay }, ...s.earnings] });
    nav('/earnings', { replace: true });
  }

  return (
    <main className="scr">
      <span className="pill pri">{job.stage === 'enroute' ? 'Heading to customer' : 'Service in progress'}</span>
      <h1>{job.customer}</h1>
      <div className="card"><div className="mt">Address</div><div>{job.address}</div><div className="mt" style={{ marginTop: 4 }}>Note: {job.note}</div></div>
      <div style={{ display: 'flex', gap: 10 }}>
        <a className="btn p" style={{ flex: 1 }} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`}>Navigate</a>
        <a className="btn" style={{ flex: 1 }} href="tel:+910000000000">Call</a>
      </div>
      {job.stage === 'enroute' ? (
        <div className="card hi">
          <label htmlFor="otp">Enter customer's 4-digit code to start</label>
          <input id="otp" className="in" inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} style={{ textAlign: 'center', fontSize: 22, letterSpacing: '.3em' }} />
          {err && <div role="alert" className="err" style={{ marginTop: 8 }}>{err}</div>}
          {import.meta.env.DEV && <div className="mt" style={{ marginTop: 8 }}>Demo code: {job.otp}</div>}
        </div>
      ) : (
        <div className="card hi"><b>Service started</b><div className="mt">Tap complete when the visit is finished.</div></div>
      )}
      <div className="flex1" />
      <div className="mt" style={{ textAlign: 'center' }}>Payment: {job.pay === 'online' ? 'online · already paid' : 'collect cash/UPI from customer'}</div>
      {job.stage === 'enroute' ? <button className="btn p" disabled={code.length !== 4} onClick={start}>Start service</button> : <button className="btn ok" onClick={complete}>Complete service</button>}
    </main>
  );
}
