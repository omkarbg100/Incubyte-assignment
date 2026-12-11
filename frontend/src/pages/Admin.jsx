import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import AdminEventCard from '../components/AdminEventCard';
import EventEditor from '../components/EventEditor';

export default function Admin() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadEvents = useCallback(async () => {
    setLoading(true); setError('');
    try { setEvents(await apiFetch('/api/events', { token })); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { loadEvents(); }, [loadEvents]);

  async function saved() { setMessage('Event saved.'); setEditing(null); await loadEvents(); }
  async function createSaved() { setMessage('Event added.'); await loadEvents(); }

  async function deleteEvent(event) {
    if (!window.confirm(`Delete “${event.name}”? This cannot be undone.`)) return;
    setError(''); setMessage('');
    try { await apiFetch(`/api/events/${event.id}`, { method: 'DELETE', token }); setMessage('Event deleted.'); if (editing?.id === event.id) setEditing(null); await loadEvents(); }
    catch (requestError) { setError(requestError.message); }
  }

  return (
    <main className="page">
      <div className="page-heading"><div><span className="eyebrow">Administration</span><h1>Event control center</h1><p>Create and maintain events, keep seats accurate, and update what your audience sees.</p></div></div>
      {message && <p className="form-message success-message" role="status">{message}</p>}
      {error && <p className="form-message error-message" role="alert">{error}</p>}

      <section className="card mb-5 p-5 sm:p-6">
        <EventEditor onSaved={createSaved} />
      </section>

      <section className="card p-5 sm:p-6">
        <div className="section-heading"><div><h2>Upcoming events</h2><p>Manage details or add seats.</p></div><span className="chip">{events.length} events</span></div>
        {editing && <EventEditor key={editing.id} event={editing} onSaved={saved} onCancel={() => setEditing(null)} />}
        {loading && <div className="empty-state">Loading events…</div>}
        {!loading && events.length === 0 && !error && <div className="empty-state"><div><h3 className="font-black text-cream">No upcoming events</h3><p>Add your first event above.</p></div></div>}
        <div className="mt-5 grid gap-4">
          {events.map((event) => <AdminEventCard key={event.id} event={event} onChanged={loadEvents} onEdit={(selected) => { setEditing(selected); setMessage(''); }} onDelete={deleteEvent} />)}
        </div>
      </section>
    </main>
  );
}
