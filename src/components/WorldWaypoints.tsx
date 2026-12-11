import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  Flame,
  Github,
  Layers,
  Mountain,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { PROFILE, PROJECTS, SOCIALS, VENTURES } from '../data/portfolio';
import { clamp, smoothstep } from '../engine/projection';
import { ProjectCategory, ProjectItem } from '../types';
import { InfoCube3D } from './InfoCube3D';

interface WorldWaypointsProps {
  smoothT: number;
  orbitX: number;
  orbitY: number;
  onJumpToT: (targetT: number) => void;
  onOpenCubeModal: () => void;
}

const CATEGORIES: ProjectCategory[] = ['ALL', 'AI & VISION', 'SOFTWARE', 'EDUCATION', 'CREATIVE'];

/**
 * Returns 0..1 visibility intensity with smooth ramp-in and ramp-out around a waypoint interval.
 */
function actEnvelope(t: number, start: number, peakStart: number, peakEnd: number, end: number): number {
  const fadeIn = smoothstep(start, peakStart, t);
  const fadeOut = 1 - smoothstep(peakEnd, end, t);
  return clamp(fadeIn * fadeOut, 0, 1);
}

export function WorldWaypoints({
  smoothT,
  orbitX,
  orbitY,
  onJumpToT,
  onOpenCubeModal,
}: WorldWaypointsProps) {
  const [category, setCategory] = useState<ProjectCategory>('ALL');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProject]);

  // Envelope curves for the 5 flying chapters along scroll progress `smoothT`
  const heroAlpha = clamp(1 - smoothstep(0.05, 0.16, smoothT), 0, 1);
  const slopeAlpha = actEnvelope(smoothT, 0.14, 0.21, 0.36, 0.43);
  const roofAlpha = actEnvelope(smoothT, 0.42, 0.47, 0.56, 0.61);
  const lodgeProjectsAlpha = actEnvelope(smoothT, 0.59, 0.64, 0.72, 0.76);
  const lodgeCocoaAlpha = actEnvelope(smoothT, 0.74, 0.78, 0.84, 0.89);
  const sunsetAlpha = clamp(smoothstep(0.87, 0.93, smoothT), 0, 1);

  const filteredProjects =
    category === 'ALL' ? PROJECTS : PROJECTS.filter((p) => p.category === category);

  const handleCopyGithub = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PROFILE.githubUrl).catch(() => {});
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* ACT 1: FROZEN MID-AIR SNAPSHOT ("POL TG" Floating in Alpine Sky beside Rider) */}
      {heroAlpha > 0.02 && (
        <section
          aria-label="Hero frozen mid-air snowboard snapshot"
          style={{
            opacity: heroAlpha,
            transform: `perspective(1100px) translate3d(${-orbitX * 28}px, ${-orbitY * 18 - smoothT * 260}px, ${-smoothT * 320}px) rotateY(${orbitX * 11}deg) rotateX(${-orbitY * 8}deg)`,
          }}
          className="absolute inset-0 flex flex-col justify-between pt-20 pb-20 px-4 sm:px-10 transition-opacity duration-150"
        >
          {/* Floating Giant 3D Glass Chrome Typography Left-of-Rider */}
          <div className="mx-auto w-full max-w-7xl my-auto">
            <div className="max-w-xl sm:max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/55 px-3.5 py-1 text-xs font-semibold text-slate-900 backdrop-blur-md shadow-sm">
                <Mountain className="h-3.5 w-3.5 text-sky-700" />
                <span>FROZEN FRAME // ESTONIA ➔ SEOUL EXPEDITION</span>
              </div>

              <h1 className="alpine-chrome-title mt-3 font-display text-[clamp(3.8rem,12vw,7.6rem)] font-extrabold leading-[0.86] tracking-tight select-none">
                POL TG
              </h1>

              <p className="mt-3 inline-block rounded-xl border border-white/65 bg-white/65 px-4 py-2 text-sm sm:text-base font-semibold text-slate-900 backdrop-blur-md shadow-md">
                Software Builder · Calisthenics &amp; Breaking · IB STEM 2027
              </p>

              <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onJumpToT(0.28)}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs sm:text-sm font-bold tracking-wide text-white shadow-xl transition hover:scale-105 hover:bg-sky-700"
                >
                  <span>DROP INTO RUN</span>
                  <ArrowDown className="h-4 w-4 animate-bounce" />
                </button>

                <button
                  type="button"
                  onClick={onOpenCubeModal}
                  className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/80 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-900 shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-white"
                >
                  <Box className="h-4 w-4 text-sky-700" />
                  <span>FLIP 3D INFO CUBE</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mx-auto text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white/65 px-4 py-1 font-mono text-[10px] sm:text-xs font-bold tracking-[0.2em] text-slate-900 backdrop-blur-md">
              DRAG ANYWHERE TO ORBIT CAMERA · SCROLL TO UNFREEZE &amp; RIDE ↓
            </span>
          </div>
        </section>
      )}

      {/* ACT 2: CARVING SLOPE — INTERACTIVE 3D INFO CUBE + IDENTITY TRAIL SIGN */}
      {slopeAlpha > 0.02 && (
        <section
          aria-label="Alpine slope carve identity and 3D cube"
          style={{
            opacity: slopeAlpha,
            transform: `perspective(1100px) translate3d(${-orbitX * 20}px, ${(1 - slopeAlpha) * 28}px, 0px)`,
          }}
          className="absolute inset-0 flex items-center pt-16 pb-20 px-4 sm:px-8"
        >
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Trail Signpost Plaque on Left */}
            <div className="pointer-events-auto lg:col-span-6 alpine-glass rounded-3xl p-5 sm:p-7 text-slate-900">
              <div className="flex items-center justify-between font-mono text-[11px] font-bold tracking-[0.18em] text-sky-800">
                <span>02 // CARVING TRAIL · POL TG</span>
                <span>ALT 2,120M</span>
              </div>
              <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold leading-tight text-slate-950">
                Code Like an Engineer. Move Like an Athlete.
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-800">
                I build responsive tools, automation pipelines, and sports/study web apps from
                Estonia while pushing calisthenics strength, breakdance windmills, and Korean
                (TOPIK II) toward <strong>Korea University (고려대학교)</strong>.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/80 p-3 border border-white">
                  <div className="font-mono text-[10px] font-bold text-sky-700">IB HL TRIAD</div>
                  <div className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900">
                    Math AA · Physics · Chem
                  </div>
                </div>
                <div className="rounded-xl bg-white/80 p-3 border border-white">
                  <div className="font-mono text-[10px] font-bold text-violet-700">ATHLETICS</div>
                  <div className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900">
                    @polxgone · Windmills
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToT(0.51)}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-sky-700"
                >
                  Approach Chalet Jump ➔
                </button>
              </div>
            </div>

            {/* Interactive 3D Flippable Info Cube Hovering Over Slope */}
            <div className="pointer-events-auto lg:col-span-6 flex justify-center">
              <div className="alpine-glass rounded-3xl p-4 sm:p-5">
                <div className="mb-1 text-center font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-700">
                  DRAG OR CLICK FACES TO FLIP 3D CUBE
                </div>
                <InfoCube3D compact />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ACT 3: FLYING OVER THE LODGE ROOF & BREACHING THE WINDOW */}
      {roofAlpha > 0.02 && (
        <section
          aria-label="Snowboarder jumping over lodge roof as drone enters window"
          style={{
            opacity: roofAlpha,
            transform: `translate3d(0, ${(1 - roofAlpha) * -18}px, 0)`,
          }}
          className="pointer-events-none absolute inset-x-0 top-20 flex flex-col items-center px-4 text-center"
        >
          <div className="alpine-glass rounded-2xl px-5 py-3 text-slate-900 max-w-xl">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-800">
              03 // THE WORKSHOP APPROACH · ROOF GAP
            </div>
            <h2 className="mt-1 font-display text-lg sm:text-2xl font-extrabold text-slate-950">
              Clearing the Snow Roof — Drone Entering Cabin Window ➔
            </h2>
          </div>
        </section>
      )}

      {/* ACT 4A: INSIDE THE COZY SKI LODGE — PROJECT WALL BOARDS & BLUEPRINTS */}
      {lodgeProjectsAlpha > 0.02 && (
        <section
          aria-label="Inside ski lodge interactive project blueprint wall"
          style={{
            opacity: lodgeProjectsAlpha,
            transform: `perspective(1200px) translate3d(${-orbitX * 16}px, ${(1 - lodgeProjectsAlpha) * 26}px, 0px)`,
          }}
          className="absolute inset-0 flex items-center pt-16 pb-20 px-4 sm:px-8"
        >
          <div className="pointer-events-auto lodge-timber-glass mx-auto flex max-h-[78vh] w-full max-w-6xl flex-col rounded-3xl p-4 sm:p-6 text-amber-50">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-300/20 pb-3.5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">
                  <Layers className="h-3.5 w-3.5" />
                  <span>04A // INSIDE THE LODGE · WORKSHOP DRAFTING BOARDS</span>
                </div>
                <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-white">
                  12 Built Websites, AI Tools &amp; Study Systems
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider transition ${
                      category === cat
                        ? 'bg-amber-400 text-slate-950'
                        : 'border border-amber-200/25 bg-black/30 text-amber-100 hover:bg-amber-400/20'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onJumpToT(0.79)}
                  className="ml-1 rounded-lg bg-white px-3 py-1 font-mono text-[10px] font-bold text-slate-950 hover:bg-amber-200 transition"
                >
                  Next Table ➔
                </button>
              </div>
            </div>

            {/* Scrollable Interior Wall Grid */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto pr-1">
              {filteredProjects.map((prj) => (
                <div
                  key={prj.id}
                  onClick={() => setSelectedProject(prj)}
                  className="group cursor-pointer rounded-2xl border border-amber-200/20 bg-black/35 p-3.5 transition hover:border-amber-300/70 hover:bg-black/55 hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-amber-300/90">
                    <span>BOARD #{prj.code}</span>
                    <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[9px] text-amber-200">
                      {prj.category}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold text-white group-hover:text-amber-300 transition-colors">
                    {prj.title}
                  </h3>
                  <p className="mt-1 text-xs text-amber-100/80 line-clamp-2">{prj.tagline}</p>
                  <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="font-mono text-[10px] text-amber-200 underline decoration-amber-400/50">
                      Open Blueprint
                    </span>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={prj.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${prj.title} GitHub`}
                        className="rounded-md border border-white/15 p-1 text-amber-100 hover:bg-white/15"
                      >
                        <Github className="h-3.5 w-3.5" />
                      </a>
                      {prj.liveUrl && (
                        <a
                          href={prj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 rounded-md bg-amber-400/20 px-2 py-1 font-mono text-[10px] font-bold text-amber-200 hover:bg-amber-400 hover:text-slate-950"
                        >
                          LIVE <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ACT 4B: GLIDING THROUGH THE COCOA & VENTURES RESTAURANT TABLES */}
      {lodgeCocoaAlpha > 0.02 && (
        <section
          aria-label="Cozy lodge hot chocolate tables and active ventures"
          style={{
            opacity: lodgeCocoaAlpha,
            transform: `perspective(1200px) translate3d(${-orbitX * 16}px, ${(1 - lodgeCocoaAlpha) * 24}px, 0px)`,
          }}
          className="absolute inset-0 flex items-center pt-16 pb-20 px-4 sm:px-8"
        >
          <div className="pointer-events-auto lodge-timber-glass mx-auto w-full max-w-6xl rounded-3xl p-4 sm:p-6 text-amber-50 max-h-[78vh] overflow-y-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-300/20 pb-3.5">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">
                  <Coffee className="h-3.5 w-3.5" />
                  <span>04B // LODGE TABLES · HOT COCOA &amp; ACTIVE VENTURES</span>
                </div>
                <h2 className="mt-1 font-display text-xl sm:text-3xl font-extrabold text-white">
                  Brewing COR Cocoa, Outreach &amp; AI Projects
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenCubeModal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/15 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-200 hover:bg-amber-400 hover:text-slate-950 transition"
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>Inspect 3D Cube</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToT(0.96)}
                  className="rounded-xl bg-amber-400 px-3 py-1.5 font-mono text-[11px] font-bold text-slate-950 hover:bg-amber-300 transition"
                >
                  Head to Sunset Deck ➔
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {VENTURES.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-amber-200/20 bg-black/35 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.18em] text-amber-300">
                        {v.code}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        <Flame className="h-2.5 w-2.5" />
                        {v.status}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white">{v.title}</h3>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-amber-100/85">
                      {v.summary}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                    <span className="font-mono text-[11px] font-semibold text-amber-300">
                      {v.kpi}
                    </span>
                    {v.href && (
                      <a
                        href={v.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-white hover:text-amber-300"
                      >
                        {v.hrefLabel} <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ACT 5: GOLDEN SUNSET CHAIRLIFT DECK ("LET'S RIDE" & CONNECT) */}
      {sunsetAlpha > 0.02 && (
        <section
          aria-label="Sunset terrace connect and social links"
          style={{
            opacity: sunsetAlpha,
            transform: `translate3d(${-orbitX * 14}px, ${(1 - sunsetAlpha) * 20}px, 0px)`,
          }}
          className="absolute inset-0 flex items-center pt-16 pb-20 px-4 sm:px-8"
        >
          <div className="pointer-events-auto sunset-glass mx-auto w-full max-w-4xl rounded-3xl p-5 sm:p-8 text-white max-h-[80vh] overflow-y-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-300">
                  05 // SUNSET CHAIRLIFT DECK · CONNECT
                </div>
                <h2 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold">
                  End of Run — Let&apos;s Build Something Wild
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyGithub}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/15 px-3.5 py-2 font-mono text-xs font-bold text-amber-200 hover:bg-amber-400 hover:text-slate-950 transition"
                >
                  {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedUrl ? 'COPIED URL' : 'COPY GITHUB'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToT(0)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 font-mono text-xs font-bold text-slate-950 hover:bg-amber-200 transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>REPLAY DROP</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SOCIALS.map((node) => (
                <a
                  key={node.id}
                  href={node.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/35 p-3.5 transition hover:border-amber-300/70 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-amber-200/75">
                      {node.label}
                    </div>
                    <div className="mt-0.5 font-display text-base font-bold text-white group-hover:text-amber-300">
                      {node.handle}
                    </div>
                    <div className="text-xs text-slate-300">{node.channel}</div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 pt-3 border-t border-white/10 font-mono">
              <span>{PROFILE.ibTarget}</span>
              <span className="text-amber-200">{PROFILE.uniTarget}</span>
            </div>
          </div>
        </section>
      )}

      {/* PROJECT BLUEPRINT INSPECTOR MODAL */}
      {selectedProject && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="lodge-timber-glass relative w-full max-w-xl rounded-3xl p-5 sm:p-7 text-amber-50 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    BOARD #{selectedProject.code} // {selectedProject.category}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {selectedProject.title}
                </h3>
                <p className="mt-1 text-sm text-amber-100/85">{selectedProject.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project blueprint"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-200/30 bg-black/40 text-amber-100 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-amber-50/95">
              {selectedProject.description}
            </p>

            <ul className="mt-4 space-y-2 rounded-2xl border border-amber-200/20 bg-black/35 p-4">
              {selectedProject.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-xs sm:text-sm text-amber-100">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedProject.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-amber-200/25 bg-black/40 px-2.5 py-1 font-mono text-[11px] text-amber-200"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3 pt-4 border-t border-white/15">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition"
                >
                  Launch Live App <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                <Github className="h-4 w-4" /> GitHub Repo
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
