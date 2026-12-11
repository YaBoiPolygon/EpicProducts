import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Radio } from 'lucide-react';
import { PROFILE, SOCIALS } from '../data/portfolio';
import { useRevealInView } from '../hooks/useTilt3D';
import { ProjectAccent } from '../types';

const ACCENT_RING: Record<ProjectAccent, string> = {
  cyan: 'border-cyan-400/25 hover:border-cyan-400/60',
  amber: 'border-amber-400/25 hover:border-amber-400/60',
  violet: 'border-violet-400/25 hover:border-violet-400/60',
  rose: 'border-rose-400/25 hover:border-rose-400/60',
  lime: 'border-lime-400/25 hover:border-lime-400/60',
};

export function SignalFooter({ onAudioPing }: { onAudioPing?: () => void }) {
  const [copied, setCopied] = useState(false);
  const { ref, visible } = useRevealInView<HTMLElement>(0.1);

  const handleCopy = () => {
    onAudioPing?.();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PROFILE.githubUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer
      id="signals"
      ref={ref}
      className={`reveal-stage relative z-10 border-t border-white/10 bg-[#04060d]/90 pt-16 sm:pt-20 pb-28 ${
        visible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
              <Radio className="h-3.5 w-3.5" />
              <span>04 // NETWORK &amp; CHANNELS</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              CONNECT TO THE <span className="text-stroke-cyan">GRID</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex self-start md:self-auto items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-cyan-200 transition hover:bg-cyan-400 hover:text-slate-950"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'COPIED GITHUB URL' : 'COPY @YABOIPOLYGON URL'}</span>
          </button>
        </div>

        {/* Social Channel Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SOCIALS.map((node) => (
            <a
              key={node.id}
              href={node.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onAudioPing}
              className={`group flex items-center justify-between gap-4 rounded-2xl border ${ACCENT_RING[node.accent]} bg-[#090f20]/80 p-4 backdrop-blur-xl transition hover:-translate-y-1`}
            >
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                  {node.label}
                </div>
                <div className="mt-1 font-display text-lg font-bold text-white group-hover:text-cyan-200 transition-colors">
                  {node.handle}
                </div>
                <div className="text-xs text-slate-400">{node.channel}</div>
              </div>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition group-hover:border-cyan-400/50 group-hover:bg-cyan-400 group-hover:text-slate-950">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          ))}
        </div>

        {/* Architectural Display Stamp */}
        <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-8 text-center sm:text-left">
          <div className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-stroke-white select-none">
            POL TG // YABOIPOLYGON
          </div>
          <div className="font-mono text-xs text-slate-400">
            Built with React · TypeScript · Tailwind CSS · Custom 2D/3D Canvas Engine
          </div>
        </div>
      </div>
    </footer>
  );
}
