import { useState } from 'react';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import { formatDateTime } from '../utils';

export default function AdminEventCard({ event, onChanged, onEdit, onDelete }) {
  const { token } = useAuth();
  const [seats, setSeats] = useState(1);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function addSeats(formEvent) {
    formEvent.preventDefault(); setError(''); setMessage('');
    if (!Number.isInteger(seats) || seats < 1) { setError('Seats must be a whole number of at least 1.'); return; }
    setSubmitting(true);
    try { const updated = await apiFetch(`/api/events/${event.id}/add-seats`, { method: 'POST', token, body: { seats } }); setSeats(1); setMessage(`Seats increased to ${updated.seatsAvailable}.`); if (onChanged) await onChanged(); }
    catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  }

  return (
    <article className="admin-event-card">
      <div className="admin-event-main"><div className="event-card-top"><span className="category-pill">{event.category}</span><span className="event-code">{event.eventCode}</span></div><h3>{event.name}</h3><p>{event.venue} · {formatDateTime(event.dateTime)}</p></div>
      <div className="admin-event-stats"><div><span>Price</span><strong>{event.ticketPrice}</strong></div><div><span>Seats</span><strong>{event.seatsAvailable}</strong></div></div>
      <form className="add-seats-form" onSubmit={addSeats}><label htmlFor={`seats-${event.id}`}>Add seats</label><div><input id={`seats-${event.id}`} type="number" min="1" step="1" value={seats} onChange={(e) => setSeats(Number(e.target.value))} /><button className="button button-ghost" type="submit" disabled={submitting}>Add seats</button></div></form>
      {(message || error) && <p className={error ? 'form-message error-message' : 'form-message success-message'} role="status">{error || message}</p>}
      <div className="admin-actions"><button className="button button-ghost" type="button" onClick={() => onEdit(event)}>Update</button><button className="button button-danger" type="button" onClick={() => onDelete(event)}>Delete</button></div>
    </article>
  );
}
