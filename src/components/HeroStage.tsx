import { ArrowDownRight, ExternalLink, Github, Play, Sparkles, Terminal } from 'lucide-react';
import { MARQUEE_BOTTOM, MARQUEE_TOP, PROFILE } from '../data/portfolio';
import { useTilt3D } from '../hooks/useTilt3D';
import { KineticText } from './KineticText';

interface HeroStageProps {
  onReplayIntro: () => void;
  onAudioPing?: () => void;
}

export function HeroStage({ onReplayIntro, onAudioPing }: HeroStageProps) {
  const { ref, onPointerMove, onPointerLeave } = useTilt3D<HTMLDivElement>(8);

  return (
    <section
      id="hero"
      className="relative z-10 pt-24 sm:pt-28 pb-10 sm:pb-16 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Top Status Line */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/25 bg-cyan-950/30 px-3.5 py-1.5 backdrop-blur-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-lime-400" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime-400" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-200">
              SPATIAL PORTFOLIO v2.0 // {PROFILE.handle}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onAudioPing?.();
              onReplayIntro();
            }}
            className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300 transition hover:border-violet-400/50 hover:bg-violet-500/10 hover:text-white"
          >
            <Play className="h-3 w-3 text-cyan-300 transition-transform group-hover:scale-110" />
            <span>Replay 3D Intro</span>
          </button>
        </div>

        {/* Main Asymmetric 3D Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Typography + Actions (7 cols) */}
          <div className="lg:col-span-7 perspective-1400">
            <p className="mb-3 font-mono text-xs sm:text-sm uppercase tracking-[0.28em] text-cyan-300/90">
              ESTONIA <span className="text-slate-500">//</span> IB STEM · CALISTHENICS · SEOUL 2027
            </p>

            <h1 className="font-display font-extrabold tracking-tight leading-[0.88] select-none">
              <span className="block text-[clamp(3.3rem,10vw,6.8rem)] text-white drop-shadow-[0_12px_36px_rgba(34,211,238,0.18)]">
                <KineticText text="POL" as="span" staggerMs={55} baseDelayMs={60} />
                <span className="inline-block w-3 sm:w-5" />
                <KineticText
                  text="TG"
                  as="span"
                  staggerMs={65}
                  baseDelayMs={230}
                  charClassName="bg-gradient-to-br from-cyan-300 via-white to-violet-400 bg-clip-text text-transparent"
                />
              </span>
              <span className="mt-2 block text-[clamp(1.6rem,4.4vw,3.15rem)] tracking-[-0.02em] text-stroke-cyan">
                <KineticText
                  text="CODE × KINETICS"
                  as="span"
                  staggerMs={26}
                  baseDelayMs={340}
                  charClassName="hover:text-cyan-300"
                />
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300/95">
              {PROFILE.bio}
            </p>

            {/* Primary Call-To-Action Row */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#projects"
                onClick={onAudioPing}
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 px-5 py-3 text-sm font-bold tracking-wide text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.35)] transition hover:scale-[1.02] hover:shadow-[0_0_38px_rgba(34,211,238,0.55)]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Explore 12+ Builds</span>
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onAudioPing}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4.5 py-3 text-sm font-medium text-slate-100 backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-white px-4"
              >
                <Github className="h-4 w-4 text-cyan-300" />
                <span>GitHub</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-60" />
              </a>

              <a
                href={PROFILE.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onAudioPing}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-medium text-slate-100 backdrop-blur-md transition hover:border-violet-400/50 hover:bg-violet-500/10 hover:text-white"
              >
                <Terminal className="h-4 w-4 text-violet-300" />
                <span>Live Portal</span>
              </a>
            </div>

            {/* Compact Telemetry Strip */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'ORIGIN', value: 'Estonia' },
                { label: 'TARGET', value: 'Korea Univ.' },
                { label: 'SYSTEMS', value: '12+ Live Apps' },
                { label: 'OUTREACH', value: '30/day Auto' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/10 bg-[#090f1f]/75 px-3.5 py-2.5 backdrop-blur-md"
                >
                  <div className="font-mono text-[10px] tracking-[0.2em] text-slate-400">
                    {stat.label}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-white">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Multi-Depth 3D Floating Spatial Arena Card (5 cols) */}
          <div className="lg:col-span-5 perspective-1400">
            <div
              ref={ref}
              onPointerMove={onPointerMove}
              onPointerLeave={onPointerLeave}
              className="holo-card preserve-3d relative rounded-2xl border border-cyan-400/25 bg-[#090f1f]/80 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl"
            >
              {/* Inner Artwork Frame */}
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#050811]">
                <img
                  src="./assets/hero-arena.jpg"
                  alt="Cyberpunk calisthenics monolith overlooking futuristic neon city skyline"
                  className="h-64 sm:h-80 w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050811] via-[#050811]/25 to-transparent" />

                {/* Floating 3D Layer Badges */}
                <div
                  style={{ transform: 'translateZ(34px)' }}
                  className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2"
                >
                  <span className="rounded-md border border-cyan-400/40 bg-[#050811]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-cyan-300 backdrop-blur-md">
                    ENV // ROOFTOP ARENA
                  </span>
                  <span className="rounded-md border border-lime-400/35 bg-[#050811]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-lime-300 backdrop-blur-md">
                    60 FPS 2D/3D
                  </span>
                </div>

                {/* Bottom Floating Caption Layer */}
                <div
                  style={{ transform: 'translateZ(48px)' }}
                  className="relative -mt-16 mx-3 mb-3 rounded-xl border border-white/15 bg-[#070c1a]/88 p-3.5 backdrop-blur-xl shadow-xl"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet-300">
                        ACTIVE MISSION VECTOR
                      </div>
                      <div className="mt-0.5 font-display text-base sm:text-lg font-bold text-white">
                        Engineering × Calisthenics × AI
                      </div>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/10 font-mono text-xs font-bold text-cyan-300">
                      PTG
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tilted Dual-Track Kinetic Marquee Ribbon */}
      <div className="marquee-wrapper relative mt-12 sm:mt-16 -mx-4 overflow-hidden py-3 border-y border-white/10 bg-[#070c19]/80 backdrop-blur-md -rotate-[1.1deg]">
        <div className="flex w-max animate-marquee-left items-center gap-6 whitespace-nowrap font-display text-xs sm:text-sm font-bold tracking-[0.25em] text-cyan-200/85">
          {[...MARQUEE_TOP, ...MARQUEE_TOP].map((item, idx) => (
            <span key={`top-${idx}`} className="inline-flex items-center gap-6">
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-violet-400" />
            </span>
          ))}
        </div>
        <div className="mt-2 flex w-max animate-marquee-right items-center gap-6 whitespace-nowrap font-mono text-[11px] sm:text-xs font-medium tracking-[0.24em] text-slate-400">
          {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map((item, idx) => (
            <span key={`bot-${idx}`} className="inline-flex items-center gap-6">
              <span>{item}</span>
              <span className="text-lime-400">//</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
