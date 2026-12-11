import { useEffect, useState } from 'react';
import { Compass, Cpu, Layers, Radio, Rocket, Volume2, VolumeX } from 'lucide-react';

interface HudNavigationProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAudioPing?: () => void;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'ARENA', icon: Compass },
  { id: 'identity', label: 'CORE', icon: Cpu },
  { id: 'projects', label: 'BUILDS', icon: Layers },
  { id: 'ventures', label: 'VENTURES', icon: Rocket },
  { id: 'signals', label: 'SIGNALS', icon: Radio },
];

function formatCityClock(timeZone: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function HudNavigation({ soundEnabled, onToggleSound, onAudioPing }: HudNavigationProps) {
  const [activeId, setActiveId] = useState('hero');
  const [tallinnTime, setTallinnTime] = useState(() => formatCityClock('Europe/Tallinn'));
  const [seoulTime, setSeoulTime] = useState(() => formatCityClock('Asia/Seoul'));

  useEffect(() => {
    const tick = () => {
      setTallinnTime(formatCityClock('Europe/Tallinn'));
      setSeoulTime(formatCityClock('Asia/Seoul'));
    };
    const interval = window.setInterval(tick, 20000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { threshold: 0.25 }
    );

    for (const sec of sections) observer.observe(sec);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Top Floating Telemetry Bar */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 sm:px-6 pt-3 pointer-events-none">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#060a15]/78 px-4 py-2.5 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.45)] pointer-events-auto">
          <a
            href="#hero"
            onClick={onAudioPing}
            className="flex items-center gap-2.5 font-display text-sm sm:text-base font-extrabold tracking-wider text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 font-mono text-[11px] font-bold text-slate-950">
              P
            </span>
            <span>POL TG</span>
            <span className="hidden sm:inline font-mono text-[11px] font-normal text-cyan-300/80">
              // PORTFO
            </span>
          </a>

          {/* Live Dual Timezone Readout (Tallinn & Seoul) */}
          <div className="hidden md:flex items-center gap-4 font-mono text-[11px] tracking-[0.16em] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              <span className="text-slate-400">TLL</span>
              <span className="text-white">{tallinnTime}</span>
            </span>
            <span className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              <span className="text-slate-400">SEL</span>
              <span className="text-white">{seoulTime}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              title="Toggle subtle UI click synth"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] transition ${
                soundEnabled
                  ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
                  : 'border-white/12 bg-white/[0.04] text-slate-400 hover:text-white'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'SFX ON' : 'SFX OFF'}</span>
            </button>

            <a
              href="https://yaboipolygon.github.io/Portal/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onAudioPing}
              className="rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-violet-200 transition hover:bg-violet-500/30"
            >
              PORTAL OS
            </a>
          </div>
        </div>
      </header>

      {/* Bottom Floating Spatial Dock */}
      <nav
        aria-label="Primary spatial dock"
        className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 px-3 max-w-full"
      >
        <div className="flex items-center gap-1 sm:gap-1.5 rounded-2xl border border-white/15 bg-[#070c19]/85 p-1.5 backdrop-blur-2xl shadow-[0_16px_50px_rgba(0,0,0,0.75)]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={onAudioPing}
                className={`group flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 shadow-[0_0_18px_rgba(34,211,238,0.45)]'
                    : 'text-slate-300 hover:-translate-y-0.5 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
