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
          <NavLink to="/" end className={cls}>Home</NavLink>
          <NavLink to="/earnings" className={cls}>Earnings</NavLink>
          <NavLink to="/profile" className={cls}>Profile</NavLink>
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
