import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../AuthContext';

const navLinkClass = ({ isActive }) => `rounded-full px-3.5 py-2 text-sm font-bold transition ${isActive ? 'bg-cream text-ink shadow-[0_10px_30px_-16px_rgba(247,240,232,0.8)]' : 'text-muted hover:bg-white/5 hover:text-cream'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function closeMenu() { setMenuOpen(false); }
  function handleLogout() {
    logout();
    closeMenu();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link className="flex items-center gap-3" to="/" onClick={closeMenu} aria-label="BandBook home">
          <span className="grid size-10 place-items-center rounded-2xl bg-brand text-xs font-black text-ink shadow-[0_12px_35px_-14px_rgba(255,93,58,0.9)]" aria-hidden="true">BB</span>
          <span className="text-lg font-black tracking-tight text-cream">Band<span className="text-brand">Book</span></span>
        </Link>

        <button className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-cream lg:hidden" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span className="block h-0.5 w-5 rounded bg-current" />
          <span className="mt-1.5 block h-0.5 w-5 rounded bg-current" />
          <span className="mt-1.5 block h-0.5 w-5 rounded bg-current" />
        </button>

        <nav className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-4 top-full flex-col gap-2 rounded-[1.5rem] border border-white/10 bg-panel/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-2xl lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none`} aria-label="Main navigation">
          <NavLink className={navLinkClass} to="/" end onClick={closeMenu}>Upcoming</NavLink>
          <NavLink className={navLinkClass} to="/past-events" onClick={closeMenu}>Past events</NavLink>
          {user && <NavLink className={navLinkClass} to="/bookings" onClick={closeMenu}>My bookings</NavLink>}
          {user?.role === 'admin' && <NavLink className={navLinkClass} to="/admin" onClick={closeMenu}>Admin</NavLink>}
          {user ? (
            <>
              <span className="max-w-40 truncate rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-muted" title={user.email}>{user.name}</span>
              <button className="btn btn-secondary w-full lg:w-auto" type="button" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink className={navLinkClass} to="/login" onClick={closeMenu}>Log in</NavLink>
              <Link className="btn btn-primary mt-2 lg:ml-2 lg:mt-0" to="/register" onClick={closeMenu}>Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
