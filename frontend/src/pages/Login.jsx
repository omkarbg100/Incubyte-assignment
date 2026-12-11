import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || '/';

  async function handleSubmit(formEvent) {
    formEvent.preventDefault();
    setError('');
    setSubmitting(true);
    try { await login(email, password); navigate(destination, { replace: true }); }
    catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-heading"><span className="eyebrow">Welcome back</span><h1>Log in to BandBook</h1><p>Your next event and bookings are waiting.</p></div>
        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></div>
          {error && <p className="form-message error-message" role="alert">{error}</p>}
          <button className="button button-primary button-wide" type="submit" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
