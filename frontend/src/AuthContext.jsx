import { createContext, useContext, useMemo, useState } from 'react';

import { apiFetch } from './api';

const AUTH_STORAGE_KEY = 'bandbook-auth';
const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const stored = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredAuth);
  const token = session?.token || '';
  const user = session?.user || null;

  function storeSession(nextSession) {
    setSession(nextSession);
    try {
      if (nextSession) window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
      else window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch { }
  }

  async function register(name, email, password) {
    const result = await apiFetch('/api/auth/register', { method: 'POST', body: { name, email, password } });
    const nextSession = { token: result.token, user: result.user };
    storeSession(nextSession);
    return nextSession;
  }

  async function login(email, password) {
    const result = await apiFetch('/api/auth/login', { method: 'POST', body: { email, password } });
    const nextSession = { token: result.token, user: result.user };
    storeSession(nextSession);
    return nextSession;
  }

  function logout() {
    storeSession(null);
  }

  const value = useMemo(() => ({ token, user, register, login, logout }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
