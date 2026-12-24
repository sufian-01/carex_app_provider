import { PhotoPicker } from '../components';
import { reset, setState, useStore } from '../lib/store';

export default function Profile() {
  const s = useStore();
  return (
    <main className="scr">
      <h1>Profile</h1>
      <PhotoPicker name={s.name} photo={s.photo} onChange={(p) => setState({ photo: p })} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row"><span>Name</span><b>{s.name}</b></div>
        <div className="row"><span>Mobile</span><b>{s.phone || 'Not added'}</b></div>
        <div className="row"><span>Email</span><b>{s.email || 'Not added'}</b></div>
        <div className="row"><span>Experience</span><b>{s.exp} yrs</b></div>
        <div className="row"><span>Rate</span><b>₹{s.rate}/hr</b></div>
        <div className="row"><span>Services</span><b style={{ textAlign: 'right' }}>{s.services.join(', ')}</b></div>
      </div>
      <div className="flex1" />
      <button className="btn bad" onClick={reset}>Sign out</button>
    </main>
  );
}
