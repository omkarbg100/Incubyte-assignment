import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../AuthContext';
import AuthVisual from '../components/AuthVisual';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(formEvent) {
    formEvent.preventDefault();
    setError('');
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    setSubmitting(true);
    try { await register(name, email, password); navigate('/'); }
    catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  }

  return (
    <main className="relative flex flex-1 items-center overflow-hidden px-4 py-12 sm:px-6">
      <div className="glow-orb -right-24 bottom-10 size-80 bg-brand/15" />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <AuthVisual eyebrow="Join the room" title="One account. Every kind of night." copy="Create your BandBook account to book seats, track reservations, and keep your next great night within reach." />
        <section className="card w-full max-w-lg p-6 sm:p-8 lg:justify-self-end">
          <div className="mb-7">
            <span className="eyebrow">New member</span>
            <h1 className="text-3xl font-black text-cream sm:text-4xl">Create your account</h1>
            <p className="m-0 text-muted">Discover events and reserve tickets in seconds.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="field"><label className="label" htmlFor="name">Full name</label><input className="input" id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></div>
            <div className="field"><label className="label" htmlFor="email">Email address</label><input className="input" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
            <div className="field"><label className="label" htmlFor="password">Password</label><input className="input" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required /></div>
            <div className="field"><label className="label" htmlFor="confirmPassword">Confirm password</label><input className="input" id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required /></div>
            {error && <p className="form-message error-message m-0" role="alert">{error}</p>}
            <button className="btn btn-primary btn-wide mt-1" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
          </form>
          <p className="mt-6 mb-0 text-center text-sm text-muted">Already have an account? <Link className="font-black text-brand transition hover:text-accent" to="/login">Log in</Link></p>
        </section>
      </div>
    </main>
  );
}
