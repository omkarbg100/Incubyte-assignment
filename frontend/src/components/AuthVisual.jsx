import { GALLERY_IMAGES } from '../visuals';

export default function AuthVisual({ eyebrow, title, copy }) {
  return (
    <aside className="relative hidden overflow-hidden rounded-[2rem] border border-white/10 bg-panel/80 p-7 shadow-2xl shadow-black/40 lg:block">
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-50" />
      <div className="glow-orb -right-16 -top-16 size-64 bg-brand/25" />
      <div className="relative z-10">
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="max-w-sm text-4xl font-black text-cream">{title}</h2>
        <p className="mt-3 max-w-md text-sm leading-7 text-muted">{copy}</p>
      </div>

      <div className="relative mt-10 h-80">
        <figure className="absolute left-0 top-6 h-56 w-[68%] rotate-[-5deg] overflow-hidden rounded-[1.5rem] border border-white/10 bg-ink shadow-2xl shadow-black/40">
          <img className="h-full w-full object-cover" src={GALLERY_IMAGES[0].src} alt={GALLERY_IMAGES[0].alt} loading="lazy" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
          <figcaption className="absolute bottom-4 left-4 text-xs font-black text-cream">{GALLERY_IMAGES[0].caption}</figcaption>
        </figure>
        <figure className="float-slow absolute bottom-0 right-0 h-48 w-[58%] rotate-[5deg] overflow-hidden rounded-[1.5rem] border border-brand/30 bg-ink shadow-[0_30px_80px_-30px_rgba(255,93,58,0.55)]">
          <img className="h-full w-full object-cover" src={GALLERY_IMAGES[5].src} alt={GALLERY_IMAGES[5].alt} loading="lazy" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
          <figcaption className="absolute bottom-4 left-4 text-xs font-black text-cream">{GALLERY_IMAGES[5].caption}</figcaption>
        </figure>
        <div className="absolute right-4 top-0 rounded-2xl border border-white/10 bg-black/55 px-4 py-3 backdrop-blur-xl">
          <span className="text-[0.6rem] font-black tracking-[0.18em] text-accent uppercase">Access</span>
          <strong className="block text-sm font-black text-cream">Your seat is waiting</strong>
        </div>
      </div>

      <div className="relative z-10 mt-6 flex flex-wrap gap-2 text-xs font-bold text-muted">
        <span className="chip">Live inventory</span>
        <span className="chip">Instant booking</span>
        <span className="chip">Booking history</span>
      </div>
    </aside>
  );
}
