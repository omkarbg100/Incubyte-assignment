import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../AuthContext';
import AuthVisual from '../components/AuthVisual';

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
    <main className="relative flex flex-1 items-center overflow-hidden px-4 py-12 sm:px-6">
      <div className="glow-orb -left-20 top-20 size-72 bg-brand/15" />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <AuthVisual eyebrow="Welcome back" title="The room remembers. So do we." copy="Log in to pick up where you left off, revisit your bookings, and get first look at what’s next." />
        <section className="card w-full max-w-md p-6 sm:p-8 lg:justify-self-end">
          <div className="mb-7">
            <span className="eyebrow">Member access</span>
            <h1 className="text-3xl font-black text-cream sm:text-4xl">Log in to BandBook</h1>
            <p className="m-0 text-muted">Your next event and bookings are waiting.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="field"><label className="label" htmlFor="email">Email address</label><input className="input" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
            <div className="field"><label className="label" htmlFor="password">Password</label><input className="input" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></div>
            {error && <p className="form-message error-message m-0" role="alert">{error}</p>}
            <button className="btn btn-primary btn-wide mt-1" type="submit" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'}</button>
          </form>
          <p className="mt-6 mb-0 text-center text-sm text-muted">New here? <Link className="font-black text-brand transition hover:text-accent" to="/register">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
}
