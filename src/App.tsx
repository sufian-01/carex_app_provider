import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { Loading } from './components';
import { api } from './lib/api';
import { useQuery } from './lib/hooks';
import { useSession } from './lib/session';
import { Profile as P } from './lib/types';
import Earnings from './pages/Earnings';
import Home from './pages/Home';
import JobPage from './pages/Job';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Profile from './pages/Profile';
import Report from './pages/Report';
import ReviewStatus from './pages/ReviewStatus';
import { ProfileCtx } from './profile';

function Provider() {
  const { user } = useSession();
  const q = useQuery(() => api<P>('/provider/profile'), [], 15000);
  if (!q.data) return <div className="app">{q.error ? <main className="scr"><div className="banner" role="alert">{q.error.message} <button className="btn sm" onClick={q.reload}>Retry</button></div></main> : <Loading />}</div>;
  const profile = q.data;
  const ctx = { profile, reload: async () => { await q.reload(); } };
  const status = profile.review_status;

  if (status === 'draft' || status === 'needs_info' || status === 'rejected') return <ProfileCtx.Provider value={ctx}><div className="app"><Onboarding user={user!} /></div></ProfileCtx.Provider>;
  if (status === 'submitted') return <ProfileCtx.Provider value={ctx}><div className="app"><ReviewStatus /></div></ProfileCtx.Provider>;

  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'on' : '');
  return (
    <ProfileCtx.Provider value={ctx}>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/job/:id" element={<JobPage />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/report" element={<Report />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <nav className="nav" aria-label="Main">
          <NavLink to="/" end className={cls}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>Home</NavLink>
          <NavLink to="/earnings" className={cls}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 7V6a2 2 0 0 1 2-2h11"/><circle cx="16" cy="13.5" r="1.2"/></svg>Earnings</NavLink>
          <NavLink to="/profile" className={cls}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg>Profile</NavLink>
        </nav>
      </div>
    </ProfileCtx.Provider>
  );
}

export default function App() {
  const { user, ready } = useSession();
  if (!ready) return <div className="app"><Loading /></div>;
  if (!user) return <div className="app"><Login /></div>;
  return <Provider />;
}
