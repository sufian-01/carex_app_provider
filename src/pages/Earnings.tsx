import { useStore } from '../lib/store';

const rupee = (n: number) => '₹' + n.toLocaleString('en-IN');

export default function Earnings() {
  const { earnings } = useStore();
  const total = earnings.reduce((a, e) => a + e.amount, 0);
  const dues = Math.round(earnings.filter((e) => e.pay === 'cash').reduce((a, e) => a + e.amount, 0) * 0.2);
  return (
    <main className="scr">
      <h1>Earnings</h1>
      <div className="card hi"><div className="mt">This week</div><h1 style={{ fontSize: 38 }}>{rupee(total)}</h1><div className="mt">Next payout Monday to your bank account</div></div>
      <div className="grid2">
        <div className="card"><div className="mt">Jobs</div><h2>{earnings.length}</h2></div>
        <div className="card"><div className="mt">Wallet dues</div><h2 style={{ color: 'var(--warn)' }}>{rupee(dues)}</h2></div>
      </div>
      <div className="card hi" style={{ borderColor: 'rgba(245,158,11,.3)' }}><b>Cash jobs</b><div className="mt">Commission on pay-after-service bookings is deducted from your next payout. Clear dues above ₹1,000 to stay online.</div></div>
      <div className="mt">Recent</div>
      {earnings.length === 0 ? <div className="card dash mt" style={{ textAlign: 'center' }}>No completed jobs yet.</div> : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {earnings.map((e, i) => <div key={i} className="row"><span>{e.label}</span><b style={{ color: 'var(--ok)' }}>+{rupee(e.amount)}</b></div>)}
        </div>
      )}
    </main>
  );
}
