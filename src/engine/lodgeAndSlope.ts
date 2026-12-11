import {
  CameraState,
  DECK_WORLD_Z,
  getSlopeCenterX,
  getSlopeY,
  lerp,
  LODGE_ENTRY_Z,
  LODGE_WORLD_Z,
  projectWorld,
  smoothstep,
} from './projection';

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  kind: 'snow' | 'ember';
}

const PINE_POSITIONS = Array.from({ length: 34 }, (_, i) => {
  const z = 240 + i * 56;
  const side = i % 2 === 0 ? -1 : 1;
  const spread = 165 + ((i * 67) % 190);
  return {
    x: getSlopeCenterX(z) + side * spread,
    y: getSlopeY(z) + 12,
    z,
    scale: 0.78 + ((i * 31) % 45) / 100,
  };
});

/**
 * Draws the atmospheric sky, parallax snowy peaks, sun glow,
 * lodge interior mood crossfade, and sunset chairlifts.
 */
export function drawSkyAndPeaks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: CameraState,
  t: number,
  timeSec: number
): void {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);

  if (cam.lodgeBlend > 0.45 && cam.sunsetBlend < 0.5) {
    // Inside Warm Ski Lodge Timber + Hearth Ambience
    skyGrad.addColorStop(0, '#1f120b');
    skyGrad.addColorStop(0.55, '#351c10');
    skyGrad.addColorStop(1, '#1a0e08');
  } else if (cam.sunsetBlend > 0.2) {
    // Golden Sunset Alpine Deck
    const b = cam.sunsetBlend;
    skyGrad.addColorStop(0, lerpColor('#7dd3fc', '#312e81', b));
    skyGrad.addColorStop(0.45, lerpColor('#bae6fd', '#f472b6', b));
    skyGrad.addColorStop(1, lerpColor('#e0f2fe', '#fdba74', b));
  } else {
    // Crisp Sunny Pastel Alpine Sky
    skyGrad.addColorStop(0, '#74a8d8');
    skyGrad.addColorStop(0.42, '#b9dcf6');
    skyGrad.addColorStop(0.75, '#f6d5d8');
    skyGrad.addColorStop(1, '#fef3c7');
  }

  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // If mostly inside lodge, draw wood interior walls instead of distant peaks
  if (cam.lodgeBlend > 0.75) return;

  const horizonY = h * 0.54 - cam.pitch * 380;
  const pan = -cam.yaw * 260;

  // Sunset / Daylight Sun Orb
  const sunX = w * (cam.sunsetBlend > 0.2 ? 0.66 : 0.74) + pan * 0.3;
  const sunY = horizonY - (cam.sunsetBlend > 0.2 ? 22 : 110);
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, w * 0.34);
  sunGlow.addColorStop(0, 'rgba(255, 247, 214, 0.95)');
  sunGlow.addColorStop(0.28, cam.sunsetBlend > 0.2 ? 'rgba(251, 146, 60, 0.42)' : 'rgba(254, 240, 138, 0.26)');
  sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h);

  // Far Alpine Mountain Silhouette Layer
  drawMountainRange(
    ctx,
    w,
    h,
    horizonY + 25,
    pan * 0.35,
    130,
    cam.sunsetBlend > 0.3 ? 'rgba(76, 56, 98, 0.75)' : 'rgba(131, 158, 196, 0.72)',
    'rgba(255, 255, 255, 0.42)'
  );

  // Closer Rugged Snow-Capped Peaks
  drawMountainRange(
    ctx,
    w,
    h,
    horizonY + 65,
    pan * 0.65,
    92,
    cam.sunsetBlend > 0.3 ? 'rgba(49, 46, 92, 0.85)' : 'rgba(104, 134, 174, 0.82)',
    'rgba(255, 255, 255, 0.65)'
  );

  // Soft 3D Clouds
  if (cam.sunsetBlend < 0.7) {
    drawCloud(ctx, w * 0.18 + pan * 0.4, h * 0.18, w < 640 ? 68 : 108);
    drawCloud(ctx, w * 0.82 + pan * 0.4, h * 0.22, w < 640 ? 54 : 84);
  }

  // Animated Sunset Chairlifts (Act 5)
  if (t > 0.82) {
    drawSunsetChairlifts(ctx, w, horizonY - 25, timeSec, smoothstep(0.82, 0.92, t));
  }
}

function drawMountainRange(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseY: number,
  offsetX: number,
  amp: number,
  fill: string,
  snowHighlight: string
): void {
  const step = Math.max(85, w / 9);
  ctx.beginPath();
  ctx.moveTo(-120, h);
  for (let x = -120; x <= w + 160; x += step) {
    const idx = Math.round(x / step);
    const peak = Math.abs(Math.sin(idx * 1.45 + 0.7)) * amp;
    ctx.lineTo(x + (offsetX % step), baseY - peak);
  }
  ctx.lineTo(w + 180, h);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  // Snow ridge highlights
  ctx.strokeStyle = snowHighlight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = -120; x <= w + 160; x += step) {
    const idx = Math.round(x / step);
    const peak = Math.abs(Math.sin(idx * 1.45 + 0.7)) * amp;
    const px = x + (offsetX % step);
    const py = baseY - peak;
    if (x === -120) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.arc(x - r * 0.36, y + r * 0.08, r * 0.3, 0, Math.PI * 2);
  ctx.arc(x + r * 0.38, y + r * 0.1, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSunsetChairlifts(
  ctx: CanvasRenderingContext2D,
  w: number,
  cableY: number,
  timeSec: number,
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha = alpha * 0.75;
  ctx.strokeStyle = 'rgba(30, 27, 48, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, cableY + 18);
  ctx.quadraticCurveTo(w * 0.5, cableY + 42, w, cableY - 24);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const progress = ((timeSec * 0.045 + i * 0.26) % 1.2) - 0.1;
    const cx = progress * w;
    const cy = lerp(cableY + 18, cableY - 24, progress) + Math.sin(progress * Math.PI) * 18;
    ctx.strokeStyle = '#1e1b30';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + 20);
    ctx.stroke();
    ctx.fillStyle = '#1e1b30';
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy + 18, 20, 12, 3);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws the 3D snow trail terrain, board carving lines, kicker ramp, and snowy pines.
 */
export function drawSlopeAndTrees(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: CameraState,
  cx: number,
  cy: number,
  riderWorldX: number,
  riderWorldZ: number
): void {
  if (cam.lodgeBlend > 0.78) return;

  const alpha = 1 - cam.lodgeBlend;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Project curved snow slope ribs from z_start..LODGE_WORLD_Z
  const startZ = Math.max(40, Math.floor(cam.pos.z / 70) * 70 + 70);
  const endZ = Math.min(LODGE_WORLD_Z + 120, cam.pos.z + 1850);
  const stripLeft: { x: number; y: number }[] = [];
  const stripRight: { x: number; y: number }[] = [];

  for (let z = startZ; z <= endZ; z += 65) {
    const midX = getSlopeCenterX(z);
    const groundY = getSlopeY(z) + 28;
    const pL = projectWorld({ x: midX - 420, y: groundY + 18, z }, cam, cx, cy);
    const pR = projectWorld({ x: midX + 420, y: groundY + 18, z }, cam, cx, cy);
    if (pL.visible && pR.visible) {
      stripLeft.push({ x: pL.x, y: pL.y });
      stripRight.push({ x: pR.x, y: pR.y });
    }
  }

  if (stripLeft.length >= 2) {
    ctx.beginPath();
    ctx.moveTo(stripLeft[0].x, h);
    for (const pt of stripLeft) ctx.lineTo(pt.x, pt.y);
    for (let i = stripRight.length - 1; i >= 0; i--) {
      ctx.lineTo(stripRight[i].x, stripRight[i].y);
    }
    ctx.lineTo(stripRight[0].x, h);
    ctx.closePath();

    const snowGrad = ctx.createLinearGradient(0, h * 0.48, 0, h);
    snowGrad.addColorStop(0, cam.sunsetBlend > 0.25 ? '#fde6d8' : '#e0f2fe');
    snowGrad.addColorStop(0.45, cam.sunsetBlend > 0.25 ? '#fbcfe8' : '#f8fafc');
    snowGrad.addColorStop(1, cam.sunsetBlend > 0.25 ? '#cbd5e1' : '#dbeafe');
    ctx.fillStyle = snowGrad;
    ctx.fill();

    // Subtle contour rib lines giving unmistakable 3D terrain depth
    ctx.strokeStyle = 'rgba(148, 184, 218, 0.36)';
    ctx.lineWidth = 1.25;
    for (let i = 0; i < stripLeft.length; i += 2) {
      ctx.beginPath();
      ctx.moveTo(stripLeft[i].x, stripLeft[i].y);
      ctx.lineTo(stripRight[i].x, stripRight[i].y);
      ctx.stroke();
    }
  }

  // Carving Snowboard Track carved behind the rider
  if (riderWorldZ > 350 && riderWorldZ < 2100) {
    ctx.strokeStyle = 'rgba(100, 148, 198, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    let started = false;
    for (let z = Math.max(330, cam.pos.z + 40); z <= riderWorldZ - 12; z += 26) {
      const tx = getSlopeCenterX(z) + Math.sin(z * 0.011) * 35;
      const ty = getSlopeY(z) + 18;
      const pt = projectWorld({ x: tx, y: ty, z }, cam, cx, cy);
      if (pt.visible) {
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
    }
    ctx.stroke();
  }

  // Depth-sorted Snow Pine Trees along the slope
  for (let i = PINE_POSITIONS.length - 1; i >= 0; i--) {
    const tree = PINE_POSITIONS[i];
    if (tree.z <= cam.pos.z + 30 || tree.z > cam.pos.z + 1800) continue;
    const pt = projectWorld({ x: tree.x, y: tree.y, z: tree.z }, cam, cx, cy);
    if (!pt.visible || pt.x < -120 || pt.x > w + 120) continue;
    drawSnowPine(ctx, pt.x, pt.y, pt.scale * tree.scale);
  }

  ctx.restore();
  void riderWorldX;
}

function drawSnowPine(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
  const s = scale * 1.45;
  if (s < 0.08) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Trunk
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(-7, -14, 14, 24);

  // Layered snowy evergreen boughs
  const tiers = [
    { y: -12, w: 46, h: 40 },
    { y: -38, w: 36, h: 36 },
    { y: -64, w: 26, h: 32 },
  ];
  for (const tier of tiers) {
    ctx.fillStyle = '#1e4d3b';
    ctx.beginPath();
    ctx.moveTo(0, tier.y - tier.h);
    ctx.lineTo(-tier.w, tier.y);
    ctx.lineTo(tier.w, tier.y);
    ctx.closePath();
    ctx.fill();

    // Thick white snow cap on top edge
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(0, tier.y - tier.h);
    ctx.lineTo(-tier.w * 0.62, tier.y - tier.h * 0.36);
    ctx.quadraticCurveTo(0, tier.y - tier.h * 0.16, tier.w * 0.62, tier.y - tier.h * 0.36);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws the Ski Lodge Exterior as the drone approaches (so the rider jumps OVER the roof
 * while the drone dives straight INTO the glowing front chalet window!).
 */
export function drawLodgeExterior(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: CameraState,
  cx: number,
  cy: number,
  timeSec: number
): void {
  if (cam.pos.z > LODGE_ENTRY_Z + 120 || cam.pos.z < 420) return;

  const baseY = getSlopeY(LODGE_ENTRY_Z);
  const center = projectWorld({ x: 0, y: baseY - 30, z: LODGE_ENTRY_Z }, cam, cx, cy);
  if (!center.visible) return;

  const s = center.scale * 1.45;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.scale(s, s);

  // Gentle chimney smoke curling up in crisp alpine air
  for (let i = 0; i < 4; i++) {
    const drift = ((timeSec * 0.35 + i * 0.25) % 1);
    ctx.fillStyle = `rgba(255,255,255,${((1 - drift) * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(88 + drift * 26, -158 - drift * 64, 10 + drift * 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stone Chimney
  ctx.fillStyle = '#57534e';
  ctx.fillRect(74, -155, 28, 70);

  // Main Timber Chalet Body
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-175, -80, 350, 145, 6);
  ctx.fill();

  // Horizontal log texture seams
  ctx.strokeStyle = 'rgba(41, 20, 8, 0.55)';
  ctx.lineWidth = 2;
  for (let ly = -60; ly < 60; ly += 22) {
    ctx.beginPath();
    ctx.moveTo(-175, ly);
    ctx.lineTo(175, ly);
    ctx.stroke();
  }

  // Pitched Wooden Gable + Snow-Laden Roof (Rider jumps OVER this apex!)
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.moveTo(-205, -75);
  ctx.lineTo(0, -168);
  ctx.lineTo(205, -75);
  ctx.closePath();
  ctx.fill();

  // Thick Sculpted Snow Blanket + Icicles along eaves
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-214, -72);
  ctx.lineTo(0, -174);
  ctx.lineTo(214, -72);
  ctx.lineTo(195, -56);
  ctx.lineTo(0, -150);
  ctx.lineTo(-195, -56);
  ctx.closePath();
  ctx.fill();

  // Giant Warm Amber Target Window (Camera flies right through this center pane!)
  const winGlow = ctx.createRadialGradient(0, -10, 10, 0, -10, 110);
  winGlow.addColorStop(0, '#fef08a');
  winGlow.addColorStop(0.55, '#f59e0b');
  winGlow.addColorStop(1, '#b45309');
  ctx.fillStyle = winGlow;
  ctx.beginPath();
  ctx.roundRect(-78, -58, 156, 98, 6);
  ctx.fill();

  // Crisp timber window mullions scaling smoothly into the frame as you breach
  ctx.strokeStyle = '#3b1806';
  ctx.lineWidth = 7;
  ctx.strokeRect(-78, -58, 156, 98);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(0, 40);
  ctx.moveTo(-78, -9);
  ctx.lineTo(78, -9);
  ctx.stroke();

  // Hanging chalet lanterns & bench outside
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-115, -30, 8, 0, Math.PI * 2);
  ctx.arc(115, -30, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  void w;
  void h;
}

/**
 * Draws the Cozy Ski Chalet Restaurant Interior: stone fireplace, wooden ceiling beams,
 * pendant lanterns, propped snowboards, steaming hot cocoa mugs & sitting athletes!
 */
export function drawLodgeInteriorAndTables(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cam: CameraState,
  cx: number,
  cy: number,
  timeSec: number
): void {
  if (cam.lodgeBlend <= 0.08) return;

  ctx.save();
  ctx.globalAlpha = cam.lodgeBlend;

  // Perspective timber floor boards & ceiling beams inside cabin (z: 2220..3300)
  const floorY = getSlopeY(LODGE_ENTRY_Z) + 46;
  const ceilY = getSlopeY(LODGE_ENTRY_Z) - 185;

  // Subtle ambient warm hearth glow overlay
  const roomGlow = ctx.createRadialGradient(w * 0.24, h * 0.52, 20, w * 0.5, h * 0.5, w * 0.72);
  roomGlow.addColorStop(0, `rgba(251, 146, 60, ${(0.28 + Math.sin(timeSec * 8) * 0.03).toFixed(3)})`);
  roomGlow.addColorStop(1, 'rgba(18, 10, 6, 0.35)');
  ctx.fillStyle = roomGlow;
  ctx.fillRect(0, 0, w, h);

  // Projected Floor Planks & Ceiling Rafters
  for (let z = 2240; z <= 3280; z += 160) {
    if (z <= cam.pos.z + 25) continue;
    const fL = projectWorld({ x: -340, y: floorY, z }, cam, cx, cy);
    const fR = projectWorld({ x: 340, y: floorY, z }, cam, cx, cy);
    if (fL.visible && fR.visible) {
      ctx.strokeStyle = 'rgba(146, 84, 34, 0.45)';
      ctx.lineWidth = Math.max(1.5, fL.scale * 4);
      ctx.beginPath();
      ctx.moveTo(fL.x, fL.y);
      ctx.lineTo(fR.x, fR.y);
      ctx.stroke();
    }

    // Overhead Timber Rafters + Warm Hanging Edison Lamp
    const cL = projectWorld({ x: -340, y: ceilY, z }, cam, cx, cy);
    const cR = projectWorld({ x: 340, y: ceilY, z }, cam, cx, cy);
    const lamp = projectWorld({ x: 0, y: ceilY + 26, z }, cam, cx, cy);
    if (cL.visible && cR.visible) {
      ctx.strokeStyle = '#3c1e0c';
      ctx.lineWidth = Math.max(4, cL.scale * 16);
      ctx.beginPath();
      ctx.moveTo(cL.x, cL.y);
      ctx.lineTo(cR.x, cR.y);
      ctx.stroke();

      if (lamp.visible) {
        const lg = ctx.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, lamp.scale * 55);
        lg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        lg.addColorStop(0.35, 'rgba(251, 191, 36, 0.32)');
        lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, lamp.scale * 55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Crackling Stone Hearth Fireplace on left cabin wall (z = 2640)
  if (cam.pos.z < 2760) {
    const fp = projectWorld({ x: -235, y: floorY - 38, z: 2660 }, cam, cx, cy);
    if (fp.visible) {
      ctx.save();
      ctx.translate(fp.x, fp.y);
      ctx.scale(fp.scale * 1.4, fp.scale * 1.4);

      ctx.fillStyle = '#44403c';
      ctx.beginPath();
      ctx.roundRect(-55, -80, 110, 118, 6);
      ctx.fill();

      // Arch firebox + animated flames
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.roundRect(-34, -22, 68, 56, [28, 28, 4, 4]);
      ctx.fill();

      const flameJitter = Math.sin(timeSec * 12) * 5;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-22, 32);
      ctx.quadraticCurveTo(0, -18 + flameJitter, 22, 32);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-11, 32);
      ctx.quadraticCurveTo(0, 4 - flameJitter * 0.6, 11, 32);
      ctx.fill();

      ctx.restore();
    }
  }

  // Propped Snowboards along cabin log wall
  const boards = [
    { x: 220, z: 2560, c1: '#22d3ee', c2: '#0284c7' },
    { x: 238, z: 2610, c1: '#f472b6', c2: '#7c3aed' },
    { x: 252, z: 2880, c1: '#a3e635', c2: '#0f766e' },
  ];
  for (const b of boards) {
    if (b.z <= cam.pos.z + 40) continue;
    const bp = projectWorld({ x: b.x, y: floorY - 45, z: b.z }, cam, cx, cy);
    if (!bp.visible) continue;
    ctx.save();
    ctx.translate(bp.x, bp.y);
    ctx.scale(bp.scale * 1.25, bp.scale * 1.25);
    ctx.rotate(0.14);
    const bg = ctx.createLinearGradient(0, -45, 0, 45);
    bg.addColorStop(0, b.c1);
    bg.addColorStop(1, b.c2);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(-10, -48, 20, 96, 10);
    ctx.fill();
    ctx.restore();
  }

  // Cozy Wooden Restaurant Tables with Steaming Hot Chocolate & Chilling Snowboarders!
  const tables = [
    { x: -105, z: 2520, seatRight: true },
    { x: 112, z: 2820, seatRight: false },
    { x: -75, z: 3110, seatRight: true },
  ];
  for (let i = tables.length - 1; i >= 0; i--) {
    const tb = tables[i];
    if (tb.z <= cam.pos.z + 30) continue;
    const pt = projectWorld({ x: tb.x, y: floorY - 12, z: tb.z }, cam, cx, cy);
    if (!pt.visible) continue;
    drawCocoaTable(ctx, pt.x, pt.y, pt.scale * 1.28, timeSec + i, tb.seatRight);
  }

  ctx.restore();
  void DECK_WORLD_Z;
}

function drawCocoaTable(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  timeSec: number,
  seatRight: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Relaxed athlete stickman chatting by the table
  const sx = seatRight ? 54 : -54;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(sx, -34, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, -22);
  ctx.lineTo(sx, 6);
  ctx.stroke();

  // Warm Timber Table Top & Pedestal
  ctx.fillStyle = '#5c2d14';
  ctx.fillRect(-6, -4, 12, 34);
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.roundRect(-48, -12, 96, 12, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Steaming COR Pure Cocoa Mug
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(-14, -28, 18, 16, 3);
  ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-12, -26, 14, 4);

  // Rising steam curl
  ctx.strokeStyle = 'rgba(255, 245, 225, 0.55)';
  ctx.lineWidth = 2;
  const st = (timeSec * 0.9) % 1;
  ctx.beginPath();
  ctx.moveTo(-5, -31 - st * 12);
  ctx.quadraticCurveTo(2, -39 - st * 12, -4, -46 - st * 12);
  ctx.stroke();

  ctx.restore();
}

export function drawAtmosphericParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  particles: Particle[],
  cam: CameraState,
  cx: number,
  cy: number,
  dt: number,
  frozen: boolean
): void {
  const inside = cam.lodgeBlend > 0.5;
  for (const p of particles) {
    if (!frozen) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.z < cam.pos.z + 15) p.z = cam.pos.z + 1350;
      if (p.z > cam.pos.z + 1450) p.z = cam.pos.z + 30;
      if (p.y > cam.pos.y + 380) p.y = cam.pos.y - 340;
      if (p.y < cam.pos.y - 380) p.y = cam.pos.y + 340;
    }

    const pt = projectWorld({ x: p.x, y: p.y, z: p.z }, cam, cx, cy);
    if (!pt.visible || pt.x < -10 || pt.x > w + 10 || pt.y < -10 || pt.y > h + 10) continue;

    const r = Math.max(1, Math.min(5.5, p.size * pt.scale));
    if (inside) {
      // Warm glowing fireplace embers drifting inside cabin
      ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    }
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lerpColor(hex1: string, hex2: string, t: number): string {
  const c1 = parseInt(hex1.slice(1), 16);
  const c2 = parseInt(hex2.slice(1), 16);
  const r = Math.round(lerp((c1 >> 16) & 255, (c2 >> 16) & 255, t));
  const g = Math.round(lerp((c1 >> 8) & 255, (c2 >> 8) & 255, t));
  const b = Math.round(lerp(c1 & 255, c2 & 255, t));
  return `rgb(${r}, ${g}, ${b})`;
}
