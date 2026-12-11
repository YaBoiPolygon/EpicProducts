import { ArrowUpRight, Box, Compass } from 'lucide-react';
import { CHAPTERS } from '../data/portfolio';

interface ExpeditionHudProps {
  smoothT: number;
  onJumpToT: (targetT: number) => void;
  onOpenCube: () => void;
}

export function ExpeditionHud({ smoothT, onJumpToT, onOpenCube }: ExpeditionHudProps) {
  const isLodge = smoothT >= 0.58 && smoothT < 0.88;
  const isSunset = smoothT >= 0.88;

  // Determine closest active chapter
  let currentChapter = CHAPTERS[0];
  for (const ch of CHAPTERS) {
    if (smoothT >= ch.scrollT - 0.08) currentChapter = ch;
  }

  const barTheme = isLodge
    ? 'border-amber-300/25 bg-[#1c120c]/82 text-amber-50'
    : isSunset
      ? 'border-amber-200/30 bg-[#1a152b]/75 text-white'
      : 'border-white/70 bg-white/70 text-slate-900 shadow-lg';

  return (
    <>
      {/* Top Minimal Floating Drone HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 sm:px-6 pt-3">
        <div
          className={`pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full border px-4 py-2 backdrop-blur-xl transition-colors duration-500 ${barTheme}`}
        >
          {/* Left Identity */}
          <button
            type="button"
            onClick={() => onJumpToT(0)}
            className="flex items-center gap-2 font-display text-sm sm:text-base font-extrabold tracking-tight"
          >
            <span>POL TG</span>
            <span className={isLodge || isSunset ? 'text-amber-300 font-mono text-xs' : 'text-sky-700 font-mono text-xs'}>
              // 3D
            </span>
          </button>

          {/* Center Chapter Flight Jumps */}
          <nav
            aria-label="Flight route chapters"
            className="hidden md:flex items-center gap-1"
          >
            {CHAPTERS.map((ch) => {
              const active = currentChapter.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpToT(ch.scrollT)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] transition ${
                    active
                      ? isLodge || isSunset
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-950 text-white'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {ch.code} {ch.label}
                </button>
              );
            })}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCube}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider transition ${
                isLodge || isSunset
                  ? 'border-amber-300/40 bg-amber-400/15 text-amber-200 hover:bg-amber-400 hover:text-slate-950'
                  : 'border-slate-900/15 bg-white text-slate-900 hover:bg-sky-50'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D CUBE</span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToT(0.96)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider transition ${
                isLodge || isSunset
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-slate-950 text-white hover:bg-sky-700'
              }`}
            >
              <span>CONNECT</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Compact Flight Progress & Chapter Scrub Bar */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 sm:px-8 pb-3">
        <div
          className={`pointer-events-auto mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-full border px-4 py-2 backdrop-blur-xl transition-colors duration-500 ${barTheme}`}
        >
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] shrink-0">
            <Compass className="h-3.5 w-3.5" />
            <span>
              {currentChapter.code} // {currentChapter.label}
            </span>
          </div>

          {/* Clickable Flight Path Scrub Track */}
          <div className="relative h-2 flex-1 rounded-full bg-black/20 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-75 ${
                isLodge
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                  : isSunset
                    ? 'bg-gradient-to-r from-pink-400 to-amber-300'
                    : 'bg-gradient-to-r from-sky-500 to-indigo-600'
              }`}
              style={{ width: `${Math.max(4, smoothT * 100).toFixed(1)}%` }}
            />
          </div>

          <div className="font-mono text-[10px] font-bold tracking-[0.15em] shrink-0">
            ALT {currentChapter.altitude}
          </div>
        </div>
      </footer>
    </>
  );
}
