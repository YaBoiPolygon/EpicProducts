import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Maximize2,
  X,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import { useRevealInView, useTilt3D } from '../hooks/useTilt3D';
import { ProjectAccent, ProjectCategory, ProjectItem } from '../types';
import { ProjectPreviewArt } from './ProjectPreviewArt';

const CATEGORIES: ProjectCategory[] = ['ALL', 'AI & VISION', 'SOFTWARE', 'EDUCATION', 'CREATIVE'];

const BADGE_STYLE: Record<ProjectAccent, string> = {
  cyan: 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200',
  violet: 'border-violet-400/40 bg-violet-500/10 text-violet-200',
  lime: 'border-lime-400/40 bg-lime-500/10 text-lime-200',
  amber: 'border-amber-400/40 bg-amber-500/10 text-amber-200',
  rose: 'border-rose-400/40 bg-rose-500/10 text-rose-200',
};

interface CardProps {
  project: ProjectItem;
  onInspect: (project: ProjectItem) => void;
  onAudioPing?: () => void;
}

function HoloProjectCard({ project, onInspect, onAudioPing }: CardProps) {
  const { ref, onPointerMove, onPointerLeave } = useTilt3D<HTMLDivElement>(8);

  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="holo-card preserve-3d group relative flex flex-col justify-between rounded-2xl border border-white/12 bg-[#080e1d]/82 p-4 sm:p-5 backdrop-blur-xl hover:border-cyan-400/45 hover:shadow-[0_22px_60px_rgba(0,0,0,0.65)]"
    >
      <div>
        {/* Card Header Row */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] tracking-[0.2em] text-slate-400">
            {project.code}
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] ${BADGE_STYLE[project.accent]}`}
            >
              {project.category}
            </span>
          </div>
        </div>

        {/* Mini Holographic Vector Art */}
        <div
          style={{ transform: 'translateZ(20px)' }}
          onClick={() => {
            onAudioPing?.();
            onInspect(project);
          }}
          className="cursor-pointer transition-transform duration-300 group-hover:scale-[1.015]"
        >
          <ProjectPreviewArt motif={project.visualMotif} accent={project.accent} />
        </div>

        {/* Title + Tagline */}
        <div className="mt-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-white transition-colors group-hover:text-cyan-200">
              {project.title}
            </h3>
            <span className="shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-lime-300">
              {project.status}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300/90">{project.tagline}</p>
        </div>

        {/* Stack Chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
        <button
          type="button"
          onClick={() => {
            onAudioPing?.();
            onInspect(project);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-cyan-200 transition hover:bg-cyan-400 hover:text-slate-950"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>INSPECT</span>
        </button>

        <div className="flex items-center gap-2">
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} GitHub repository`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 transition hover:border-white/35 hover:text-white"
          >
            <Github className="h-4 w-4" />
          </a>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 font-mono text-[11px] font-medium text-white transition hover:border-violet-400/60 hover:bg-violet-500/20"
            >
              <span>LIVE</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

interface ProjectDeckProps {
  onAudioPing?: () => void;
}

export function ProjectDeck({ onAudioPing }: ProjectDeckProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('ALL');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const { ref: sectionRef, visible } = useRevealInView<HTMLElement>(0.08);

  const filtered =
    activeCategory === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`reveal-stage relative z-10 py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Header + Category Filter Pills */}
        <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-violet-300">
              <Layers className="h-3.5 w-3.5" />
              <span>02 // DEPLOYED SYSTEMS ARCHIVE</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              ENGINEERED <span className="text-stroke-cyan">ARTIFACTS</span>
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {CATEGORIES.map((cat) => {
              const count =
                cat === 'ALL'
                  ? PROJECTS.length
                  : PROJECTS.filter((p) => p.category === cat).length;
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    onAudioPing?.();
                    setActiveCategory(cat);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] transition ${
                    isActive
                      ? 'border-cyan-400 bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                      : 'border-white/12 bg-[#090f20]/80 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Holographic Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((project) => (
            <HoloProjectCard
              key={project.id}
              project={project}
              onInspect={setSelectedProject}
              onAudioPing={onAudioPing}
            />
          ))}
        </div>
      </div>

      {/* Spatial Inspector Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspector-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-cyan-400/35 bg-[#070c1a] p-5 sm:p-7 shadow-[0_30px_100px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-cyan-300">
                  <span>{selectedProject.code}</span>
                  <span>//</span>
                  <span>{selectedProject.category}</span>
                </div>
                <h3
                  id="inspector-title"
                  className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white"
                >
                  {selectedProject.title}
                </h3>
                <p className="mt-1 text-sm text-slate-300">{selectedProject.tagline}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close inspector"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition hover:border-cyan-400/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <ProjectPreviewArt
                motif={selectedProject.visualMotif}
                accent={selectedProject.accent}
              />
            </div>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-slate-200">
              {selectedProject.description}
            </p>

            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-violet-300">
                Architectural Highlights
              </div>
              <ul className="space-y-2">
                {selectedProject.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {selectedProject.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-cyan-200"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.35)] transition hover:scale-[1.02]"
                >
                  <span>Launch Live App</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}

              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white transition hover:border-cyan-400/50"
              >
                <Github className="h-4 w-4 text-cyan-300" />
                <span>Inspect Source Repo</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
