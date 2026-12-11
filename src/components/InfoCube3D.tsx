import { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { CUBE_FACES } from '../data/portfolio';
import { CubeFaceSpec } from '../types';

interface InfoCube3DProps {
  compact?: boolean;
  darkSurface?: boolean;
}

const FACE_TRANSFORMS: Record<CubeFaceSpec['id'], string> = {
  front: 'rotateY(0deg) translateZ(var(--cube-half))',
  right: 'rotateY(90deg) translateZ(var(--cube-half))',
  back: 'rotateY(180deg) translateZ(var(--cube-half))',
  left: 'rotateY(-90deg) translateZ(var(--cube-half))',
  top: 'rotateX(90deg) translateZ(var(--cube-half))',
  bottom: 'rotateX(-90deg) translateZ(var(--cube-half))',
};

export function InfoCube3D({ compact = false, darkSurface = false }: InfoCube3DProps) {
  const [rot, setRot] = useState({ x: -12, y: 24 });
  const [activeFaceIdx, setActiveFaceIdx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);

  const sizePx = compact ? 228 : 268;
  const halfPx = sizePx / 2;

  const snapToFace = (idx: number) => {
    const face = CUBE_FACES[idx];
    setActiveFaceIdx(idx);
    setRot({ x: face.rotX, y: face.rotY });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
    dragOrigin.current = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragOrigin.current) return;
    e.stopPropagation();
    const dx = e.clientX - dragOrigin.current.x;
    const dy = e.clientY - dragOrigin.current.y;
    setRot({
      x: Math.max(-85, Math.min(85, dragOrigin.current.rx - dy * 0.45)),
      y: dragOrigin.current.ry + dx * 0.52,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.stopPropagation();
    setDragging(false);
    dragOrigin.current = null;
  };

  const activeFace = CUBE_FACES[activeFaceIdx];

  return (
    <div className="flex flex-col items-center gap-4 select-none">
      {/* 6-Sided Interactive 3D Cube */}
      <div
        className="cube-stage flex items-center justify-center cursor-grab active:cursor-grabbing py-3"
        style={{ width: sizePx + 40, height: sizePx + 24 }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          className={`cube-box ${dragging ? 'is-dragging' : ''}`}
          style={
            {
              width: sizePx,
              height: sizePx,
              '--cube-half': `${halfPx}px`,
              transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
            } as React.CSSProperties
          }
        >
          {CUBE_FACES.map((face, idx) => (
            <div
              key={face.id}
              onClick={() => snapToFace(idx)}
              style={{ transform: FACE_TRANSFORMS[face.id] }}
              className={`cube-face flex flex-col justify-between rounded-2xl border-2 ${face.accentBorder} bg-gradient-to-br ${face.accentBg} p-4 text-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-md`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/85">
                  <span>{face.tag}</span>
                  <span>CUBE 3D</span>
                </div>
                <h4 className="mt-2 font-display text-base sm:text-lg font-extrabold leading-tight">
                  {face.title}
                </h4>
                <p className="mt-1 text-[11px] leading-snug text-white/90">{face.subtitle}</p>
              </div>

              <ul className="space-y-1.5 border-t border-white/25 pt-2.5 text-[11px] leading-tight text-white/95">
                {face.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-1.5">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-white" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Face Selector Strip */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-md">
        {CUBE_FACES.map((face, idx) => {
          const isCurrent = idx === activeFaceIdx;
          const label = face.tag.split('//')[1]?.trim() ?? face.id;
          return (
            <button
              key={face.id}
              type="button"
              onClick={() => snapToFace(idx)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider transition ${
                isCurrent
                  ? 'border-cyan-300 bg-cyan-400 text-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.45)]'
                  : darkSurface
                    ? 'border-amber-200/25 bg-black/35 text-amber-100 hover:border-amber-200/60'
                    : 'border-slate-900/15 bg-white/75 text-slate-800 hover:bg-white'
              }`}
            >
              {label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => snapToFace((activeFaceIdx + 1) % CUBE_FACES.length)}
          title={`Rotate to next face (${activeFace.id})`}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
            darkSurface
              ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
              : 'border-slate-900/20 bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          <RotateCw className="h-3 w-3" />
          <span>FLIP</span>
        </button>
      </div>
    </div>
  );
}
