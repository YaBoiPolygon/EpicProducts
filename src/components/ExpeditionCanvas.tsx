import { useEffect, useRef } from 'react';
import { drawStylizedRider, evaluateRiderPose } from '../engine/LayeredRider';
import {
  drawAtmosphericParticles,
  drawLodgeExterior,
  drawLodgeInteriorAndTables,
  drawSkyAndPeaks,
  drawSlopeAndTrees,
  Particle,
} from '../engine/lodgeAndSlope';
import { clamp, evaluateCamera, projectWorld } from '../engine/projection';

interface ExpeditionCanvasProps {
  smoothT: number;
  orbitX: number;
  orbitY: number;
}

export function ExpeditionCanvas({ smoothT, orbitX, orbitY }: ExpeditionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ smoothT, orbitX, orbitY });
  stateRef.current = { smoothT, orbitX, orbitY };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = Array.from({ length: 120 }, (_, i) => ({
      x: (Math.random() - 0.5) * 900,
      y: (Math.random() - 0.5) * 650,
      z: 60 + (i / 120) * 1350,
      vx: -12 - Math.random() * 18,
      vy: 28 + Math.random() * 24,
      vz: -8,
      size: 1.6 + (i % 4) * 0.9,
      kind: 'snow',
    }));

    let rafId = 0;
    let lastNow = performance.now();
    let elapsedSec = 0;
    let hidden = document.hidden;

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !prefersReduced) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    const render = (now: number) => {
      if (hidden) return;
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      elapsedSec += dt;

      const { smoothT: t, orbitX: ox, orbitY: oy } = stateRef.current;
      const cam = evaluateCamera(t, ox, oy, width);
      const cx = width * 0.5;
      const cy = height * 0.5;

      // 1. Sky, Sun Glow, Mountain Peaks, Clouds & Chairlifts
      drawSkyAndPeaks(ctx, width, height, cam, t, elapsedSec);

      // 2. Slope Terrain, Board Tracks & Snow Pines
      const rider = evaluateRiderPose(t, elapsedSec);
      drawSlopeAndTrees(ctx, width, height, cam, cx, cy, rider.world.x, rider.world.z);

      // 3. Ski Lodge Exterior (approached + roof jumped over + window breached)
      drawLodgeExterior(ctx, width, height, cam, cx, cy, elapsedSec);

      // 4. Snowboarder Carving Powder Wake (when carving on slope or landing!)
      if (rider.visible && (rider.pose === 'carve' || rider.pose === 'grab')) {
        const wake = projectWorld(
          { x: rider.world.x - 16, y: rider.world.y + 34, z: rider.world.z },
          cam,
          cx,
          cy
        );
        if (wake.visible) {
          const sprayRadius = clamp(wake.scale * 44, 6, 65);
          const sprayGrad = ctx.createRadialGradient(
            wake.x - sprayRadius * 0.25,
            wake.y,
            2,
            wake.x,
            wake.y,
            sprayRadius
          );
          sprayGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
          sprayGrad.addColorStop(0.55, 'rgba(224, 242, 254, 0.55)');
          sprayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sprayGrad;
          ctx.beginPath();
          ctx.arc(wake.x, wake.y, sprayRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Snowboarder Stickman (mid-air -> carving slope -> jumping OVER chalet roof -> sunset bench!)
      drawStylizedRider(ctx, rider, cam, cx, cy, elapsedSec);

      // 6. Inside Cozy Chalet Interior (Fireplace, Timber Rafters, Propped Boards & Steaming Cocoa Tables)
      drawLodgeInteriorAndTables(ctx, width, height, cam, cx, cy, elapsedSec);

      // 7. Ambient Snow (frozen-slow during mid-air t=0 snapshot) / Cabin Hearth Embers
      const timeFrozen = t < 0.035;
      drawAtmosphericParticles(
        ctx,
        width,
        height,
        particles,
        cam,
        cx,
        cy,
        timeFrozen ? dt * 0.14 : dt,
        prefersReduced
      );

      // 8. Frosted Amber Window Breach Flash when camera passes straight into the lodge
      if (cam.windowFlash > 0.04) {
        const edgeAlpha = (cam.windowFlash * 0.42).toFixed(3);
        const rimGrad = ctx.createRadialGradient(cx, cy, width * 0.12, cx, cy, width * 0.72);
        rimGrad.addColorStop(0, 'rgba(254, 240, 138, 0.08)');
        rimGrad.addColorStop(0.7, `rgba(255, 255, 255, ${edgeAlpha})`);
        rimGrad.addColorStop(1, `rgba(251, 191, 36, ${(cam.windowFlash * 0.6).toFixed(3)})`);
        ctx.fillStyle = rimGrad;
        ctx.fillRect(0, 0, width, height);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    if (prefersReduced) {
      render(lastNow);
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
