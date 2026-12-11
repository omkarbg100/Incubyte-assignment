import { Link } from 'react-router-dom';

import { GALLERY_IMAGES } from '../visuals';

export default function NotFound() {
  return (
    <main className="page">
      <section className="relative grid min-h-[60vh] overflow-hidden rounded-[2rem] border border-white/10 bg-panel/70 lg:grid-cols-[1fr_0.9fr]">
        <div className="relative z-10 flex flex-col justify-center p-8 sm:p-12">
          <span className="eyebrow">404 · Off stage</span>
          <h1 className="text-4xl font-black text-cream sm:text-6xl">That page isn’t here.</h1>
          <p className="max-w-md text-muted">The event or page you are looking for may have moved, ended, or taken a different route.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link className="btn btn-primary" to="/">Back to events</Link><Link className="btn btn-secondary" to="/past-events">Visit the archive</Link></div>
        </div>
        <div className="relative min-h-64 overflow-hidden">
          <img className="h-full w-full object-cover opacity-60" src={GALLERY_IMAGES[2].src} alt={GALLERY_IMAGES[2].alt} loading="lazy" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-r from-panel via-panel/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
        </div>
      </section>
    </main>
  );
}
