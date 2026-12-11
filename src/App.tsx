import { useCallback, useRef, useState } from 'react';
import { CyberArenaCanvas } from './components/CyberArenaCanvas';
import { DualCoreSection } from './components/DualCoreSection';
import { HeroStage } from './components/HeroStage';
import { HudNavigation } from './components/HudNavigation';
import { IntroCurtain } from './components/IntroCurtain';
import { ProjectDeck } from './components/ProjectDeck';
import { SignalFooter } from './components/SignalFooter';
import { VenturesSection } from './components/VenturesSection';

export default function App() {
  const [introReplayKey, setIntroReplayKey] = useState(0);
  const [introActive, setIntroActive] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playClickPing = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.065);
    } catch {
      // Ignore blocked audio context silently
    }
  }, [soundEnabled]);

  const handleReplayIntro = useCallback(() => {
    setIntroReplayKey((prev) => prev + 1);
    setIntroActive(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroActive(false);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#05070e] text-slate-100">
      {/* 60fps Lightweight 2D-Projected 3D Cyber Environment */}
      <CyberArenaCanvas />

      {/* Subtle Ambient Grain */}
      <div className="noise-film pointer-events-none fixed inset-0 z-[1] opacity-40" aria-hidden="true" />

      {/* Spatial Intro Curtain (replayable on demand) */}
      {introActive && (
        <IntroCurtain replayKey={introReplayKey} onComplete={handleIntroComplete} />
      )}

      {/* Floating Telemetry Bar + VisionOS Spatial Dock */}
      <HudNavigation
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onAudioPing={playClickPing}
      />

      <main className="relative z-10">
        <HeroStage onReplayIntro={handleReplayIntro} onAudioPing={playClickPing} />
        <DualCoreSection onAudioPing={playClickPing} />
        <ProjectDeck onAudioPing={playClickPing} />
        <VenturesSection />
      </main>

      <SignalFooter onAudioPing={playClickPing} />
    </div>
  );
}
