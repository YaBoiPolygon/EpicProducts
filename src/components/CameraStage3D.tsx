import { SCENE_PLATES } from '../data/portfolio';
import { ScenePlateSpec } from '../types';

interface CameraStage3DProps {
  smoothT: number;
  orbitX: number;
  orbitY: number;
  speedBoost?: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function computePlateStyle(
  plate: ScenePlateSpec,
  t: number,
  orbitX: number,
  orbitY: number,
  speedBoost: number
) {
  const inOpacity = plate.tStart === 0 && t <= plate.tPeakEnd ? 1 : smoothstep(plate.tStart, plate.tPeakStart, t);
  const outOpacity = plate.tEnd >= 1 && t >= plate.tPeakStart ? 1 : 1 - smoothstep(plate.tPeakEnd, plate.tEnd, t);
  const opacity = clamp(inOpacity * outOpacity, 0, 1);

  if (opacity <= 0.005) return null;

  const span = clamp((t - plate.tStart) / Math.max(0.01, plate.tEnd - plate.tStart), 0, 1);
  const scaleDelta = (plate.scaleTo - plate.scaleFrom) * (1 + (speedBoost - 1) * 0.25);
  const scale = plate.scaleFrom + scaleDelta * span;
  const panX = lerp(plate.panXFrom, plate.panXTo, span) - orbitX * 22;
  const panY = lerp(plate.panYFrom, plate.panYTo, span) - orbitY * 14;
  const rotY = orbitX * 4.2;
  const rotX = -orbitY * 3.0;

  // Blur edges slightly during aggressive window breach zoom
  const isWindowZoom = plate.id === 'window' && span > 0.45;
  const brightness = isWindowZoom ? lerp(1, 1.18, (span - 0.45) / 0.55) : 1;

  return {
    opacity,
    transformOrigin: plate.origin,
    transform: `perspective(1400px) translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
    filter: brightness !== 1 ? `brightness(${brightness.toFixed(2)})` : undefined,
  };
}

export function CameraStage3D({
  smoothT,
  orbitX,
  orbitY,
  speedBoost = 1,
}: CameraStage3DProps) {
  // Subtle frost-gold flash right as the drone breaches the frosted chalet window pane (~0.49..0.56)
  const breachDist = Math.abs(smoothT - 0.525);
  const breachGlow = clamp(1 - breachDist / 0.055, 0, 1);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0b111d]"
      aria-hidden="true"
    >
      {SCENE_PLATES.map((plate) => {
        const style = computePlateStyle(plate, smoothT, orbitX, orbitY, speedBoost);
        if (!style) return null;

        return (
          <img
            key={plate.id}
            src={plate.src}
            alt={plate.alt}
            loading="eager"
            decoding="async"
            style={{
              opacity: style.opacity,
              transform: style.transform,
              transformOrigin: style.transformOrigin,
              filter: style.filter,
            }}
            className="absolute inset-0 h-full w-full object-cover object-center will-change-transform select-none"
          />
        );
      })}

      {/* Frosted Warm Window Glass Transit Flare (when camera flies straight into chalet pane) */}
      {breachGlow > 0.02 && (
        <div
          style={{
            opacity: breachGlow * 0.72,
            background:
              'radial-gradient(circle at 50% 54%, rgba(254, 240, 138, 0.14) 10%, rgba(255, 255, 255, 0.42) 62%, rgba(251, 191, 36, 0.55) 100%)',
          }}
          className="absolute inset-0 backdrop-blur-[2px]"
        />
      )}

      {/* Subtle Vignette framing UI contrast without darkening the mountain clarity */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/25" />
    </div>
  );
}
