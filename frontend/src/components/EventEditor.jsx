import { useState } from 'react';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import { CATEGORIES, fromDateTimeLocal, toDateTimeLocal } from '../utils';

function emptyEvent() {
  return { eventCode: '', name: '', venue: '', category: 'concert', dateTime: '', ticketPrice: 0, seatsAvailable: 1 };
}

export default function EventEditor({ event, onSaved, onCancel }) {
  const [form, setForm] = useState(() => event ? {
    eventCode: event.eventCode || '',
    name: event.name || '',
    venue: event.venue || '',
    category: event.category || 'concert',
    dateTime: toDateTimeLocal(event.dateTime),
    ticketPrice: event.ticketPrice ?? 0,
    seatsAvailable: event.seatsAvailable ?? 0,
  } : emptyEvent());
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { token } = useAuth();

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); }

  async function handleSubmit(formEvent) {
    formEvent.preventDefault();
    setError(''); setSubmitting(true);
    try {
      const payload = { ...form, ticketPrice: Number(form.ticketPrice), seatsAvailable: Number(form.seatsAvailable), dateTime: fromDateTimeLocal(form.dateTime) };
      const saved = await apiFetch(event ? `/api/events/${event.id}` : '/api/events', { method: event ? 'PUT' : 'POST', token, body: payload });
      if (onSaved) await onSaved(saved);
      if (onCancel) onCancel();
    } catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  }

  return (
    <form className="admin-event-form" onSubmit={handleSubmit}>
      <h3>{event ? 'Update event' : 'Add a new event'}</h3>
      <div className="form-grid">
        <div className="field"><label>Event code</label><input value={form.eventCode} onChange={(e) => update('eventCode', e.target.value)} maxLength="120" required /></div>
        <div className="field"><label>Event name</label><input value={form.name} onChange={(e) => update('name', e.target.value)} maxLength="180" required /></div>
        <div className="field"><label>Venue</label><input value={form.venue} onChange={(e) => update('venue', e.target.value)} maxLength="180" required /></div>
        <div className="field"><label>Category</label><select value={form.category} onChange={(e) => update('category', e.target.value)}>{CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
        <div className="field"><label>Date and time</label><input type="datetime-local" value={form.dateTime} onChange={(e) => update('dateTime', e.target.value)} required /></div>
        <div className="field"><label>Ticket price</label><input type="number" min="0" step="0.01" value={form.ticketPrice} onChange={(e) => update('ticketPrice', e.target.value)} required /></div>
        <div className="field"><label>Seats available</label><input type="number" min="0" step="1" value={form.seatsAvailable} onChange={(e) => update('seatsAvailable', e.target.value)} required /></div>
      </div>
      {error && <p className="form-message error-message" role="alert">{error}</p>}
      <div className="form-actions"><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : event ? 'Save changes' : 'Add event'}</button>{onCancel && <button className="button button-ghost" type="button" onClick={onCancel}>Cancel</button>}</div>
    </form>
  );
}
