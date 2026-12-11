import { useState } from 'react';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import { formatDateTime, formatPrice } from '../utils';
import { visualForCategory } from '../visuals';

export default function AdminEventCard({ event, onChanged, onEdit, onDelete }) {
  const { token } = useAuth();
  const [seats, setSeats] = useState(1);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const visual = visualForCategory(event.category);

  async function addSeats(formEvent) {
    formEvent.preventDefault(); setError(''); setMessage('');
    if (!Number.isInteger(seats) || seats < 1) { setError('Seats must be a whole number of at least 1.'); return; }
    setSubmitting(true);
    try { const updated = await apiFetch(`/api/events/${event.id}/add-seats`, { method: 'POST', token, body: { seats } }); setSeats(1); setMessage(`Seats increased to ${updated.seatsAvailable}.`); if (onChanged) await onChanged(); }
    catch (requestError) { setError(requestError.message); }
    finally { setSubmitting(false); }
  }

  return (
    <article className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.035] transition hover:border-brand/30">
      <div className="grid gap-4 p-4 lg:grid-cols-[88px_minmax(0,1.4fr)_auto_minmax(180px,0.8fr)_auto] lg:items-center">
        <div className="relative hidden h-20 w-20 overflow-hidden rounded-2xl border border-white/10 bg-panel lg:block">
          <img className="h-full w-full object-cover" src={visual.image} alt={visual.alt} loading="lazy" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
        </div>
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-black text-accent uppercase">{event.category}</span>
            <span className="text-xs font-bold text-muted">{event.eventCode}</span>
          </div>
          <h3 className="mt-2 text-lg font-black text-cream">{event.name}</h3>
          <p className="m-0 text-sm text-muted">{event.venue} · {formatDateTime(event.dateTime)}</p>
        </div>
        <div className="flex gap-3">
          <div className="panel p-3"><span className="block text-xs text-muted">Price</span><strong className="text-sm text-cream">{formatPrice(event.ticketPrice)}</strong></div>
          <div className="panel p-3"><span className="block text-xs text-muted">Seats</span><strong className="text-sm text-cream">{event.seatsAvailable}</strong></div>
        </div>
        <form className="min-w-[180px]" onSubmit={addSeats}>
          <label className="label mb-2 text-xs" htmlFor={`seats-${event.id}`}>Add seats</label>
          <div className="grid grid-cols-[65px_1fr] gap-2">
            <input className="input px-2" id={`seats-${event.id}`} type="number" min="1" step="1" value={seats} onChange={(e) => setSeats(Number(e.target.value))} />
            <button className="btn btn-secondary px-3 whitespace-normal" type="submit" disabled={submitting}>Add seats</button>
          </div>
        </form>
        <div className="flex flex-wrap gap-2"><button className="btn btn-secondary px-3" type="button" onClick={() => onEdit(event)}>Update</button><button className="btn btn-danger px-3" type="button" onClick={() => onDelete(event)}>Delete</button></div>
      </div>
      {(message || error) && <p className={`form-message ${error ? 'error-message' : 'success-message'} mx-4 mb-4`} role="status">{error || message}</p>}
    </article>
  );
}
