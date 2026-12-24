import { setState, reset } from '../lib/store';

const items = [
  { t: 'Application submitted', d: 'Done', st: 'done' },
  { t: 'Document review', d: 'In progress', st: 'now' },
  { t: 'Background check', d: '', st: 'todo' },
  { t: 'Approved — go online', d: '', st: 'todo' }
];

export default function ReviewStatus() {
  return (
    <main className="scr">
      <span className="pill warn">Under review</span>
      <h1>We're checking your documents</h1>
      <p className="tx2" style={{ margin: 0 }}>This usually takes 1–2 working days. We'll notify you the moment it's done.</p>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((i) => (
          <div key={i.t} style={{ display: 'flex', gap: 12 }}>
            <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800,
              ...(i.st === 'done' ? { background: 'var(--ok)', color: 'var(--bg)' } : { border: `2px solid ${i.st === 'now' ? 'var(--warn)' : '#475569'}` }) }}>{i.st === 'done' ? '✓' : ''}</span>
            <div><b style={i.st === 'todo' ? { color: 'var(--mt)' } : undefined}>{i.t}</b>{i.d && <div className="mt">{i.d}</div>}</div>
          </div>
        ))}
      </div>
      <div className="card hi"><b>If something's missing</b><div className="mt">We'll mark the document here and you can re-upload it. You won't need to start again.</div></div>
      <div className="flex1" />
      {import.meta.env.DEV && <button className="btn dev" onClick={() => setState({ status: 'approved' })}>DEV: simulate admin approval</button>}
      <button className="btn" onClick={reset}>Sign out</button>
    </main>
  );
}
