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
  const idPrefix = event ? `event-${event.id}` : 'new-event';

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
    <form className="mt-5 grid gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-4 sm:p-5" onSubmit={handleSubmit}>
      <h3 className="m-0 text-lg font-black text-cream">{event ? 'Update event' : 'Add a new event'}</h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="field"><label className="label" htmlFor={`${idPrefix}-event-code`}>Event code</label><input className="input" id={`${idPrefix}-event-code`} value={form.eventCode} onChange={(e) => update('eventCode', e.target.value)} maxLength="120" required /></div>
        <div className="field"><label className="label" htmlFor={`${idPrefix}-event-name`}>Event name</label><input className="input" id={`${idPrefix}-event-name`} value={form.name} onChange={(e) => update('name', e.target.value)} maxLength="180" required /></div>
        <div className="field"><label className="label" htmlFor={`${idPrefix}-venue`}>Venue</label><input className="input" id={`${idPrefix}-venue`} value={form.venue} onChange={(e) => update('venue', e.target.value)} maxLength="180" required /></div>
        <div className="field"><label className="label" htmlFor={`${idPrefix}-category`}>Category</label><select className="input" id={`${idPrefix}-category`} value={form.category} onChange={(e) => update('category', e.target.value)}>{CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
        <div className="field"><label className="label" htmlFor={`${idPrefix}-date-time`}>Date and time</label><input className="input" id={`${idPrefix}-date-time`} type="datetime-local" value={form.dateTime} onChange={(e) => update('dateTime', e.target.value)} required /></div>
        <div className="field"><label className="label" htmlFor={`${idPrefix}-ticket-price`}>Ticket price</label><input className="input" id={`${idPrefix}-ticket-price`} type="number" min="0" step="0.01" value={form.ticketPrice} onChange={(e) => update('ticketPrice', e.target.value)} required /></div>
        <div className="field"><label className="label" htmlFor={`${idPrefix}-seats-available`}>Seats available</label><input className="input" id={`${idPrefix}-seats-available`} type="number" min="0" step="1" value={form.seatsAvailable} onChange={(e) => update('seatsAvailable', e.target.value)} required /></div>
      </div>
      {error && <p className="form-message error-message m-0" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3"><button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : event ? 'Save changes' : 'Add event'}</button>{onCancel && <button className="btn btn-secondary" type="button" onClick={onCancel}>Cancel</button>}</div>
    </form>
  );
}
