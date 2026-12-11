import { useEffect, useState } from 'react';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import { formatDateTime, formatPrice } from '../utils';

export default function EventCard({ event, onBooked }) {
  const { token, user } = useAuth();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  const soldOut = Number(event.seatsAvailable) === 0;
  const started = new Date(event.dateTime).getTime() <= currentTime;
  const disabled = soldOut || started || !user || submitting;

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
    <article className={`event-card ${started ? 'event-past' : ''}`}>
      <div className="event-card-top">
        <span className={`category-pill category-${event.category}`}>{event.category}</span>
        <span className="event-code">{event.eventCode}</span>
      </div>
      <h3>{event.name}</h3>
      <p className="event-venue">{event.venue}</p>
      <time className="event-date" dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>

      <div className="event-facts">
        <div><span>Ticket price</span><strong>{formatPrice(event.ticketPrice)}</strong></div>
        <div><span>Seats available</span><strong>{event.seatsAvailable}</strong></div>
      </div>

      <form className="booking-form" onSubmit={handleBook}>
        <label htmlFor={`tickets-${event.id}`}>Tickets</label>
        <div className="booking-row">
          <input
            id={`tickets-${event.id}`}
            type="number"
            min="1"
            max={event.seatsAvailable}
            step="1"
            value={tickets}
            disabled={disabled}
            onChange={(inputEvent) => setTickets(Number(inputEvent.target.value))}
          />
          <button className="button button-primary" type="submit" disabled={disabled} title={soldOut ? 'Sold out' : started ? 'Event has already started' : !user ? 'Log in to book' : 'Book tickets'}>
            {soldOut ? 'Sold out' : started ? 'Started' : submitting ? 'Booking…' : 'Book'}
          </button>
        </div>
      </form>

      {(message || error) && <p className={error ? 'form-message error-message' : 'form-message success-message'} role="status">{error || message}</p>}
    </article>
  );
}
