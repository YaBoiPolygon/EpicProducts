import { ArrowUpRight } from 'lucide-react';
import { CHAPTERS } from '../data/portfolio';

interface CinemaHudProps {
  smoothT: number;
  onJumpToT: (t: number) => void;
}

export function CinemaHud({ smoothT, onJumpToT }: CinemaHudProps) {
  let active = CHAPTERS[0];
  for (const ch of CHAPTERS) {
    if (smoothT >= ch.scrollT - 0.08) active = ch;
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 sm:px-8 pt-3.5">
      <div className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full border border-white/25 bg-slate-950/55 px-4 sm:px-5 py-2 backdrop-blur-xl text-white shadow-[0_12px_36px_rgba(0,0,0,0.3)]">
        {/* Left Identity */}
        <button
          type="button"
          onClick={() => onJumpToT(0)}
          className="font-display text-sm sm:text-base font-extrabold tracking-wide text-white"
        >
          POL TG <span className="text-sky-300 font-mono text-xs">// 3D</span>
        </button>

        {/* Center Minimal Chapter Tabs mirroring reference header */}
        <nav aria-label="Expedition scenes" className="hidden md:flex items-center gap-1">
          {CHAPTERS.map((ch) => {
            const isCurr = ch.id === active.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJumpToT(ch.scrollT)}
                className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] transition ${
                  isCurr
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {ch.shortNav}
              </button>
            );
          })}
        </nav>

        {/* Right Warm Peach-Glow CTA mirroring reference HIRE ME / GET IN TOUCH */}
        <div className="flex items-center gap-2">
          <a
            href="https://yaboipolygon.github.io/Portal/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-1 font-mono text-[10px] font-bold text-white/90 hover:bg-white/15 transition"
          >
            <span>PORTAL</span>
          </a>

          <button
            type="button"
            onClick={() => onJumpToT(0.96)}
            className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-200 via-orange-200 to-sky-200 px-3.5 py-1.5 font-mono text-[10px] font-extrabold tracking-wider text-slate-950 shadow-[0_0_20px_rgba(253,186,116,0.45)] transition hover:scale-105"
          >
            <span>CONNECT</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
