import { useEffect, useState } from 'react';

import { GALLERY_IMAGES } from '../visuals';

const SLIDES = GALLERY_IMAGES.slice(0, 4);

export default function HeroStage() {
  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const interval = window.setInterval(() => setActive((current) => (current + 1) % SLIDES.length), 5200);
    return () => window.clearInterval(interval);
  }, []);

  function handlePointerMove(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    setTilt({ x, y });
  }

  const slide = SLIDES[active];

  return (
    <div className="stage-perspective relative mx-auto w-full max-w-[560px]">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25 blur-3xl sm:h-96 sm:w-96" />
      <div className="ring-orbit pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 sm:h-96 sm:w-96" style={{ transform: 'translate(-50%, -50%) rotateX(66deg) rotateZ(-18deg)' }} />

      <div
        className="stage-shell relative h-[480px] select-none sm:h-[560px]"
        style={{ transform: `rotateX(${tilt.y * -7}deg) rotateY(${tilt.x * 9}deg)` }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <div className="stage-card absolute inset-x-4 top-10 bottom-10 rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-panel-2 via-panel to-ink p-2.5 shadow-[0_60px_130px_-50px_rgba(0,0,0,1)] sm:inset-x-8">
          <figure className="relative m-0 h-full overflow-hidden rounded-[2rem]">
            {SLIDES.map((image, index) => (
              <img
                className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${index === active ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`}
                key={image.src}
                src={image.src}
                alt={image.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
              <div className="mb-3 flex items-center gap-2 text-[0.68rem] font-black tracking-[0.2em] text-accent uppercase">
                <span className="size-1.5 rounded-full bg-brand shadow-[0_0_16px_rgba(255,93,58,0.95)]" />
                Live moments
              </div>
              <h2 className="max-w-xs text-3xl font-black text-cream sm:text-4xl">{slide.caption}</h2>
              <p className="mt-2 max-w-sm text-sm text-cream/65">Big rooms, bright stages, and the kind of nights people talk about afterward.</p>
              <div className="mt-5 flex items-center gap-2">
                {SLIDES.map((image, index) => (
                  <button
                    className={`h-1.5 rounded-full transition-all ${index === active ? 'w-8 bg-brand' : 'w-3 bg-white/25 hover:bg-white/50'}`}
                    key={image.src}
                    type="button"
                    aria-label={`Show ${image.caption}`}
                    aria-pressed={index === active}
                    onClick={() => setActive(index)}
                  />
                ))}
              </div>
            </figcaption>
          </figure>
        </div>

        <div className="stage-float float-slow absolute right-0 top-0 w-36 rounded-2xl border border-white/10 bg-panel/90 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl sm:-right-5 sm:w-40">
          <span className="text-[0.62rem] font-black tracking-[0.18em] text-accent uppercase">Tonight</span>
          <strong className="mt-1 block text-2xl font-black text-cream">8 cities</strong>
          <span className="text-xs text-muted">one shared frequency</span>
          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4, 5, 6].map((bar) => <span className="w-1 rounded-full bg-brand/70" key={bar} style={{ height: `${8 + ((bar * 7) % 18)}px` }} />)}
          </div>
        </div>

        <div className="stage-float float-slower absolute -left-2 bottom-0 w-48 rotate-[-4deg] rounded-2xl border border-brand/30 bg-[#1a1010]/95 p-3 shadow-[0_25px_70px_-20px_rgba(255,93,58,0.5)] backdrop-blur-xl sm:-left-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[0.58rem] font-black tracking-[0.18em] text-brand uppercase">Admit one</span>
              <strong className="mt-1 block text-sm font-black text-cream">Front row energy</strong>
            </div>
            <span className="grid size-8 place-items-center rounded-full bg-brand text-xs font-black text-ink">01</span>
          </div>
          <div className="mt-3 flex items-end gap-0.5" aria-hidden="true">
            {[3, 7, 4, 9, 3, 6, 2, 8, 4, 7, 3, 5, 8, 2, 6, 4, 9, 3, 5, 7].map((height, index) => <span className="flex-1 rounded-full bg-cream/55" key={`${height}-${index}`} style={{ height: `${height * 2}px` }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
