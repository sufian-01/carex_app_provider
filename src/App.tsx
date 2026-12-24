import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './lib/store';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import ReviewStatus from './pages/ReviewStatus';
import Home from './pages/Home';
import OfferPage from './pages/Offer';
import JobPage from './pages/Job';
import Earnings from './pages/Earnings';
import Profile from './pages/Profile';

export default function App() {
  const s = useStore();
  const { pathname } = useLocation();

  if (!s.loggedIn) return <div className="app"><Login /></div>;
  if (s.status === 'draft') return <div className="app"><Onboarding /></div>;
  if (s.status === 'under_review') return <div className="app"><ReviewStatus /></div>;

  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'on' : '');
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/offer" element={<OfferPage />} />
        <Route path="/job" element={<JobPage />} />
        <Route path="/earnings" element={<Earnings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {pathname !== '/offer' && (
        <nav className="nav" aria-label="Main">
          <NavLink to="/" end className={cls}>Home</NavLink>
          <NavLink to="/earnings" className={cls}>Earnings</NavLink>
          <NavLink to="/profile" className={cls}>Profile</NavLink>
        </nav>
      )}
    </div>
  );
}
