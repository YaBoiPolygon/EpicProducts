import { useEffect, useRef } from 'react';

interface AtmosphereCanvasProps {
  smoothT: number;
  orbitX: number;
  orbitY: number;
  gravityScale?: number;
}

interface Flake {
  x: number;
  y: number;
  z: number; // 0.15 (close big blurred) .. 1.0 (far tiny crisp)
  vx: number;
  vy: number;
}

export function AtmosphereCanvas({
  smoothT,
  orbitX,
  orbitY,
  gravityScale = 1,
}: AtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ smoothT, orbitX, orbitY, gravityScale });
  stateRef.current = { smoothT, orbitX, orbitY, gravityScale };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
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

    const flakes: Flake[] = Array.from({ length: 85 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.2 + Math.random() * 0.85,
      vx: -18 - Math.random() * 28,
      vy: 34 + Math.random() * 48,
    }));

    let rafId = 0;
    let lastNow = performance.now();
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

      const { smoothT: t, orbitX: ox, orbitY: oy, gravityScale: grav } = stateRef.current;
      const insideLodge = t > 0.54 && t < 0.89;
      const heroFrozen = t < 0.03;

      ctx.clearRect(0, 0, width, height);

      const timeMult = heroFrozen ? 0.12 : 1.0 * grav;
      for (const f of flakes) {
        if (!prefersReduced) {
          if (insideLodge) {
            // Warm glowing fireplace embers drifting upward inside cozy cabin
            f.x += (Math.sin(now * 0.001 + f.y * 0.02) * 16 - ox * 10) * dt;
            f.y -= (24 + f.z * 26) * dt;
            if (f.y < -20) {
              f.y = height + 16;
              f.x = Math.random() * width;
            }
          } else {
            f.x += (f.vx * f.z * timeMult - ox * 36 * f.z) * dt;
            f.y += (f.vy * f.z * timeMult - oy * 24 * f.z) * dt;
            if (f.y > height + 18) {
              f.y = -14;
              f.x = Math.random() * width;
            }
            if (f.x < -18) f.x = width + 14;
            if (f.x > width + 18) f.x = -14;
          }
        }

        const radius = insideLodge ? 1.2 + (1 - f.z) * 2.2 : 1.1 + (1 - f.z) * 3.6;
        const alpha = insideLodge ? 0.25 + (1 - f.z) * 0.45 : 0.25 + (1 - f.z) * 0.52;

        ctx.fillStyle = insideLodge
          ? `rgba(253, 186, 116, ${alpha.toFixed(2)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
        ctx.fill();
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
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
