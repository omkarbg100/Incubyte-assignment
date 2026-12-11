import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import { formatDateTime, formatPrice } from '../utils';

function canCancel(booking) {
  const event = booking.event;
  return booking.status === 'confirmed' && event && typeof event === 'object' && new Date(event.dateTime).getTime() > Date.now();
}

export default function MyBookings() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true); setError('');
    try { setBookings(await apiFetch('/api/bookings/me', { token })); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  async function cancelBooking(bookingId) {
    setCancellingId(bookingId); setError(''); setMessage('');
    try { await apiFetch(`/api/bookings/${bookingId}/cancel`, { method: 'POST', token }); setMessage('Booking cancelled. Your tickets have been returned.'); await loadBookings(); }
    catch (requestError) { setError(requestError.message); }
    finally { setCancellingId(''); }
  }

  return (
    <main className="page-shell">
      <div className="page-heading"><div><span className="eyebrow">Your reservations</span><h1>My Bookings</h1><p>Review confirmed and cancelled bookings, and cancel while there is still time.</p></div><Link className="button button-primary" to="/">Browse events</Link></div>
      {message && <p className="form-message success-message" role="status">{message}</p>}
      {error && <p className="form-message error-message" role="alert">{error}</p>}
      {loading && <div className="empty-state"><div className="spinner" />Loading your bookings…</div>}
      {!loading && bookings.length === 0 && !error && <div className="empty-state"><h3>No bookings yet</h3><p>When you reserve tickets, they will appear here.</p><Link className="button button-primary" to="/">Find an event</Link></div>}

      <div className="booking-list">
        {bookings.map((booking) => {
          const event = booking.event && typeof booking.event === 'object' ? booking.event : null;
          const cancelled = booking.status === 'cancelled';
          return (
            <article className="booking-card" key={booking.id}>
              <div className="booking-card-header"><div><span className={`status-badge ${cancelled ? 'status-cancelled' : 'status-confirmed'}`}>{booking.status}</span><h3>{event?.name || 'Event'}</h3><p>{event?.venue || 'Venue unavailable'}{event?.eventCode ? ` · ${event.eventCode}` : ''}</p></div><strong className="booking-total">{formatPrice(booking.totalPrice)}</strong></div>
              <div className="booking-meta">
                <div><span>Event time</span><strong>{event ? formatDateTime(event.dateTime) : 'Unavailable'}</strong></div>
                <div><span>Tickets</span><strong>{booking.tickets}</strong></div>
                <div><span>Booked on</span><strong>{formatDateTime(booking.bookedAt)}</strong></div>
                <div><span>Category</span><strong>{event?.category || '—'}</strong></div>
              </div>
              <div className="booking-card-footer"><span>Booking ID: {booking.id}</span>{canCancel(booking) && <button className="button button-danger" type="button" disabled={cancellingId === booking.id} onClick={() => cancelBooking(booking.id)}>{cancellingId === booking.id ? 'Cancelling…' : 'Cancel'}</button>}</div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
