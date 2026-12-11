import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../AuthContext';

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
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-heading"><span className="eyebrow">Join BandBook</span><h1>Create your account</h1><p>Discover events and reserve tickets in seconds.</p></div>
        <form onSubmit={handleSubmit} className="stacked-form">
          <div className="field"><label htmlFor="name">Full name</label><input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></div>
          <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required /></div>
          <div className="field"><label htmlFor="confirmPassword">Confirm password</label><input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required /></div>
          {error && <p className="form-message error-message" role="alert">{error}</p>}
          <button className="button button-primary button-wide" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  );
}
