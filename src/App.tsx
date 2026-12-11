import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ExpeditionCanvas } from './components/ExpeditionCanvas';
import { ExpeditionHud } from './components/ExpeditionHud';
import { InfoCube3D } from './components/InfoCube3D';
import { WorldWaypoints } from './components/WorldWaypoints';
import { clamp } from './engine/projection';

export default function App() {
  const [smoothT, setSmoothT] = useState(0);
  const [orbit, setOrbit] = useState({ x: 0, y: 0 });
  const [cubeModalOpen, setCubeModalOpen] = useState(false);

  const targetTRef = useRef(0);
  const currentTRef = useRef(0);
  const targetOrbitRef = useRef({ x: 0, y: 0 });
  const currentOrbitRef = useRef({ x: 0, y: 0 });
  const draggingCameraRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(
    null
  );

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetTRef.current = clamp(window.scrollY / maxScroll, 0, 1);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (draggingCameraRef.current) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 1.4;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 1.2;
      targetOrbitRef.current = { x: clamp(nx, -1, 1), y: clamp(ny, -0.8, 0.8) };
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    onScroll();

    let raf = 0;
    const tick = () => {
      const nextT = currentTRef.current + (targetTRef.current - currentTRef.current) * 0.095;
      const nextOx =
        currentOrbitRef.current.x + (targetOrbitRef.current.x - currentOrbitRef.current.x) * 0.08;
      const nextOy =
        currentOrbitRef.current.y + (targetOrbitRef.current.y - currentOrbitRef.current.y) * 0.08;

      if (
        Math.abs(nextT - currentTRef.current) > 0.00025 ||
        Math.abs(nextOx - currentOrbitRef.current.x) > 0.0004 ||
        Math.abs(nextOy - currentOrbitRef.current.y) > 0.0004
      ) {
        currentTRef.current = nextT;
        currentOrbitRef.current = { x: nextOx, y: nextOy };
        setSmoothT(nextT);
        setOrbit({ x: nextOx, y: nextOy });
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  useEffect(() => {
    if (!cubeModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCubeModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cubeModalOpen]);

  const jumpToT = useCallback((targetT: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: clamp(targetT, 0, 1) * maxScroll,
      behavior: 'smooth',
    });
  }, []);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, [role="dialog"], .cube-stage')) return;
    draggingCameraRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      ox: targetOrbitRef.current.x,
      oy: targetOrbitRef.current.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingCameraRef.current) return;
    const dx = (e.clientX - draggingCameraRef.current.startX) / 260;
    const dy = (e.clientY - draggingCameraRef.current.startY) / 260;
    targetOrbitRef.current = {
      x: clamp(draggingCameraRef.current.ox - dx, -1.35, 1.35),
      y: clamp(draggingCameraRef.current.oy - dy, -0.95, 0.95),
    };
  };

  const handleDragEnd = () => {
    draggingCameraRef.current = null;
  };

  return (
    <div
      className="relative min-h-screen cursor-grab active:cursor-grabbing"
      onPointerDown={handleDragStart}
      onPointerMove={handleDragMove}
      onPointerUp={handleDragEnd}
      onPointerCancel={handleDragEnd}
    >
      {/* Virtual Scroll Runway driving smooth drone flight (580vh) */}
      <div className="w-full" style={{ height: '580vh' }} aria-hidden="true" />

      {/* Fullscreen 60fps 2D-Projected 3D World Engine */}
      <ExpeditionCanvas smoothT={smoothT} orbitX={orbit.x} orbitY={orbit.y} />

      {/* Interactive World Waypoints & Cozy Ski Lodge Tables */}
      <WorldWaypoints
        smoothT={smoothT}
        orbitX={orbit.x}
        orbitY={orbit.y}
        onJumpToT={jumpToT}
        onOpenCubeModal={() => setCubeModalOpen(true)}
      />

      {/* Adaptive Alpine -> Timber -> Sunset HUD */}
      <ExpeditionHud
        smoothT={smoothT}
        onJumpToT={jumpToT}
        onOpenCube={() => setCubeModalOpen(true)}
      />

      {/* Global Interactive 6-Face 3D Identity Cube Inspector */}
      {cubeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          onClick={() => setCubeModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Interactive 3D Identity Cube"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="lodge-timber-glass relative flex w-full max-w-lg flex-col items-center rounded-3xl p-6 text-white"
          >
            <button
              type="button"
              onClick={() => setCubeModalOpen(false)}
              aria-label="Close 3D cube"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-black/40 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-2 text-center">
              <div className="font-mono text-[10px] tracking-[0.22em] text-amber-300">
                INTERACTIVE 6-SIDED SPATIAL CUBE
              </div>
              <h3 className="mt-1 font-display text-xl font-extrabold">
                Drag or Tap Faces to Flip Pol TG Dossier
              </h3>
            </div>

            <InfoCube3D darkSurface />
          </div>
        </div>
      )}
    </div>
  );
}
