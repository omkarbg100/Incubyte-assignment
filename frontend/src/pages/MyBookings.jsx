import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import { formatDateTime, formatPrice } from '../utils';
import { visualForCategory } from '../visuals';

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
    <main className="page">
      <div className="page-heading"><div><span className="eyebrow">Your reservations</span><h1>My bookings</h1><p>Review confirmed and cancelled bookings, and cancel while there is still time.</p></div><Link className="btn btn-primary" to="/">Browse events</Link></div>
      {message && <p className="form-message success-message" role="status">{message}</p>}
      {error && <p className="form-message error-message" role="alert">{error}</p>}
      {loading && <div className="empty-state"><div><div className="spinner" /><p className="mt-3 mb-0">Loading your bookings…</p></div></div>}
      {!loading && bookings.length === 0 && !error && <div className="empty-state"><div><h3 className="font-black text-cream">No bookings yet</h3><p>When you reserve tickets, they will appear here.</p><Link className="btn btn-primary mt-4" to="/">Find an event</Link></div></div>}

      <div className="grid gap-5">
        {bookings.map((booking) => {
          const event = booking.event && typeof booking.event === 'object' ? booking.event : null;
          const cancelled = booking.status === 'cancelled';
          const visual = visualForCategory(event?.category);
          return (
            <article className="card overflow-hidden" key={booking.id}>
              <div className="grid lg:grid-cols-[230px_1fr]">
                <div className="relative min-h-44 overflow-hidden">
                  <img className={`h-full w-full object-cover ${cancelled ? 'grayscale' : ''}`} src={visual.image} alt={visual.alt} loading="lazy" decoding="async" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent lg:bg-gradient-to-r" />
                  <span className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-xs font-black uppercase backdrop-blur ${cancelled ? 'border-red-400/30 bg-red-500/15 text-red-200' : 'border-emerald-400/25 bg-emerald-500/15 text-emerald-200'}`}>{booking.status}</span>
                  <span className="absolute bottom-4 left-4 text-xs font-bold text-cream/75">{event?.category || 'event'}</span>
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
                    <div>
                      <h3 className="text-xl font-black text-cream">{event?.name || 'Event'}</h3>
                      <p className="m-0 text-sm text-muted">{event?.venue || 'Venue unavailable'}{event?.eventCode ? ` · ${event.eventCode}` : ''}</p>
                    </div>
                    <strong className="text-xl whitespace-nowrap text-cream">{formatPrice(booking.totalPrice)}</strong>
                  </div>
                  <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="panel p-4"><span className="mb-1 block text-xs text-muted">Event time</span><strong className="text-sm text-cream">{event ? formatDateTime(event.dateTime) : 'Unavailable'}</strong></div>
                    <div className="panel p-4"><span className="mb-1 block text-xs text-muted">Tickets</span><strong className="text-sm text-cream">{booking.tickets}</strong></div>
                    <div className="panel p-4"><span className="mb-1 block text-xs text-muted">Booked on</span><strong className="text-sm text-cream">{formatDateTime(booking.bookedAt)}</strong></div>
                    <div className="panel p-4"><span className="mb-1 block text-xs text-muted">Category</span><strong className="text-sm text-cream">{event?.category || '—'}</strong></div>
                  </div>
                  <div className="flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-4 text-xs text-muted sm:flex-row sm:items-center">
                    <span className="break-all">Booking ID: {booking.id}</span>
                    {canCancel(booking) && <button className="btn btn-danger" type="button" disabled={cancellingId === booking.id} onClick={() => cancelBooking(booking.id)}>{cancellingId === booking.id ? 'Cancelling…' : 'Cancel booking'}</button>}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
