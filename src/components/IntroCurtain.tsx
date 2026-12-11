import { useEffect, useState } from 'react';

interface IntroCurtainProps {
  replayKey: number;
  onComplete: () => void;
}

export function IntroCurtain({ replayKey, onComplete }: IntroCurtainProps) {
  const [phase, setPhase] = useState<'boot' | 'split' | 'done'>('boot');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done');
      onComplete();
      return;
    }

    setPhase('boot');
    const tSplit = window.setTimeout(() => setPhase('split'), 980);
    const tDone = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 1520);

    return () => {
      window.clearTimeout(tSplit);
      window.clearTimeout(tDone);
    };
  }, [replayKey, onComplete]);

  if (phase === 'done') return null;

  const isSplitting = phase === 'split';
  const letters = ['P', 'O', 'L', ' ', 'T', 'G'];

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center overflow-hidden"
      aria-label="Spatial Intro Sequence"
    >
      {/* Top Curtain Blade */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-[#04060d] border-b border-cyan-400/30 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isSplitting ? '-translate-y-full' : 'translate-y-0'
        }`}
      />
      {/* Bottom Curtain Blade */}
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-[#04060d] border-t border-violet-500/30 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isSplitting ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Center Spatial Sequence */}
      <div
        className={`relative z-10 flex flex-col items-center gap-4 px-6 text-center transition-all duration-300 ${
          isSplitting ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
        }`}
      >
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.28em] text-cyan-300/85">
          <span className="inline-block h-2 w-2 rounded-full bg-lime-400 animate-pulse" />
          <span>INITIALIZING SPATIAL ENVIRONMENT // ESTONIA · SEOUL</span>
        </div>

        <div className="perspective-1000 flex items-center gap-1 sm:gap-2 font-display text-5xl sm:text-7xl font-extrabold tracking-tight text-white">
          {letters.map((ch, idx) =>
            ch === ' ' ? (
              <span key={idx} className="w-4 sm:w-6" />
            ) : (
              <span
                key={`${replayKey}-${idx}`}
                style={{ animationDelay: `${idx * 70}ms` }}
                className="animate-letter-3d inline-block bg-gradient-to-b from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(34,211,238,0.45)]"
              >
                {ch}
              </span>
            )
          )}
        </div>

        <div className="relative h-1 w-56 sm:w-72 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full origin-left bg-gradient-to-r from-cyan-400 via-violet-500 to-lime-400 animate-[marqueeScrollRight_0.95s_ease-out_1]" />
        </div>

        <button
          type="button"
          onClick={() => {
            setPhase('done');
            onComplete();
          }}
          className="mt-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-[10px] tracking-[0.22em] text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
        >
          SKIP SEQUENCE [ESC]
        </button>
      </div>
    </div>
  );
}
