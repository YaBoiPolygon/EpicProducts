import { useCallback, useEffect, useRef, useState } from 'react';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { CameraStage3D } from './components/CameraStage3D';
import { CinemaHud } from './components/CinemaHud';
import { SceneHotspots } from './components/SceneHotspots';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export default function App() {
  const [smoothT, setSmoothT] = useState(0);
  const [orbit, setOrbit] = useState({ x: 0, y: 0 });
  const [speedBoost, setSpeedBoost] = useState(1);

  const targetTRef = useRef(0);
  const currentTRef = useRef(0);
  const targetOrbitRef = useRef({ x: 0, y: 0 });
  const currentOrbitRef = useRef({ x: 0, y: 0 });
  const dragOriginRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetTRef.current = clamp(window.scrollY / maxScroll, 0, 1);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (dragOriginRef.current) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 1.1;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.9;
      targetOrbitRef.current = { x: clamp(nx, -0.85, 0.85), y: clamp(ny, -0.6, 0.6) };
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    onScroll();

    let raf = 0;
    const tick = () => {
      const nextT = currentTRef.current + (targetTRef.current - currentTRef.current) * 0.09;
      const nextOx =
        currentOrbitRef.current.x + (targetOrbitRef.current.x - currentOrbitRef.current.x) * 0.085;
      const nextOy =
        currentOrbitRef.current.y + (targetOrbitRef.current.y - currentOrbitRef.current.y) * 0.085;

      if (
        Math.abs(nextT - currentTRef.current) > 0.0002 ||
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

  const jumpToT = useCallback((targetT: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: clamp(targetT, 0, 1) * maxScroll,
      behavior: 'smooth',
    });
  }, []);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, [role="dialog"]')) return;
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: targetOrbitRef.current.x,
      oy: targetOrbitRef.current.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current) return;
    const dx = (e.clientX - dragOriginRef.current.x) / 240;
    const dy = (e.clientY - dragOriginRef.current.y) / 240;
    targetOrbitRef.current = {
      x: clamp(dragOriginRef.current.ox - dx, -1.3, 1.3),
      y: clamp(dragOriginRef.current.oy - dy, -0.9, 0.9),
    };
  };

  const handleDragEnd = () => {
    dragOriginRef.current = null;
  };

  return (
    <div
      className="relative min-h-screen cursor-grab active:cursor-grabbing"
      onPointerDown={handleDragStart}
      onPointerMove={handleDragMove}
      onPointerUp={handleDragEnd}
      onPointerCancel={handleDragEnd}
    >
      {/* Virtual scroll runway driving smooth 3D drone flight */}
      <div className="w-full" style={{ height: '600vh' }} aria-hidden="true" />

      {/* Hyperrealistic 7-Plate Continuous 3D Zoom & Parallax Stage */}
      <CameraStage3D
        smoothT={smoothT}
        orbitX={orbit.x}
        orbitY={orbit.y}
        speedBoost={speedBoost}
      />

      {/* Live Snow Crystals Outside / Glowing Embers Inside Cabin */}
      <AtmosphereCanvas
        smoothT={smoothT}
        orbitX={orbit.x}
        orbitY={orbit.y}
        gravityScale={speedBoost}
      />

      {/* Spatial 3D Hotspots, Frosted "POL TG" Chrome Title, Workshop Boards & Cocoa Lounge */}
      <SceneHotspots
        smoothT={smoothT}
        orbitX={orbit.x}
        orbitY={orbit.y}
        speedBoost={speedBoost}
        onChangeSpeedBoost={setSpeedBoost}
        onJumpToT={jumpToT}
      />

      {/* Slim Adaptive Cinema Top HUD */}
      <CinemaHud smoothT={smoothT} onJumpToT={jumpToT} />
    </div>
  );
}
