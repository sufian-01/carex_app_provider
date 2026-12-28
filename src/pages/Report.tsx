import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ErrorText, Loading } from '../components';
import { ROLE } from '../config';
import { api } from '../lib/api';
import { errMsg, useQuery } from '../lib/hooks';

interface Issue { id: string; category: string; description: string; status: string; resolution: string | null; created_at: string }
const CATS: [string, string][] = (ROLE as string) === 'customer'
  ? [['safety', 'I felt unsafe'], ['misconduct', 'Rude or improper behaviour'], ['payment', 'Payment or price problem'], ['no_show', 'Provider did not show up'], ['quality', 'Poor service'], ['fraud', 'Fraud or asked for extra money'], ['other', 'Something else']]
  : [['safety', 'I felt unsafe'], ['misconduct', 'Customer behaviour'], ['payment', 'Payment problem'], ['no_show', 'Customer not available'], ['fraud', 'Fraud'], ['other', 'Something else']];
const STATUS: Record<string, string> = { open: 'Received', investigating: 'We are looking into it', resolved: 'Resolved', dismissed: 'Closed' };

export default function Report() {
  const nav = useNavigate();
  const [qs] = useSearchParams();
  const booking = qs.get('booking');
  const [cat, setCat] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const mine = useQuery(() => api<Issue[]>('/support/issues'), [done]);

  async function send() {
    if (!cat) return setErr('Choose what happened.');
    if (text.trim().length < 10) return setErr('Please describe it in a few words (at least 10 characters).');
    setBusy(true); setErr('');
    try { await api('/support/issues', { body: { category: cat, description: text.trim(), booking_id: booking } }); setDone(true); setText(''); setCat(''); }
    catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  }

  return (
    <main className="scr">
      <button className="btn sm" onClick={() => nav(-1)} aria-label="Back">‹ Back</button>
      <h1>Report a problem</h1>
      {done ? (
        <div className="card hi" role="status"><b>Thank you. We have your report.</b><div className="mt">Our team reviews every report. For anything urgent or unsafe, use the SOS button during a booking.</div></div>
      ) : (<>
        <p className="tx2" style={{ margin: 0 }}>{booking ? 'About this booking.' : 'Tell us about a safety concern, a policy violation or any other problem.'} Your report is private.</p>
        <div className="chips" role="radiogroup" aria-label="What happened">
          {CATS.map(([k, l]) => <button key={k} role="radio" aria-checked={cat === k} className={'chip' + (cat === k ? ' on' : '')} onClick={() => setCat(k)}>{l}</button>)}
        </div>
        <div><label htmlFor="d">What happened?</label><textarea id="d" className="in" rows={5} maxLength={2000} style={{ padding: 12 }} value={text} onChange={(e) => setText(e.target.value)} /></div>
        <ErrorText error={err} />
        <button className="btn p" onClick={send} disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
      </>)}
      <div className="mt" style={{ marginTop: 10 }}>Your reports</div>
      {mine.loading && !mine.data && <Loading />}
      {mine.data?.length === 0 && <div className="card dash mt" style={{ textAlign: 'center' }}>No reports yet.</div>}
      {mine.data?.map((i) => (
        <div key={i.id} className="card"><div className="row"><b style={{ textTransform: 'capitalize' }}>{i.category.replace('_', ' ')}</b><span className="mt">{STATUS[i.status] ?? i.status}</span></div>
          <div className="tx2" style={{ marginTop: 4 }}>{i.description}</div>{i.resolution && <div className="mt" style={{ marginTop: 6, color: 'var(--ok)' }}>Our reply: {i.resolution}</div>}</div>))}
    </main>
  );
}
