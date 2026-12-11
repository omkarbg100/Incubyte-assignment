import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import EventCard from '../components/EventCard';
import { CATEGORIES } from '../utils';

const EMPTY_FILTERS = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', priceMin: '', priceMax: '' };

const CONCERT_IMAGE = 'https://images.unsplash.com/photo-1496596634762-c92dca7d13a4?auto=format&fit=crop&w=1200&q=80';
const CONFERENCE_IMAGE = 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80';
const SPORTS_IMAGE = 'https://images.unsplash.com/photo-1556962021-9d0303621643?auto=format&fit=crop&w=1200&q=80';
const LIVE_MUSIC_IMAGE = 'https://images.unsplash.com/photo-1599467556534-6a0cfcb0daf8?auto=format&fit=crop&w=1200&q=80';

const EVENT_IMAGES = [
  { src: CONCERT_IMAGE, alt: 'Crowd at a nighttime concert with colorful stage lighting', caption: 'Concerts & festivals' },
  { src: CONFERENCE_IMAGE, alt: 'Audience seated in a modern conference auditorium', caption: 'Conferences & workshops' },
  { src: SPORTS_IMAGE, alt: 'Professional football match in a packed stadium', caption: 'Sports & community' },
  { src: LIVE_MUSIC_IMAGE, alt: 'Musician performing live on stage', caption: 'Live music & theatre' },
];

const EVENT_TYPES = [
  { name: 'Concerts', category: 'concert', description: 'Bands, artists, festivals, and unforgettable live music.' },
  { name: 'Conferences', category: 'conference', description: 'Talks, workshops, summits, and professional networking.' },
  { name: 'Sports', category: 'sports', description: 'Matches, tournaments, clubs, and stadium experiences.' },
  { name: 'Theatre', category: 'theatre', description: 'Plays, musicals, shows, and audience entertainment.' },
  { name: 'Corporate events', category: 'conference', description: 'Launches, offsites, dinners, and company gatherings.' },
  { name: 'Community events', category: 'concert', description: 'Fundraisers, local gigs, fairs, and public celebrations.' },
];

const ORGANIZER_FEATURES = [
  { title: 'Plan', description: 'Set event codes, venues, categories, dates, pricing, and ticket inventory.' },
  { title: 'Publish', description: 'Showcase upcoming events and let attendees search by venue, type, date, or price.' },
  { title: 'Sell tickets', description: 'Reserve seats safely while tracking confirmed and cancelled bookings.' },
  { title: 'Manage', description: 'Admins update events, add seats, control availability, and remove cancelled listings.' },
];

const REVIEWS = [
  {
    quote: 'The start to our multi-day conference with hundreds in attendance was incredibly low stress thanks to the work of the Conference & Event Services crew. I highly recommend CES to anyone at CMU who is organizing events, big or small!',
    name: 'Nick Gisolfi',
    role: 'Project Scientist, CMU Robotics Institute',
    source: 'Carnegie Mellon University Conference & Event Services',
    url: 'https://www.cmu.edu/conferences/contact/client-testimonials.html',
  },
  {
    quote: 'I feel very lucky to have had the CES crew to help with our event from planning to execution. Everything is impressive! Our event would not have happened if it were not for the CES crew.',
    name: 'Jieshi Chen',
    role: 'Principal Research Programmer and Analyst, CMU Robotics Institute',
    source: 'Carnegie Mellon University Conference & Event Services',
    url: 'https://www.cmu.edu/conferences/contact/client-testimonials.html',
  },
  {
    quote: 'We had an excellent experience working with EasyConferences for Persuasive 2026. Their team was professional, responsive, and very supportive throughout the conference organization process. Their reliable assistance helped us run the conference smoothly, and I would be very happy to work with them again.',
    name: 'Prof. Kaoru Sumi',
    role: 'Persuasive 2026',
    source: 'EasyConferences',
    url: 'https://easyconferences.eu/testimonials',
  },
];

function toQuery(filters) {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value !== '' && value !== null) query.set(key, value); });
  return query.toString();
}

export default function Home() {
  const { token, user } = useAuth();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const hasFilters = useMemo(() => Object.values(appliedFilters).some(Boolean), [appliedFilters]);

  const eventStats = useMemo(() => {
    const eventTypes = new Set(events.map((event) => event.category?.toLowerCase()).filter(Boolean));
    const venues = new Set(events.map((event) => event.venue?.trim().toLowerCase()).filter(Boolean));
    const seatsAvailable = events.reduce((total, event) => total + (Number(event.seatsAvailable) || 0), 0);
    return [
      { label: 'Upcoming events', value: events.length, detail: 'Currently listed' },
      { label: 'Event types', value: eventTypes.size, detail: 'In your schedule' },
      { label: 'Venues', value: venues.size, detail: 'Hosting events' },
      { label: 'Seats available', value: seatsAvailable, detail: 'Ready to book' },
    ];
  }, [events]);

  const loadEvents = useCallback(async (searchFilters = appliedFilters) => {
    if (!token) { setEvents([]); return; }
    setLoading(true);
    setError('');
    try {
      const queryString = toQuery(searchFilters);
      const hasSearch = Object.values(searchFilters).some(Boolean);
      const path = hasSearch ? `/api/events/search${queryString ? `?${queryString}` : ''}` : '/api/events';
      setEvents(await apiFetch(path, { token }));
    } catch (requestError) {
      setError(requestError.message);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, token]);

  useEffect(() => { loadEvents(appliedFilters); }, [appliedFilters, loadEvents, token]);

  function updateFilter(key, value) { setFilters((current) => ({ ...current, [key]: value })); }

  function applyFilters(formEvent) {
    formEvent.preventDefault();
    if (filters.priceMin !== '' && filters.priceMax !== '' && Number(filters.priceMin) > Number(filters.priceMax)) {
      setError('Minimum price cannot be greater than maximum price.');
      return;
    }
    if (filters.dateFrom && filters.dateTo && new Date(filters.dateFrom) > new Date(filters.dateTo)) {
      setError('Start date cannot be after end date.');
      return;
    }
    setAppliedFilters({ ...filters });
  }

  function clearFilters() { setFilters(EMPTY_FILTERS); setAppliedFilters(EMPTY_FILTERS); setError(''); }

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">Events for bands, teams & communities</span>
          <h1>Organize every event. <span className="gradient-text">Fill every seat.</span></h1>
          <p>A modern home for concerts, conferences, sports, theatre, festivals, and community events. Discover what’s coming up, reserve tickets, and manage your entire event calendar.</p>
          <div className="hero-actions">
            {user ? <a className="button button-primary" href="#events">Explore events</a> : <Link className="button button-primary" to="/register">Get started</Link>}
            {user?.role === 'admin' ? <Link className="button button-ghost" to="/admin">Add event</Link> : !user ? <Link className="button button-ghost" to="/login">Log in</Link> : <Link className="button button-ghost" to="/bookings">My bookings</Link>}
          </div>
        </div>

        <div className="hero-gallery" aria-label="Event photography">
          {EVENT_IMAGES.map((image, index) => (
            <figure className={`hero-photo hero-photo-${index + 1}`} key={image.src}>
              <img src={image.src} alt={image.alt} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
              <figcaption>{image.caption}</figcaption>
            </figure>
          ))}
          <a className="photo-credit" href="https://unsplash.com/license" target="_blank" rel="noreferrer">Event photos from Unsplash · Free license</a>
        </div>
      </section>

      <section className="stats-section" aria-label="Current event statistics">
        {eventStats.map((stat) => <article className="stat-card" key={stat.label}><span>{stat.label}</span><strong>{stat.value}</strong><small>{stat.detail}</small></article>)}
      </section>

      <section className="showcase-section">
        <div className="section-heading"><div><span className="eyebrow">Event types</span><h2>Something for every audience</h2></div><p>Concerts, conferences, sports, theatre, and more—under one clear event calendar.</p></div>
        <div className="event-type-grid">
          {EVENT_TYPES.map((type) => <article className="event-type-card" key={type.name}><span className={`event-type-icon type-${type.category}`} aria-hidden="true" /><h3>{type.name}</h3><p>{type.description}</p><button className="text-button" type="button" onClick={() => { const category = type.category; setFilters((current) => ({ ...current, category })); setAppliedFilters((current) => ({ ...current, category })); document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' }); }}>View matching events</button></article>)}
        </div>
      </section>

      <section className="organizer-section">
        <div className="section-heading"><div><span className="eyebrow">For organizers</span><h2>Run your events with clarity</h2></div><p>Track events organized, event types, venues, seat inventory, confirmed bookings, cancellations, and administrator updates.</p></div>
        <div className="organizer-grid">{ORGANIZER_FEATURES.map((feature) => <article key={feature.title}><h3>{feature.title}</h3><p>{feature.description}</p></article>)}</div>
      </section>

      <section className="events-section" id="events">
        <div className="section-heading"><div><span className="eyebrow">What’s on</span><h2>Upcoming events</h2></div><p>{events.length} event{events.length === 1 ? '' : 's'} found</p></div>

        <form className="filters-panel" onSubmit={applyFilters} aria-label="Search and filter events">
          <div className="filter-field filter-search"><label htmlFor="name">Search name</label><input id="name" value={filters.name} onChange={(e) => updateFilter('name', e.target.value)} placeholder="Artist, conference, match…" /></div>
          <div className="filter-field"><label htmlFor="venue">Venue</label><input id="venue" value={filters.venue} onChange={(e) => updateFilter('venue', e.target.value)} placeholder="Any venue" /></div>
          <div className="filter-field"><label htmlFor="category">Category</label><select id="category" value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}><option value="">All categories</option>{CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
          <div className="filter-field"><label htmlFor="dateFrom">Date from</label><input id="dateFrom" type="date" value={filters.dateFrom} onChange={(e) => updateFilter('dateFrom', e.target.value)} /></div>
          <div className="filter-field"><label htmlFor="dateTo">Date to</label><input id="dateTo" type="date" value={filters.dateTo} onChange={(e) => updateFilter('dateTo', e.target.value)} /></div>
          <div className="filter-field"><label htmlFor="priceMin">Min price</label><input id="priceMin" type="number" min="0" step="0.01" value={filters.priceMin} onChange={(e) => updateFilter('priceMin', e.target.value)} placeholder="0" /></div>
          <div className="filter-field"><label htmlFor="priceMax">Max price</label><input id="priceMax" type="number" min="0" step="0.01" value={filters.priceMax} onChange={(e) => updateFilter('priceMax', e.target.value)} placeholder="Any" /></div>
          <div className="filter-actions"><button className="button button-primary" type="submit">Search events</button>{hasFilters && <button className="button button-ghost" type="button" onClick={clearFilters}>Clear</button>}</div>
        </form>

        {!user && <div className="notice auth-notice"><div><strong>Log in to see upcoming events.</strong><p>Events and ticket reservations are available to registered members.</p></div><Link className="button button-primary" to="/login">Log in</Link></div>}
        {error && <p className="form-message error-message" role="alert">{error}</p>}
        {loading && <div className="empty-state"><div className="spinner" />Loading events…</div>}
        {!loading && user && events.length === 0 && !error && <div className="empty-state"><h3>No upcoming events match</h3><p>Try clearing filters or checking back soon.</p>{hasFilters && <button className="button button-ghost" type="button" onClick={clearFilters}>Clear filters</button>}</div>}

        <div className="events-grid">{events.map((event) => <EventCard key={event.id} event={event} onBooked={() => loadEvents(appliedFilters)} />)}</div>
      </section>

      <section className="reviews-section">
        <div className="section-heading"><div><span className="eyebrow">Industry voices</span><h2>What event teams say</h2></div><p>Real testimonials found online, with sources linked. These are third-party reviews, not reviews of BandBook.</p></div>
        <div className="reviews-grid">
          {REVIEWS.map((review) => <article className="review-card" key={review.url + review.name}><span className="quote-mark" aria-hidden="true">“</span><blockquote>{review.quote}</blockquote><footer><strong>{review.name}</strong><span>{review.role}</span><a href={review.url} target="_blank" rel="noreferrer">Source: {review.source}</a></footer></article>)}
        </div>
      </section>

      <section className="final-cta">
        <div><span className="eyebrow">Start organizing</span><h2>Your next event starts here.</h2><p>Create your event calendar, publish upcoming dates, and manage every ticket in one responsive workspace.</p></div>
        {user?.role === 'admin' ? <Link className="button button-primary" to="/admin">Open admin</Link> : user ? <a className="button button-primary" href="#events">Browse events</a> : <Link className="button button-primary" to="/register">Create account</Link>}
      </section>
    </main>
  );
}
