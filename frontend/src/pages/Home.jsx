import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../AuthContext';
import { apiFetch } from '../api';
import EventCard from '../components/EventCard';
import HeroStage from '../components/HeroStage';
import { CATEGORIES } from '../utils';
import { GALLERY_IMAGES } from '../visuals';

const EMPTY_FILTERS = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', priceMin: '', priceMax: '' };

const EVENT_TYPES = [
  { name: 'Concerts', category: 'concert', description: 'Bands, artists, festivals, and unforgettable live music.', image: GALLERY_IMAGES[0].src, alt: GALLERY_IMAGES[0].alt },
  { name: 'Conferences', category: 'conference', description: 'Talks, workshops, summits, and professional networking.', image: GALLERY_IMAGES[5].src, alt: GALLERY_IMAGES[5].alt },
  { name: 'Sports', category: 'sports', description: 'Matches, tournaments, clubs, and stadium experiences.', image: GALLERY_IMAGES[6].src, alt: GALLERY_IMAGES[6].alt },
  { name: 'Theatre', category: 'theatre', description: 'Plays, musicals, shows, and audience entertainment.', image: GALLERY_IMAGES[3].src, alt: GALLERY_IMAGES[3].alt },
  { name: 'Corporate events', category: 'conference', description: 'Launches, offsites, dinners, and company gatherings.', image: GALLERY_IMAGES[1].src, alt: GALLERY_IMAGES[1].alt },
  { name: 'Community events', category: 'concert', description: 'Fundraisers, local gigs, fairs, and public celebrations.', image: GALLERY_IMAGES[2].src, alt: GALLERY_IMAGES[2].alt },
];

const ORGANIZER_FEATURES = [
  { title: 'Plan', description: 'Set event codes, venues, categories, dates, pricing, and ticket inventory.', number: '01' },
  { title: 'Publish', description: 'Showcase upcoming events and let attendees search by venue, type, date, or price.', number: '02' },
  { title: 'Sell tickets', description: 'Reserve seats safely while tracking confirmed and cancelled bookings.', number: '03' },
  { title: 'Manage', description: 'Admins update events, add seats, control availability, and remove cancelled listings.', number: '04' },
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

  function selectCategory(category) {
    setFilters((current) => ({ ...current, category }));
    setAppliedFilters((current) => ({ ...current, category }));
  }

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
    <main className="w-full flex-1 overflow-x-clip">
      <section className="relative border-b border-white/10">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="glow-orb -left-24 top-20 size-64 bg-brand/20" />
        <div className="glow-orb -right-20 bottom-10 size-72 bg-accent/10" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8 lg:py-24">
          <div className="relative z-10 max-w-3xl">
            <span className="chip mb-6 border-brand/25 bg-brand/10 text-accent"><span className="size-1.5 rounded-full bg-brand shadow-[0_0_14px_rgba(255,93,58,0.9)]" /> Live events. Real rooms. One calendar.</span>
            <h1 className="max-w-3xl text-[clamp(3.2rem,8vw,6.7rem)] font-black leading-[0.89] tracking-[-0.065em] text-cream">Make the room <span className="text-gradient">remember.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted sm:text-xl">Discover concerts, conferences, sport, theatre, and community nights. Book the good seats before they disappear.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? <a className="btn btn-primary" href="#events">Explore upcoming</a> : <Link className="btn btn-primary" to="/register">Get started</Link>}
              <Link className="btn btn-secondary" to="/past-events">Enter the archive</Link>
              {user?.role === 'admin' ? <Link className="btn btn-ghost" to="/admin">Open dashboard</Link> : user ? <Link className="btn btn-ghost" to="/bookings">My bookings</Link> : <Link className="btn btn-ghost" to="/login">Log in</Link>}
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-muted">
              <span className="flex items-center gap-3"><span className="flex -space-x-2"><span className="size-8 rounded-full border-2 border-ink bg-brand/80" /><span className="size-8 rounded-full border-2 border-ink bg-accent/80" /><span className="size-8 rounded-full border-2 border-ink bg-cream/70" /></span>Built for full houses</span>
              <span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-success" />Live seat inventory</span>
              <span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-accent" />Every event type</span>
            </div>
          </div>
          <HeroStage />
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-5 grid max-w-7xl grid-cols-2 gap-3 px-4 sm:px-6 lg:grid-cols-4 lg:px-8" aria-label="Current event statistics">
        {eventStats.map((stat) => (
          <article className="group rounded-3xl border border-white/10 bg-panel/85 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl transition hover:-translate-y-1 hover:border-brand/35" key={stat.label}>
            <span className="text-xs font-bold tracking-wide text-muted uppercase">{stat.label}</span>
            <strong className="my-2 block text-3xl font-black tracking-tight text-cream sm:text-4xl">{stat.value}</strong>
            <small className="text-xs text-muted">{stat.detail}</small>
            <div className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-white/5"><span className="block h-full w-1/2 bg-gradient-to-r from-brand to-accent transition-all duration-500 group-hover:w-full" /></div>
          </article>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="section-heading">
          <div><span className="eyebrow">Pick your frequency</span><h2>Every kind of night, one place.</h2></div>
          <p>From arena-scale shows to intimate rooms, find the events that fit your kind of energy.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {EVENT_TYPES.map((type, index) => (
            <article className="group relative min-h-72 overflow-hidden rounded-[1.75rem] border border-white/10 bg-panel" key={type.name}>
              <img className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-700 group-hover:scale-110 group-hover:opacity-75" src={type.image} alt={type.alt} loading="lazy" decoding="async" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/5" />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-black text-accent backdrop-blur">0{index + 1}</span>
                <span className="size-2 rounded-full bg-brand opacity-0 shadow-[0_0_18px_rgba(255,93,58,1)] transition group-hover:opacity-100" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <h3 className="text-2xl font-black text-cream">{type.name}</h3>
                <p className="mb-4 line-clamp-2 max-w-sm text-sm leading-6 text-cream/65">{type.description}</p>
                <button className="inline-flex items-center gap-2 text-sm font-black text-accent transition hover:text-cream" type="button" onClick={() => { selectCategory(type.category); document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' }); }}>Find events <span aria-hidden="true">↗</span></button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="relative border-y border-white/10 bg-white/[0.025] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="section-heading">
            <div><span className="eyebrow">Inside the room</span><h2>More than a ticket scan.</h2></div>
            <Link className="btn btn-secondary" to="/past-events">See past events</Link>
          </div>
        </div>
        <div className="marquee-mask overflow-hidden">
          <div className="marquee-track flex w-max gap-4 px-4">
            {[...GALLERY_IMAGES, ...GALLERY_IMAGES].map((image, index) => (
              <figure className="relative m-0 h-52 w-72 shrink-0 overflow-hidden rounded-[1.5rem] border border-white/10 bg-panel sm:h-64 sm:w-96" key={`${image.src}-${index}`}>
                <img className="h-full w-full object-cover transition duration-700 hover:scale-105" src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
                <figcaption className="absolute bottom-4 left-4 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-xs font-bold text-cream backdrop-blur">{image.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <p className="mx-auto mt-5 max-w-7xl px-4 text-xs text-muted sm:px-6 lg:px-8">Event photography from Unsplash · Free license</p>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" id="events">
        <div className="section-heading"><div><span className="eyebrow">What’s next</span><h2>Upcoming events</h2></div><p>{events.length} event{events.length === 1 ? '' : 's'} found</p></div>

        <div className="mb-4 flex flex-wrap gap-2">
          <button className={`chip transition ${appliedFilters.category === '' ? 'border-brand/40 bg-brand/15 text-accent' : 'hover:border-brand/30 hover:text-cream'}`} type="button" onClick={() => selectCategory('')}>All events</button>
          {CATEGORIES.map((category) => <button className={`chip capitalize transition ${appliedFilters.category === category ? 'border-brand/40 bg-brand/15 text-accent' : 'hover:border-brand/30 hover:text-cream'}`} key={category} type="button" onClick={() => selectCategory(category)}>{category}</button>)}
        </div>

        <form className="card grid grid-cols-1 gap-4 p-4 md:grid-cols-2 md:p-6 xl:grid-cols-4" onSubmit={applyFilters} aria-label="Search and filter events">
          <div className="field xl:col-span-2"><label className="label" htmlFor="name">Search name</label><input className="input" id="name" value={filters.name} onChange={(e) => updateFilter('name', e.target.value)} placeholder="Artist, conference, match…" /></div>
          <div className="field"><label className="label" htmlFor="venue">Venue</label><input className="input" id="venue" value={filters.venue} onChange={(e) => updateFilter('venue', e.target.value)} placeholder="Any venue" /></div>
          <div className="field"><label className="label" htmlFor="category">Category</label><select className="input" id="category" value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}><option value="">All categories</option>{CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
          <div className="field"><label className="label" htmlFor="dateFrom">Date from</label><input className="input" id="dateFrom" type="date" value={filters.dateFrom} onChange={(e) => updateFilter('dateFrom', e.target.value)} /></div>
          <div className="field"><label className="label" htmlFor="dateTo">Date to</label><input className="input" id="dateTo" type="date" value={filters.dateTo} onChange={(e) => updateFilter('dateTo', e.target.value)} /></div>
          <div className="field"><label className="label" htmlFor="priceMin">Min price</label><input className="input" id="priceMin" type="number" min="0" step="0.01" value={filters.priceMin} onChange={(e) => updateFilter('priceMin', e.target.value)} placeholder="0" /></div>
          <div className="field"><label className="label" htmlFor="priceMax">Max price</label><input className="input" id="priceMax" type="number" min="0" step="0.01" value={filters.priceMax} onChange={(e) => updateFilter('priceMax', e.target.value)} placeholder="Any" /></div>
          <div className="flex items-end gap-3 md:col-span-2 xl:col-span-4"><button className="btn btn-primary flex-1" type="submit">Search events</button>{hasFilters && <button className="btn btn-secondary flex-1" type="button" onClick={clearFilters}>Clear</button>}</div>
        </form>

        {!user && <div className="card mt-6 flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center"><div><strong className="text-cream">Log in to see upcoming events.</strong><p className="m-0 text-sm text-muted">Events and ticket reservations are available to registered members.</p></div><Link className="btn btn-primary" to="/login">Log in</Link></div>}
        {error && <p className="form-message error-message" role="alert">{error}</p>}
        {loading && <div className="empty-state mt-6"><div className="spinner" /><span className="mt-3">Loading events…</span></div>}
        {!loading && user && events.length === 0 && !error && <div className="empty-state mt-6"><div><h3 className="font-black text-cream">No upcoming events match</h3><p>Try clearing filters or checking back soon.</p>{hasFilters && <button className="btn btn-secondary mt-4" type="button" onClick={clearFilters}>Clear filters</button>}</div></div>}

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{events.map((event) => <EventCard key={event.id} event={event} onBooked={() => loadEvents(appliedFilters)} />)}</div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.025] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="section-heading"><div><span className="eyebrow">For organizers</span><h2>Run the room with clarity.</h2></div><p>Track event types, venues, seat inventory, bookings, cancellations, and administrator updates.</p></div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {ORGANIZER_FEATURES.map((feature) => (
              <article className="group relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-panel/80 p-6 transition hover:-translate-y-1 hover:border-brand/35" key={feature.title}>
                <span className="text-5xl font-black text-white/10 transition group-hover:text-brand/20">{feature.number}</span>
                <h3 className="mt-5 text-xl font-black text-cream">{feature.title}</h3>
                <p className="m-0 text-sm text-muted">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="section-heading"><div><span className="eyebrow">Industry voices</span><h2>What event teams say</h2></div><p>Real testimonials found online, with sources linked. These are third-party reviews, not reviews of BandBook.</p></div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {REVIEWS.map((review) => (
            <article className="card flex flex-col p-6" key={review.url + review.name}>
              <span className="text-5xl leading-none text-brand" aria-hidden="true">“</span>
              <blockquote className="my-4 mx-0 text-sm leading-7 text-cream/75">{review.quote}</blockquote>
              <footer className="mt-auto grid gap-1 text-xs text-muted"><strong className="text-sm text-cream">{review.name}</strong><span>{review.role}</span><a className="font-bold break-words text-brand transition hover:text-accent" href={review.url} target="_blank" rel="noreferrer">Source: {review.source}</a></footer>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-brand/25 bg-gradient-to-br from-[#1f0d09] via-[#140b0a] to-ink p-8 shadow-[0_50px_120px_-50px_rgba(255,93,58,0.4)] sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="glow-orb -right-10 -top-16 size-72 bg-brand/25" />
          <div className="relative">
            <span className="eyebrow">The next great night</span>
            <h2 className="max-w-2xl text-3xl font-black text-cream sm:text-5xl">Your next event starts with one seat.</h2>
            <p className="m-0 max-w-2xl text-cream/65">Create an event calendar, publish upcoming dates, and manage every ticket in one responsive workspace.</p>
          </div>
          <div className="relative mt-6 flex flex-wrap gap-3 lg:mt-0">
            <Link className="btn bg-accent text-ink hover:bg-cream" to="/past-events">Explore the archive</Link>
            {user?.role === 'admin' ? <Link className="btn btn-secondary" to="/admin">Open admin</Link> : user ? <a className="btn btn-secondary" href="#events">Browse events</a> : <Link className="btn btn-secondary" to="/register">Create account</Link>}
          </div>
        </div>
      </section>
    </main>
  );
}
