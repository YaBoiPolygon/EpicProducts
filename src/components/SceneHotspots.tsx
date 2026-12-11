import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  Flame,
  Gauge,
  Github,
  Layers,
  MapPin,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PROFILE,
  PROJECTS,
  SOCIALS,
  TRAIL_MILESTONES,
  VENTURES,
} from '../data/portfolio';
import { ProjectCategory, ProjectItem, TrailMilestone, VentureMission } from '../types';

interface SceneHotspotsProps {
  smoothT: number;
  orbitX: number;
  orbitY: number;
  speedBoost: number;
  onChangeSpeedBoost: (v: number) => void;
  onJumpToT: (t: number) => void;
}

const CATEGORIES: ProjectCategory[] = ['ALL', 'AI & VISION', 'SOFTWARE', 'EDUCATION', 'CREATIVE'];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function envelope(t: number, a: number, b: number, c: number, d: number): number {
  return clamp(smoothstep(a, b, t) * (1 - smoothstep(c, d, t)), 0, 1);
}

export function SceneHotspots({
  smoothT,
  orbitX,
  orbitY,
  speedBoost,
  onChangeSpeedBoost,
  onJumpToT,
}: SceneHotspotsProps) {
  const [activePin, setActivePin] = useState<TrailMilestone | null>(TRAIL_MILESTONES[0]);
  const [category, setCategory] = useState<ProjectCategory>('ALL');
  const [workshopExpanded, setWorkshopExpanded] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeVenture, setActiveVenture] = useState<VentureMission>(VENTURES[0]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setWorkshopExpanded(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const act1 = clamp(1 - smoothstep(0.08, 0.17, smoothT), 0, 1);
  const act2 = envelope(smoothT, 0.13, 0.20, 0.31, 0.37);
  const act3 = envelope(smoothT, 0.35, 0.40, 0.51, 0.56);
  const act4 = envelope(smoothT, 0.55, 0.60, 0.71, 0.76);
  const act5 = envelope(smoothT, 0.73, 0.78, 0.87, 0.91);
  const act6 = smoothstep(0.89, 0.95, smoothT);

  const filteredProjects =
    category === 'ALL' ? PROJECTS : PROJECTS.filter((p) => p.category === category);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PROFILE.githubUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* ACT 1: PEAK DROP — 3D FROSTED CHROME "POL TG" BESIDE JUMPING STICKMAN */}
      {act1 > 0.02 && (
        <section
          aria-label="Hero mid-air snapshot"
          style={{
            opacity: act1,
            transform: `perspective(1200px) translate3d(${-orbitX * 26}px, ${-orbitY * 14 - smoothT * 180}px, 0px) rotateY(${orbitX * 8}deg) rotateX(${-orbitY * 5}deg)`,
          }}
          className="absolute inset-0 flex flex-col justify-between pt-20 pb-8 px-4 sm:px-10"
        >
          <div className="my-auto max-w-xl sm:max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/35 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-white backdrop-blur-md border border-white/30">
              <span>{PROFILE.tagline}</span>
            </div>

            <h1 className="ice-chrome-3d mt-2 font-display text-[clamp(4.4rem,13vw,8.6rem)] font-extrabold leading-[0.86] tracking-tight select-none">
              POL TG
            </h1>

            <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onJumpToT(0.21)}
                className="cinema-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-white transition hover:scale-105 hover:border-amber-200/70"
              >
                <span>DROP INTO SLOPE</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              </button>

              <button
                type="button"
                onClick={() => onJumpToT(0.63)}
                className="rounded-full bg-amber-300/90 px-4 py-2.5 text-xs font-bold tracking-[0.12em] text-slate-950 shadow-lg transition hover:scale-105 hover:bg-amber-200"
              >
                SKIP TO WORKSHOP ➔
              </button>
            </div>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.2em] text-slate-900 bg-white/65 backdrop-blur-md rounded-full px-3.5 py-1 border border-white/75">
              <span>@YABOIPOLYGON</span>
              <span>·</span>
              <span>@POLXGONE</span>
              <span>·</span>
              <span>@STUDXGONE</span>
            </div>

            <div className="mx-auto sm:mx-0 cinema-pill rounded-full px-4 py-1.5 font-mono text-[10px] tracking-[0.18em] text-white">
              INTERACTIVE 3D DRONE · DRAG TO LOOK · SCROLL TO RIDE
            </div>
          </div>
        </section>
      )}

      {/* ACT 2: INTERACTIVE SLOPE PLAYGROUND + ANCHORED TRAIL HOTSPOTS */}
      {act2 > 0.02 && (
        <section
          aria-label="Slope interactive playground"
          style={{ opacity: act2 }}
          className="absolute inset-0 flex flex-col justify-between pt-20 pb-8 px-4 sm:px-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="cinema-pill rounded-full px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.18em] text-white">
              02 // INTERACTIVE PLAYGROUND
            </div>

            <div className="cinema-pill hidden sm:flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[10px] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>TAP TRAIL PINS TO INSPECT PROFILE</span>
            </div>
          </div>

          {/* 3 Floating Pins Anchored Over the Snow Slope */}
          <div className="relative flex-1 my-2">
            {TRAIL_MILESTONES.map((pin) => {
              const selected = activePin?.id === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePin(pin)}
                  style={{ left: pin.pinX, top: pin.pinY }}
                  className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider transition ${
                    selected
                      ? 'border-amber-200 bg-slate-950/90 text-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)] scale-105'
                      : 'border-white/75 bg-white/80 text-slate-900 hover:bg-white hover:scale-105 shadow-md'
                  }`}
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="hotspot-ring absolute inline-flex h-full w-full rounded-full bg-amber-400" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
                  </span>
                  <span>{pin.label}</span>
                </button>
              );
            })}

            {/* Compact Frosted Info Readout Pill at Bottom-Left */}
            {activePin && (
              <div className="pointer-events-auto absolute bottom-2 left-0 max-w-md cinema-pill rounded-2xl p-4 text-white">
                <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-amber-300">
                  <MapPin className="h-3 w-3" />
                  <span>{activePin.label}</span>
                </div>
                <h2 className="mt-1 font-display text-lg font-bold">{activePin.title}</h2>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-100/90">
                  {activePin.summary}
                </p>
              </div>
            )}

            {/* Right-edge Interactive Elevation / Speed Gauge matching reference frame 03 */}
            <div className="pointer-events-auto hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 flex-col items-center gap-2 cinema-pill rounded-full px-2.5 py-4 text-white">
              <Gauge className="h-3.5 w-3.5 text-amber-300" />
              <div className="relative h-28 w-1.5 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="absolute bottom-0 inset-x-0 rounded-full bg-amber-300"
                  style={{ height: `${Math.round(clamp((smoothT / 0.35) * 100, 12, 100))}%` }}
                />
              </div>
              <span className="font-mono text-[9px] text-amber-200">{speedBoost.toFixed(1)}x</span>
            </div>
          </div>

          {/* Bottom Micro Interactive Bar (Speed · Gravity · Replay) matching reference */}
          <div className="pointer-events-auto mx-auto flex flex-wrap items-center gap-2 cinema-pill rounded-full px-4 py-1.5 text-white">
            {[
              { label: 'CRUISE 1.0x', val: 1 },
              { label: 'CARVE BOOST 1.5x', val: 1.5 },
              { label: 'SEND IT 2.2x', val: 2.2 },
            ].map((mode) => (
              <button
                key={mode.label}
                type="button"
                onClick={() => onChangeSpeedBoost(mode.val)}
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider transition ${
                  speedBoost === mode.val
                    ? 'bg-amber-300 text-slate-950'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onJumpToT(0)}
              className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-0.5 font-mono text-[10px] text-white/90 hover:bg-white/15"
            >
              <RotateCcw className="h-2.5 w-2.5" /> REPLAY
            </button>
          </div>
        </section>
      )}

      {/* ACT 3: WORKSHOP ROOF JUMP & WINDOW BREACH */}
      {act3 > 0.02 && (
        <section
          aria-label="Chalet roof jump and window entry"
          style={{ opacity: act3 }}
          className="absolute inset-0 flex flex-col justify-between pt-20 pb-8 px-4 sm:px-8"
        >
          <div className="flex items-start justify-between">
            <div className="cinema-pill rounded-full px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.18em] text-amber-200">
              03 // THE WORKSHOP — ROOF GAP &amp; WINDOW BREACH
            </div>
          </div>

          <div className="pointer-events-auto self-end cinema-pill rounded-full px-4 py-2 font-mono text-[10px] sm:text-xs text-white">
            {smoothT < 0.48
              ? 'RIDER CLEARING ROOF · DRONE DIVING TO WINDOW ↓'
              : 'ENTERING CHALET WINDOW INTO WARM WORKSHOP →'}
          </div>
        </section>
      )}

      {/* ACT 4: INSIDE THE WORKSHOP — INTERACTIVE BLUEPRINT WALL & BOARD INSPECTOR */}
      {act4 > 0.02 && (
        <section
          aria-label="Inside the ski chalet workshop projects"
          style={{ opacity: act4 }}
          className="absolute inset-0 flex flex-col justify-between pt-20 pb-6 px-4 sm:px-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="cinema-panel-warm rounded-full px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.18em] text-amber-200">
              04 // INSIDE THE WORKSHOP · 12 BUILDS
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWorkshopExpanded((prev) => !prev)}
                className="cinema-panel-warm inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-white hover:border-amber-200/70 transition"
              >
                <Layers className="h-3.5 w-3.5 text-amber-300" />
                <span>{workshopExpanded ? 'MINIMIZE WALL' : 'EXPAND ALL 12 BOARDS'}</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToT(0.80)}
                className="rounded-full bg-amber-300 px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-slate-950 hover:bg-amber-200 transition"
              >
                ENTER COCOA LOUNGE ➔
              </button>
            </div>
          </div>

          {/* Floating Category Strip + Compact Drafting Desk Tray leaving Fireplace & Stickman open! */}
          <div className="pointer-events-auto mx-auto w-full max-w-5xl cinema-panel-warm rounded-2xl p-3.5 sm:p-4 text-amber-50">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-amber-200/20">
              <span className="font-mono text-[10px] tracking-[0.18em] text-amber-300">
                DRAFTING DESK &amp; WALL BLUEPRINTS — CLICK ANY BUILD TO INSPECT
              </span>
              <div className="flex flex-wrap gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                      category === cat
                        ? 'bg-amber-300 text-slate-950'
                        : 'bg-white/10 text-amber-100 hover:bg-white/20'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 overflow-y-auto pr-1 transition-all ${
                workshopExpanded ? 'max-h-[54vh]' : 'max-h-[26vh] sm:max-h-[22vh]'
              }`}
            >
              {filteredProjects.map((prj) => (
                <button
                  key={prj.id}
                  type="button"
                  onClick={() => setSelectedProject(prj)}
                  className="group text-left rounded-xl border border-amber-200/20 bg-black/45 p-2.5 transition hover:border-amber-300/75 hover:bg-black/70"
                >
                  <div className="flex items-center justify-between font-mono text-[9px] text-amber-300">
                    <span>#{prj.code}</span>
                    <span>{prj.status}</span>
                  </div>
                  <div className="mt-1 font-display text-xs sm:text-sm font-bold text-white truncate group-hover:text-amber-300">
                    {prj.title}
                  </div>
                  <div className="text-[11px] text-amber-100/70 truncate">{prj.tagline}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ACT 5: COZY COCOA LOUNGE — INTERACTIVE TABLE COASTERS OVER RESTING ATHLETES */}
      {act5 > 0.02 && (
        <section
          aria-label="Cozy lodge cocoa tables and active ventures"
          style={{ opacity: act5 }}
          className="absolute inset-0 flex flex-col justify-between pt-20 pb-8 px-4 sm:px-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="cinema-panel-warm rounded-full px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.18em] text-amber-200">
              05 // COCOA LOUNGE · TABLES &amp; VENTURES
            </div>

            <button
              type="button"
              onClick={() => onJumpToT(0.96)}
              className="pointer-events-auto rounded-full bg-amber-300 px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-slate-950 hover:bg-amber-200 transition"
            >
              EXIT TO SUNSET DECK ➔
            </button>
          </div>

          {/* Clickable Hotspots Floating Over Left & Right Oak Cocoa Tables */}
          <div className="relative flex-1 my-2">
            {VENTURES.map((v) => {
              const isSelected = activeVenture.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setActiveVenture(v)}
                  style={{ left: v.pinX, top: v.pinY }}
                  className={`pointer-events-auto hidden md:inline-flex absolute -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold transition ${
                    isSelected
                      ? 'border-amber-200 bg-amber-300 text-slate-950 shadow-[0_0_25px_rgba(251,191,36,0.6)] scale-105'
                      : 'border-amber-200/45 bg-[#1b120d]/85 text-amber-100 hover:bg-black/90 hover:scale-105'
                  }`}
                >
                  <Coffee className="h-3 w-3 shrink-0" />
                  <span>{v.title}</span>
                </button>
              );
            })}

            {/* Centered Bottom Venture Inspector Bar (also serves mobile click switching cleanly) */}
            <div className="pointer-events-auto absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl cinema-panel-warm rounded-2xl p-4 text-amber-50">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 md:hidden">
                {VENTURES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setActiveVenture(v)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold ${
                      activeVenture.id === v.id
                        ? 'bg-amber-300 text-slate-950'
                        : 'bg-white/10 text-amber-100'
                    }`}
                  >
                    {v.title.split(' ')[0]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] tracking-[0.18em] text-amber-300">
                  {activeVenture.code} · {activeVenture.kpi}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                  <Flame className="h-2.5 w-2.5" /> {activeVenture.status}
                </span>
              </div>

              <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-white">
                {activeVenture.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-amber-100/90">
                {activeVenture.summary}
              </p>

              {activeVenture.href && (
                <a
                  href={activeVenture.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-300 hover:underline"
                >
                  {activeVenture.hrefLabel} <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ACT 6: GOLDEN SUNSET DECK — FROSTED AMBER CONNECT CARD BESIDE WAVING STICKMAN */}
      {act6 > 0.02 && (
        <section
          aria-label="Sunset deck contact and social channels"
          style={{
            opacity: act6,
            transform: `translate3d(${-orbitX * 14}px, ${(1 - act6) * 20}px, 0px)`,
          }}
          className="absolute inset-0 flex items-center pt-20 pb-8 px-4 sm:px-10"
        >
          <div className="pointer-events-auto cinema-panel-sunset w-full max-w-lg rounded-3xl p-5 sm:p-6 text-white max-h-[80vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-white/15 pb-3.5">
              <div>
                <div className="font-mono text-[10px] tracking-[0.22em] text-amber-300">
                  06 // GET IN TOUCH · SUNSET DECK
                </div>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
                  Let&apos;s Ride &amp; Build
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onJumpToT(0)}
                className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-3 py-1.5 font-mono text-[10px] font-bold text-slate-950 hover:bg-amber-200 transition"
              >
                <RotateCcw className="h-3 w-3" /> REPLAY
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SOCIALS.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/30 p-3 transition hover:border-amber-300/70 hover:bg-black/50"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-amber-200/80 truncate">
                      {s.label}
                    </div>
                    <div className="text-sm font-bold text-white truncate group-hover:text-amber-300">
                      {s.handle}
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-300" />
                </a>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-orange-300 px-4 py-2 font-mono text-[11px] font-bold text-slate-950 transition hover:brightness-105"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'GITHUB URL COPIED' : 'COPY @YABOIPOLYGON URL'}</span>
              </button>

              <span className="font-mono text-[10px] text-amber-100/80">
                ESTONIA ➔ KOREA UNIV. &apos;27
              </span>
            </div>
          </div>
        </section>
      )}

      {/* WORKSHOP PROJECT BLUEPRINT MODAL */}
      {selectedProject && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cinema-panel-warm relative w-full max-w-xl rounded-3xl p-5 sm:p-7 text-amber-50 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] tracking-[0.2em] text-amber-300">
                  WORKSHOP BOARD #{selectedProject.code} · {selectedProject.category}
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
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-200/30 bg-black/45 text-white hover:bg-white/20"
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
                  className="rounded-lg border border-amber-200/25 bg-black/45 px-2.5 py-1 font-mono text-[11px] text-amber-200"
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
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-200 transition"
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
