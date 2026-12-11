import { useState } from 'react';
import { Atom, Code2, Cpu, Dumbbell, Music2, Sparkles } from 'lucide-react';
import { CAPABILITIES } from '../data/portfolio';
import { useRevealInView, useTilt3D } from '../hooks/useTilt3D';
import { CapabilityPillar, ProjectAccent } from '../types';

const ACCENT_CLASSES: Record<
  ProjectAccent,
  { border: string; badge: string; text: string; glow: string }
> = {
  cyan: {
    border: 'border-cyan-400/25 hover:border-cyan-400/60',
    badge: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300',
    text: 'text-cyan-300',
    glow: 'from-cyan-400/20 to-transparent',
  },
  violet: {
    border: 'border-violet-400/25 hover:border-violet-400/60',
    badge: 'border-violet-400/35 bg-violet-500/10 text-violet-300',
    text: 'text-violet-300',
    glow: 'from-violet-400/20 to-transparent',
  },
  lime: {
    border: 'border-lime-400/25 hover:border-lime-400/60',
    badge: 'border-lime-400/35 bg-lime-500/10 text-lime-300',
    text: 'text-lime-300',
    glow: 'from-lime-400/20 to-transparent',
  },
  amber: {
    border: 'border-amber-400/25 hover:border-amber-400/60',
    badge: 'border-amber-400/35 bg-amber-500/10 text-amber-300',
    text: 'text-amber-300',
    glow: 'from-amber-400/20 to-transparent',
  },
  rose: {
    border: 'border-rose-400/25 hover:border-rose-400/60',
    badge: 'border-rose-400/35 bg-rose-500/10 text-rose-300',
    text: 'text-rose-300',
    glow: 'from-rose-400/20 to-transparent',
  },
};

const DOMAIN_ICON: Record<CapabilityPillar['domain'], typeof Code2> = {
  ENGINEERING: Code2,
  ACADEMICS: Atom,
  ATHLETICS: Dumbbell,
  CREATIVE: Music2,
};

interface DualCoreSectionProps {
  onAudioPing?: () => void;
}

export function DualCoreSection({ onAudioPing }: DualCoreSectionProps) {
  const [focusMode, setFocusMode] = useState<'ALL' | 'MIND' | 'BODY'>('ALL');
  const { ref: sectionRef, visible } = useRevealInView<HTMLElement>(0.1);
  const { ref: visualRef, onPointerMove, onPointerLeave } = useTilt3D<HTMLDivElement>(9);

  const visiblePillars = CAPABILITIES.filter((cap) => {
    if (focusMode === 'ALL') return true;
    if (focusMode === 'MIND') return cap.domain === 'ENGINEERING' || cap.domain === 'ACADEMICS';
    return cap.domain === 'ATHLETICS' || cap.domain === 'CREATIVE';
  });

  return (
    <section
      id="identity"
      ref={sectionRef}
      className={`reveal-stage relative z-10 py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Section Header + Mode Filter */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
              <Cpu className="h-3.5 w-3.5" />
              <span>01 // DUAL-CORE OPERATING SYSTEM</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              MIND IN THE <span className="text-stroke-cyan">CLOUD.</span>{' '}
              <span className="block sm:inline">BODY ON THE BAR.</span>
            </h2>
          </div>

          <div
            className="inline-flex self-start sm:self-auto rounded-xl border border-white/15 bg-[#090f20]/80 p-1 backdrop-blur-md"
            role="group"
            aria-label="Filter capability domain"
          >
            {(['ALL', 'MIND', 'BODY'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  onAudioPing?.();
                  setFocusMode(mode);
                }}
                className={`rounded-lg px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.16em] transition ${
                  focusMode === mode
                    ? 'bg-cyan-400 text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {mode === 'ALL' ? 'DUAL SYNC' : mode === 'MIND' ? 'STEM + CODE' : 'KINETICS + ART'}
              </button>
            ))}
          </div>
        </div>

        {/* Split Cyber-Athlete Showcase + Capability Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left: Holographic Athlete Scanner Frame (5 cols) */}
          <div className="lg:col-span-5 perspective-1400 flex">
            <div
              ref={visualRef}
              onPointerMove={onPointerMove}
              onPointerLeave={onPointerLeave}
              className="holo-card preserve-3d relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-violet-400/30 bg-[#080d1b]/85 p-3 shadow-2xl backdrop-blur-xl"
            >
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#050811]">
                <img
                  src="./assets/cyber-athlete.jpg"
                  alt="Wireframe cyber calisthenics and breakdance invert freeze kinematics"
                  className="h-72 sm:h-80 w-full object-cover object-center"
                />
                {/* Moving Holographic Scan Beam */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent animate-scan-sweep" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050811] via-transparent to-transparent" />

                <div
                  style={{ transform: 'translateZ(32px)' }}
                  className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-[#060b16]/85 px-3 py-2 backdrop-blur-md"
                >
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">
                      KINETIC TELEMETRY // @POLXGONE
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-white">
                      Inverted Straddle · Static Control · Windmill Torque
                    </div>
                  </div>
                  <Sparkles className="h-4 w-4 shrink-0 text-violet-300" />
                </div>
              </div>

              {/* Bio Readout Box */}
              <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>ROADMAP VECTOR</span>
                  <span className="text-lime-300">TALLINN ➔ SEOUL</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Treating athletics and software engineering with the exact same feedback loop:
                  decompose complex mechanics into micro-progressions, track every set and commit,
                  and never plateau.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-[10px] text-cyan-200">
                    IB DIPLOMA · MAY 2027
                  </span>
                  <span className="rounded-md border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 font-mono text-[10px] text-violet-200">
                    TOPIK II KOREAN
                  </span>
                  <span className="rounded-md border border-lime-400/30 bg-lime-500/10 px-2.5 py-1 font-mono text-[10px] text-lime-200">
                    CALISTHENICS + BREAKING
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: 4 Capability Pillar Monoliths (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visiblePillars.map((cap) => {
              const Icon = DOMAIN_ICON[cap.domain];
              const style = ACCENT_CLASSES[cap.accent];
              return (
                <div
                  key={cap.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border ${style.border} bg-[#080e1d]/80 p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(0,0,0,0.5)]`}
                >
                  <div
                    className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${style.glow} blur-2xl opacity-60 group-hover:opacity-100 transition-opacity`}
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tracking-[0.2em] text-slate-400">
                        {cap.code}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] ${style.badge}`}
                      >
                        {cap.metric}
                      </span>
                    </div>

                    <div className="mt-4 flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] ${style.text}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-display text-lg font-bold leading-snug text-white">
                        {cap.title}
                      </h3>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300/90">
                      {cap.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {cap.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
