import { Loading } from '../components';
import { api } from '../lib/api';
import { rupees } from '../lib/format';
import { useQuery } from '../lib/hooks';
import { Earnings as E } from '../lib/types';

const LABEL: Record<string, string> = { earning: 'Online booking', commission_due: 'Cash booking (CareX share)', payout: 'Payout', adjustment: 'Adjustment' };

export default function Earnings() {
  const q = useQuery(() => api<E>('/provider/earnings'), [], 20000);
  const d = q.data;
  return (
    <main className="scr">
      <h1>Earnings</h1>
      {q.loading && !d && <Loading />}
      {q.error && !d && <div className="banner" role="alert">{q.error.message}</div>}
      {d && (<>
        <div className="card hi"><div className="mt">{d.balance_paise >= 0 ? 'Wallet balance (owed to you)' : 'You owe CareX'}</div>
          <h1 style={{ fontSize: 38, color: d.balance_paise < 0 ? 'var(--warn)' : undefined }}>{rupees(Math.abs(d.balance_paise))}</h1>
          <div className="mt">{d.balance_paise >= 0 ? 'Paid out to your bank account. Payouts start soon; we will contact you.' : 'This is CareX\'s share of cash bookings. It is adjusted against your next earnings or collected by the CareX team.'}</div></div>
        <div className="grid2"><div className="card"><div className="mt">Jobs done</div><h2>{d.jobs_done}</h2></div></div>
        <div className="mt">History</div>
        {d.entries.length === 0 ? <div className="card dash mt" style={{ textAlign: 'center' }}>No completed jobs yet.</div> : (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {d.entries.map((e, i) => <div key={i} className="row"><span>{LABEL[e.kind] ?? e.kind}<div className="mt">{new Date(e.created_at).toLocaleDateString('en-IN')}</div></span><b style={{ color: e.amount_paise >= 0 ? 'var(--ok)' : 'var(--warn)' }}>{e.amount_paise >= 0 ? '+' : '-'}{rupees(Math.abs(e.amount_paise))}</b></div>)}
          </div>)}
      </>)}
    </main>
  );
}
