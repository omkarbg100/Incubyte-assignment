import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../AuthContext';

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
    <header className="navbar">
      <Link className="brand" to="/" onClick={closeMenu} aria-label="BandBook home">
        <span className="brand-mark" aria-hidden="true">BB</span>
        <span>Band<span>Book</span></span>
      </Link>

      <button className="menu-button" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>

      <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
        <NavLink to="/" end onClick={closeMenu}>Events</NavLink>
        {user && <NavLink to="/bookings" onClick={closeMenu}>My Bookings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin" onClick={closeMenu}>Admin</NavLink>}
        {user ? (
          <>
            <span className="user-chip" title={user.email}>{user.name}</span>
            <button className="button button-ghost" type="button" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" onClick={closeMenu}>Log in</NavLink>
            <Link className="button button-primary nav-cta" to="/register" onClick={closeMenu}>Create account</Link>
          </>
        )}
      </nav>
    </header>
  );
}
