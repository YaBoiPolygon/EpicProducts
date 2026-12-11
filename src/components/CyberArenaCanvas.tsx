import { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

// Unit octahedron + inner diamond polygon vertices matching @YaBoiPolygon identity
const OCTA_VERTS: Vec3[] = [
  { x: 0, y: -1.18, z: 0 },
  { x: 1.0, y: 0, z: 0 },
  { x: 0, y: 0, z: 1.0 },
  { x: -1.0, y: 0, z: 0 },
  { x: 0, y: 0, z: -1.0 },
  { x: 0, y: 1.18, z: 0 },
  // Mid-ring accent polygon nodes
  { x: 0.62, y: -0.45, z: 0.62 },
  { x: -0.62, y: -0.45, z: 0.62 },
  { x: -0.62, y: 0.45, z: -0.62 },
  { x: 0.62, y: 0.45, z: -0.62 },
];

const OCTA_EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1],
  [6, 0], [6, 1], [6, 2],
  [7, 0], [7, 2], [7, 3],
  [8, 5], [8, 3], [8, 4],
  [9, 5], [9, 1], [9, 4],
  [6, 9], [7, 8],
];

const TETRA_VERTS: Vec3[] = [
  { x: 0, y: -1, z: 0 },
  { x: 0.94, y: 0.55, z: 0 },
  { x: -0.47, y: 0.55, z: 0.82 },
  { x: -0.47, y: 0.55, z: -0.82 },
];

const TETRA_EDGES: [number, number][] = [
  [0, 1], [0, 2], [0, 3],
  [1, 2], [2, 3], [3, 1],
];

interface StarParticle {
  x: number;
  y: number;
  z: number;
  speed: number;
  hue: 'cyan' | 'violet' | 'lime';
}

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x1 * cosZ - y2 * sinZ,
    y: x1 * sinZ + y2 * cosZ,
    z: z2,
  };
}

export function CyberArenaCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    const particles: StarParticle[] = Array.from({ length: 52 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1000,
      z: Math.random() * 900 + 80,
      speed: 0.45 + (i % 5) * 0.22,
      hue: i % 7 === 0 ? 'lime' : i % 2 === 0 ? 'cyan' : 'violet',
    }));

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let scrollRatio = 0;
    let rafId = 0;
    let startTime = performance.now();
    let isHidden = document.hidden;

    const onMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (!isHidden && !prefersReduced) {
        startTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    onScroll();

    const renderPolyhedron = (
      verts: Vec3[],
      edges: [number, number][],
      cx: number,
      cy: number,
      scale: number,
      rx: number,
      ry: number,
      rz: number,
      strokeRgb: string,
      accentRgb: string
    ) => {
      const fov = 560;
      const projected = verts.map((v) => {
        const r = rotatePoint(v, rx, ry, rz);
        const z = r.z * scale + fov;
        const factor = fov / Math.max(140, z);
        return {
          x: cx + r.x * scale * factor,
          y: cy + r.y * scale * factor,
          depth: (r.z + 1.2) / 2.4,
        };
      });

      ctx.lineWidth = 1.25;
      for (const [a, b] of edges) {
        const pa = projected[a];
        const pb = projected[b];
        const alpha = Math.max(0.08, Math.min(0.62, 0.58 - ((pa.depth + pb.depth) * 0.2)));
        ctx.strokeStyle = `rgba(${strokeRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const nodeAlpha = Math.max(0.18, Math.min(0.9, 0.82 - p.depth * 0.35));
        ctx.fillStyle = i % 3 === 0 ? `rgba(${accentRgb}, ${nodeAlpha.toFixed(3)})` : `rgba(${strokeRgb}, ${nodeAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, i < 6 ? 2.4 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = (now: number) => {
      if (isHidden) return;
      const elapsed = (now - startTime) * 0.001;

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.055;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.055;

      ctx.clearRect(0, 0, width, height);

      // Ambient Dual Radial Depth Glow
      const glowLeft = ctx.createRadialGradient(
        width * (0.2 + smoothMouseX * 0.04),
        height * (0.22 - scrollRatio * 0.08),
        10,
        width * 0.25,
        height * 0.25,
        width * 0.65
      );
      glowLeft.addColorStop(0, 'rgba(34, 211, 238, 0.09)');
      glowLeft.addColorStop(1, 'rgba(5, 7, 14, 0)');
      ctx.fillStyle = glowLeft;
      ctx.fillRect(0, 0, width, height);

      const glowRight = ctx.createRadialGradient(
        width * (0.82 - smoothMouseX * 0.05),
        height * (0.38 + scrollRatio * 0.15),
        10,
        width * 0.8,
        height * 0.42,
        width * 0.6
      );
      glowRight.addColorStop(0, 'rgba(168, 85, 247, 0.09)');
      glowRight.addColorStop(1, 'rgba(5, 7, 14, 0)');
      ctx.fillStyle = glowRight;
      ctx.fillRect(0, 0, width, height);

      // 3D Projected Cyber Horizon Floor Grid
      const horizonY = height * (0.64 - scrollRatio * 0.14) - smoothMouseY * 26;
      const vanishX = width * 0.5 - smoothMouseX * 55;
      const floorBottom = height + 40;
      const numDepthLines = 14;
      const zOffset = prefersReduced ? 0 : (elapsed * 0.55) % 1;

      ctx.lineWidth = 1;
      for (let i = 0; i < numDepthLines; i++) {
        const t = (i + zOffset) / numDepthLines;
        const curved = t * t * t; // perspective foreshortening
        const y = horizonY + curved * (floorBottom - horizonY);
        const alpha = Math.min(0.24, curved * 0.34);
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const numMeridians = width < 640 ? 10 : 18;
      for (let i = -numMeridians; i <= numMeridians; i++) {
        const spreadX = vanishX + i * (width < 640 ? 95 : 140);
        const edgeAlpha = Math.max(0.03, 0.18 - Math.abs(i) * 0.008);
        ctx.strokeStyle =
          i % 4 === 0
            ? `rgba(168, 85, 247, ${(edgeAlpha * 1.15).toFixed(3)})`
            : `rgba(34, 211, 238, ${edgeAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 6, horizonY);
        ctx.lineTo(spreadX, floorBottom);
        ctx.stroke();
      }

      // Soft horizon glow bar
      const horizonGrad = ctx.createLinearGradient(0, horizonY - 2, 0, horizonY + 18);
      horizonGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      horizonGrad.addColorStop(0.25, 'rgba(34, 211, 238, 0.16)');
      horizonGrad.addColorStop(1, 'rgba(5, 7, 14, 0)');
      ctx.fillStyle = horizonGrad;
      ctx.fillRect(0, horizonY - 2, width, 20);

      // Projected Z-Depth Spatial Particles
      const fovP = 420;
      for (const p of particles) {
        if (!prefersReduced) {
          p.z -= p.speed;
          if (p.z <= 25) p.z = 920;
        }
        const factor = fovP / p.z;
        const sx = width * 0.5 + (p.x - smoothMouseX * 80) * factor;
        const sy = height * 0.42 + (p.y - smoothMouseY * 50) * factor;
        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const size = Math.max(0.8, Math.min(2.6, factor * 2.2));
        const alpha = Math.max(0.1, Math.min(0.75, (1 - p.z / 950) * 0.85));
        ctx.fillStyle =
          p.hue === 'lime'
            ? `rgba(163, 230, 53, ${alpha.toFixed(3)})`
            : p.hue === 'cyan'
              ? `rgba(34, 211, 238, ${alpha.toFixed(3)})`
              : `rgba(192, 132, 252, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Primary Hero Floating 3D Polyhedron ("Polygon" Monolith)
      const isMobile = width < 768;
      const polyScale = isMobile ? 84 : 138;
      const polyCx = (isMobile ? width * 0.82 : width * 0.86) - smoothMouseX * 26;
      const polyCy = height * (0.24 + scrollRatio * 0.26) - smoothMouseY * 22;

      renderPolyhedron(
        OCTA_VERTS,
        OCTA_EDGES,
        polyCx,
        polyCy,
        polyScale,
        0.42 + (prefersReduced ? 0 : elapsed * 0.28) + smoothMouseY * 0.45,
        (prefersReduced ? 0.4 : elapsed * 0.44) + smoothMouseX * 0.65 + scrollRatio * 2.4,
        0.15,
        '34, 211, 238',
        '168, 85, 247'
      );

      // Secondary Counter-Orbiting 3D Tetrahedron
      const secCx = (isMobile ? width * 0.14 : width * 0.11) + smoothMouseX * 18;
      const secCy = height * (0.76 - scrollRatio * 0.32) + smoothMouseY * 16;
      renderPolyhedron(
        TETRA_VERTS,
        TETRA_EDGES,
        secCx,
        secCy,
        isMobile ? 42 : 66,
        -0.3 - (prefersReduced ? 0 : elapsed * 0.35),
        0.8 + (prefersReduced ? 0 : elapsed * 0.5) - scrollRatio * 1.8,
        0.22,
        '168, 85, 247',
        '163, 230, 53'
      );

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    if (prefersReduced) {
      render(startTime);
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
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
