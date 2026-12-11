import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider } from './AuthContext';
import { RequireAdmin, RequireAuth } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import ScrollProgress from './components/ScrollProgress';
import Admin from './pages/Admin';
import Home from './pages/Home';
import Login from './pages/Login';
import MyBookings from './pages/MyBookings';
import NotFound from './pages/NotFound';
import PastEvents from './pages/PastEvents';
import Register from './pages/Register';

const CURRENT_YEAR = new Date().getFullYear();

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="relative flex min-h-screen flex-col">
          <ScrollProgress />
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events" element={<Navigate to="/" replace />} />
            <Route path="/past-events" element={<PastEvents />} />
            <Route path="/past" element={<Navigate to="/past-events" replace />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth />}><Route path="/bookings" element={<MyBookings />} /></Route>
            <Route element={<RequireAdmin />}><Route path="/admin" element={<Admin />} /></Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          <footer className="relative mt-auto border-t border-white/10 bg-black/45">
            <div className="absolute inset-x-0 top-0 h-px archive-line" />
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] lg:px-8">
              <div>
                <Link className="flex items-center gap-3" to="/" aria-label="BandBook home">
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand text-xs font-black text-ink shadow-[0_12px_35px_-14px_rgba(255,93,58,0.9)]" aria-hidden="true">BB</span>
                  <span className="text-xl font-black tracking-tight text-cream">Band<span className="text-brand">Book</span></span>
                </Link>
                <p className="mt-4 max-w-sm text-sm text-muted">A darker, bolder home for live events, big ideas, and the people who fill the room.</p>
              </div>
              <div>
                <strong className="mb-4 block text-xs font-black tracking-[0.18em] text-accent uppercase">Explore</strong>
                <div className="grid gap-3 text-sm font-semibold text-muted">
                  <Link className="transition hover:text-cream" to="/">Upcoming events</Link>
                  <Link className="transition hover:text-cream" to="/past-events">Past events</Link>
                  <Link className="transition hover:text-cream" to="/bookings">My bookings</Link>
                </div>
              </div>
              <div>
                <strong className="mb-4 block text-xs font-black tracking-[0.18em] text-accent uppercase">Account</strong>
                <div className="grid gap-3 text-sm font-semibold text-muted">
                  <Link className="transition hover:text-cream" to="/login">Log in</Link>
                  <Link className="transition hover:text-cream" to="/register">Create account</Link>
                  <Link className="transition hover:text-cream" to="/admin">Organizer dashboard</Link>
                </div>
              </div>
            </div>
            <div className="border-t border-white/10">
              <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <span>© {CURRENT_YEAR} BandBook. Built for rooms that deserve a full house.</span>
                <span>Live events · Real seats · Better nights</span>
              </div>
            </div>
          </footer>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
