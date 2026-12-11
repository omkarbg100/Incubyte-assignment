import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider } from './AuthContext';
import { RequireAdmin, RequireAuth } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Admin from './pages/Admin';
import Home from './pages/Home';
import Login from './pages/Login';
import MyBookings from './pages/MyBookings';
import NotFound from './pages/NotFound';
import Register from './pages/Register';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Navigate to="/" replace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route element={<RequireAuth />}><Route path="/bookings" element={<MyBookings />} /></Route>
          <Route element={<RequireAdmin />}><Route path="/admin" element={<Admin />} /></Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        <footer className="site-footer"><strong>BandBook</strong><span>Discover events. Reserve seats. Keep track.</span><Link to="/">Events</Link></footer>
      </AuthProvider>
    </BrowserRouter>
  );
}
