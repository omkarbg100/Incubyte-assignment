import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { formatDateTime } from '../utils';
import { ARCHIVE_EVENTS, CATEGORY_VISUALS, GALLERY_IMAGES } from '../visuals';

const CATEGORY_FILTERS = ['all', ...Object.keys(CATEGORY_VISUALS)];

function formatCount(value) {
  return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export default function PastEvents() {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = ARCHIVE_EVENTS.filter((event) => {
    const matchesCategory = category === 'all' || event.category === category;
    const search = query.trim().toLowerCase();
    const matchesQuery = !search || `${event.name} ${event.venue} ${event.category}`.toLowerCase().includes(search);
    return matchesCategory && matchesQuery;
  });

  const cities = new Set(ARCHIVE_EVENTS.map((event) => event.venue.split(',').at(-1).trim()));
  const attendance = ARCHIVE_EVENTS.reduce((total, event) => total + event.attendance, 0);

  useEffect(() => {
    if (!selected) return undefined;
    const previousOverflow = document.body.style.overflow;

    function onKeyDown(event) {
      if (event.key === 'Escape') setSelected(null);
    }

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected]);

  return (
    <main className="w-full flex-1 overflow-x-clip">
      <section className="relative border-b border-white/10">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="glow-orb left-1/3 top-10 size-80 bg-brand/20" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:px-8 lg:py-24">
          <div className="relative z-10">
            <span className="chip mb-6 border-brand/25 bg-brand/10 text-accent"><span className="size-1.5 rounded-full bg-brand shadow-[0_0_14px_rgba(255,93,58,0.9)]" /> The archive is open</span>
            <h1 className="text-[clamp(3.4rem,8vw,6.5rem)] font-black leading-[0.88] tracking-[-0.065em] text-cream">Rooms we <span className="text-gradient">filled.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">A curated look back at the nights, ideas, finals, and finales that made the calendar worth checking. Browse the moments, then find your next one.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn btn-primary" to="/">Find upcoming events</Link>
              <a className="btn btn-secondary" href="#archive">Browse the archive</a>
            </div>
          </div>

          <div className="relative">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <figure className="group relative col-span-2 m-0 h-56 overflow-hidden rounded-[1.75rem] border border-white/10 bg-panel sm:h-72">
                <img className="h-full w-full object-cover transition duration-700 group-hover:scale-105" src={ARCHIVE_EVENTS[0].image} alt={ARCHIVE_EVENTS[0].alt} decoding="async" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
                <figcaption className="absolute bottom-5 left-5"><span className="text-xs font-black tracking-[0.18em] text-accent uppercase">Archive 01</span><strong className="mt-1 block text-xl font-black text-cream">Afterglow nights</strong></figcaption>
              </figure>
              <figure className="group relative m-0 h-40 overflow-hidden rounded-[1.5rem] border border-white/10 bg-panel sm:h-48">
                <img className="h-full w-full object-cover transition duration-700 group-hover:scale-105" src={GALLERY_IMAGES[3].src} alt={GALLERY_IMAGES[3].alt} loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
                <figcaption className="absolute bottom-3 left-3 text-xs font-bold text-cream">Live sessions</figcaption>
              </figure>
              <figure className="group relative m-0 h-40 overflow-hidden rounded-[1.5rem] border border-white/10 bg-panel sm:h-48">
                <img className="h-full w-full object-cover transition duration-700 group-hover:scale-105" src={GALLERY_IMAGES[5].src} alt={GALLERY_IMAGES[5].alt} loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
                <figcaption className="absolute bottom-3 left-3 text-xs font-bold text-cream">Big ideas</figcaption>
              </figure>
            </div>
            <div className="float-slow absolute -bottom-8 -left-4 rounded-2xl border border-white/10 bg-panel/90 p-4 shadow-2xl shadow-black/50 backdrop-blur-xl sm:-left-8">
              <span className="text-[0.62rem] font-black tracking-[0.18em] text-accent uppercase">Collected memories</span>
              <strong className="mt-1 block text-2xl font-black text-cream">{formatCount(attendance)}</strong>
              <span className="text-xs text-muted">people in the room</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:px-8">
        {[
          { label: 'Archived events', value: ARCHIVE_EVENTS.length, detail: 'Signature nights' },
          { label: 'People hosted', value: formatCount(attendance), detail: 'Across the archive' },
          { label: 'Cities', value: cities.size, detail: 'Different rooms' },
        ].map((stat) => (
          <article className="card p-6" key={stat.label}>
            <span className="text-xs font-bold tracking-wide text-muted uppercase">{stat.label}</span>
            <strong className="my-2 block text-4xl font-black tracking-tight text-cream">{stat.value}</strong>
            <small className="text-muted">{stat.detail}</small>
          </article>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8" id="archive">
        <div className="section-heading">
          <div><span className="eyebrow">Look back</span><h2>Archive highlights</h2></div>
          <p>Filter the archive by event type or search for a venue, city, or memory.</p>
        </div>

        <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="field max-w-xl"><label className="label" htmlFor="archive-search">Search the archive</label><input className="input" id="archive-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try a city, venue, or event name…" /></div>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((filter) => <button className={`chip capitalize transition ${category === filter ? 'border-brand/40 bg-brand/15 text-accent' : 'hover:border-brand/30 hover:text-cream'}`} key={filter} type="button" onClick={() => setCategory(filter)}>{filter === 'all' ? 'All moments' : filter}</button>)}
          </div>
        </div>

        {filtered.length === 0 && <div className="empty-state"><div><h3 className="font-black text-cream">No memories match that search</h3><p>Try another category or clear the search.</p><button className="btn btn-secondary mt-4" type="button" onClick={() => { setQuery(''); setCategory('all'); }}>Reset archive</button></div></div>}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((event, index) => (
            <button className="group relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-panel text-left transition duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-[0_35px_90px_-40px_rgba(255,93,58,0.35)]" key={event.id} type="button" onClick={() => setSelected(event)}>
              <div className="relative h-56 overflow-hidden">
                <img className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-110 group-hover:opacity-100" src={event.image} alt={event.alt} loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-black text-accent capitalize backdrop-blur">{event.category}</span>
                <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs font-bold text-cream/75 backdrop-blur">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="p-5">
                <h3 className="text-xl font-black text-cream">{event.name}</h3>
                <p className="mt-1 text-sm text-muted">{event.venue}</p>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-muted">
                  <time dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>
                  <span className="font-bold text-accent">{formatCount(event.attendance)} attended</span>
                </div>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-black text-cream transition group-hover:text-accent">Open memory <span aria-hidden="true">↗</span></span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 bg-white/[0.025] py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div><span className="eyebrow">Make the next memory</span><h2 className="text-3xl font-black text-cream sm:text-4xl">The next full house is waiting.</h2><p className="m-0 max-w-xl text-muted">Browse what is coming up and grab your place in the room.</p></div>
          <Link className="btn btn-primary" to="/">See upcoming events</Link>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="archive-dialog-title" onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <article className="card relative grid w-full max-w-5xl overflow-hidden lg:grid-cols-[1.1fr_0.9fr]">
            <button className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full border border-white/15 bg-black/55 text-xl text-cream backdrop-blur transition hover:bg-white/10" type="button" aria-label="Close archive memory" onClick={() => setSelected(null)}>×</button>
            <img className="h-72 w-full object-cover lg:h-full" src={selected.image} alt={selected.alt} />
            <div className="p-6 sm:p-8">
              <span className="chip mb-4 capitalize">{selected.category}</span>
              <h2 className="text-3xl font-black text-cream sm:text-4xl" id="archive-dialog-title">{selected.name}</h2>
              <p className="mt-2 text-sm font-semibold text-accent">{selected.venue}</p>
              <p className="mt-1 text-sm text-muted">{formatDateTime(selected.dateTime)}</p>
              <p className="mt-6 text-base leading-7 text-cream/75">{selected.highlight}</p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <div className="panel p-4"><span className="text-xs text-muted">In the room</span><strong className="mt-1 block text-2xl font-black text-cream">{formatCount(selected.attendance)}</strong></div>
                <div className="panel p-4"><span className="text-xs text-muted">Status</span><strong className="mt-1 block text-2xl font-black text-cream">Archived</strong></div>
              </div>
              <Link className="btn btn-primary mt-8" to="/" onClick={() => setSelected(null)}>Find the next one</Link>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
