import { ArrowUpRight, Flame, GitBranch, Radio, Rocket } from 'lucide-react';
import { VENTURES } from '../data/portfolio';
import { useRevealInView, useTilt3D } from '../hooks/useTilt3D';
import { ProjectAccent, VentureMission } from '../types';

const STATUS_BADGE: Record<VentureMission['status'], string> = {
  ACTIVE: 'border-lime-400/50 bg-lime-400/15 text-lime-300',
  'ACTIVE-ISH': 'border-amber-400/50 bg-amber-400/15 text-amber-300',
  BUILDING: 'border-violet-400/50 bg-violet-400/15 text-violet-300',
  CONCEPT: 'border-cyan-400/50 bg-cyan-400/15 text-cyan-300',
};

const BORDER_ACCENT: Record<ProjectAccent, string> = {
  cyan: 'border-cyan-400/25 hover:border-cyan-400/55',
  amber: 'border-amber-400/25 hover:border-amber-400/55',
  lime: 'border-lime-400/25 hover:border-lime-400/55',
  violet: 'border-violet-400/25 hover:border-violet-400/55',
  rose: 'border-rose-400/25 hover:border-rose-400/55',
};

function VentureCard({ venture }: { venture: VentureMission }) {
  const { ref, onPointerMove, onPointerLeave } = useTilt3D<HTMLDivElement>(6);

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`holo-card preserve-3d relative flex flex-col justify-between rounded-2xl border ${BORDER_ACCENT[venture.accent]} bg-[#080e1d]/82 p-5 sm:p-6 backdrop-blur-xl`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] tracking-[0.2em] text-slate-400">
            {venture.code} // {venture.horizon}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] ${STATUS_BADGE[venture.status]}`}
          >
            <Radio className="h-2.5 w-2.5 animate-pulse" />
            <span>{venture.status}</span>
          </span>
        </div>

        <h3 className="mt-3 font-display text-2xl font-bold text-white">{venture.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-300/90">{venture.summary}</p>

        {/* Execution Pipeline Steps */}
        <div className="mt-5 rounded-xl border border-white/10 bg-[#050914]/80 p-3.5">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300">
            <GitBranch className="h-3 w-3" />
            <span>EXECUTION LOOP</span>
          </div>
          <ol className="space-y-2">
            {venture.pipelineSteps.map((step, i) => (
              <li key={step} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-500/10 font-mono text-[9px] font-bold text-cyan-200">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Bottom KPI Strip + Optional Link */}
      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="grid grid-cols-3 gap-2">
          {venture.kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2"
            >
              <div className="font-mono text-[9px] tracking-[0.15em] text-slate-400 truncate">
                {kpi.label}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-white truncate">{kpi.value}</div>
            </div>
          ))}
        </div>

        {venture.href && (
          <a
            href={venture.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-300 hover:text-amber-200 transition"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{venture.hrefLabel ?? 'Open Venture Link'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

export function VenturesSection() {
  const { ref, visible } = useRevealInView<HTMLElement>(0.1);

  return (
    <section
      id="ventures"
      ref={ref}
      className={`reveal-stage relative z-10 py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-lime-300">
              <Rocket className="h-3.5 w-3.5" />
              <span>03 // LIVE VENTURES &amp; DISTRIBUTION ENGINE</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              OUTBOUND <span className="text-stroke-cyan">&amp;</span>{' '}
              <span className="bg-gradient-to-r from-lime-300 to-cyan-300 bg-clip-text text-transparent">
                FLYWHEELS
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm text-slate-300/90">
            Four interconnected experiments merging automated client acquisition, audience building,
            pure cocoa nutrition, and AI game mechanics.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {VENTURES.map((venture) => (
            <VentureCard key={venture.id} venture={venture} />
          ))}
        </div>
      </div>
    </section>
  );
}
