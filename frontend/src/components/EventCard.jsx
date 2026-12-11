import { useEffect, useState } from 'react';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import { formatDateTime, formatPrice } from '../utils';
import { visualForCategory } from '../visuals';

export default function EventCard({ event, onBooked }) {
  const { token, user } = useAuth();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(Date.now);

  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  const soldOut = Number(event.seatsAvailable) === 0;
  const started = new Date(event.dateTime).getTime() <= currentTime;
  const disabled = soldOut || started || !user || submitting;
  const visual = visualForCategory(event.category);

  async function handleBook(eventForm) {
    eventForm.preventDefault();
    setMessage('');
    setError('');

    if (soldOut || started) return;
    if (!Number.isInteger(tickets) || tickets < 1) {
      setError('Tickets must be a whole number of at least 1.');
      return;
    }
    if (tickets > event.seatsAvailable) {
      setError(`Only ${event.seatsAvailable} seats are available.`);
      return;
    }
    if (!user) {
      setError('Please log in to book tickets.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await apiFetch(`/api/events/${event.id}/book`, { method: 'POST', token, body: { tickets } });
      setMessage(`Booked ${booking.tickets} ticket${booking.tickets === 1 ? '' : 's'}. Total: ${formatPrice(booking.totalPrice)}.`);
      setTickets(1);
      if (onBooked) await onBooked();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <article className={`group card card-hover flex min-w-0 flex-col overflow-hidden ${started ? 'opacity-75' : ''}`}>
      <div className="image-sheen relative h-44 overflow-hidden bg-panel">
        <img className="h-full w-full object-cover transition duration-700 group-hover:scale-110" src={visual.image} alt={visual.alt} loading="lazy" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
          <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-black tracking-wide text-accent uppercase backdrop-blur">{event.category}</span>
          <span className={`rounded-full border px-3 py-1 text-xs font-bold backdrop-blur ${started ? 'border-white/15 bg-black/55 text-muted' : soldOut ? 'border-red-400/30 bg-red-500/15 text-red-200' : 'border-emerald-400/25 bg-emerald-500/15 text-emerald-200'}`}>{started ? 'Started' : soldOut ? 'Sold out' : 'Upcoming'}</span>
        </div>
        <span className="absolute bottom-4 left-4 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-cream/80 backdrop-blur">{event.eventCode}</span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="mt-1 text-xl font-black leading-tight text-cream">{event.name}</h3>
        <p className="mt-2 text-sm text-muted">{event.venue}</p>
        <time className="mt-3 block text-sm font-medium text-cream/70" dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="panel p-3"><span className="mb-1 block text-xs text-muted">Ticket price</span><strong className="text-sm text-cream">{formatPrice(event.ticketPrice)}</strong></div>
          <div className="panel p-3"><span className="mb-1 block text-xs text-muted">Seats left</span><strong className="text-sm text-cream">{event.seatsAvailable}</strong></div>
        </div>

        <form className="mt-auto pt-5" onSubmit={handleBook}>
          <label className="label mb-2" htmlFor={`tickets-${event.id}`}>Tickets</label>
          <div className="grid grid-cols-[72px_1fr] gap-2">
            <input
              className="input px-2 text-center"
              id={`tickets-${event.id}`}
              type="number"
              min="1"
              max={event.seatsAvailable}
              step="1"
              value={tickets}
              disabled={disabled}
              onChange={(inputEvent) => setTickets(Number(inputEvent.target.value))}
            />
            <button className="btn btn-primary px-3" type="submit" disabled={disabled} title={soldOut ? 'Sold out' : started ? 'Event has already started' : !user ? 'Log in to book' : 'Book tickets'}>
              {soldOut ? 'Sold out' : started ? 'Started' : submitting ? 'Booking…' : 'Book'}
            </button>
          </div>
        </form>

        {(message || error) && <p className={`form-message ${error ? 'error-message' : 'success-message'}`} role="status">{error || message}</p>}
      </div>
    </article>
  );
}
