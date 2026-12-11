import { PhotoStackLayer } from '../types';
import { CameraState, getSlopeCenterX, getSlopeY, lerp, projectWorld, smoothstep, Vec3 } from './projection';

export interface RiderPoseState {
  world: Vec3;
  boardAngle: number; // tilt in XY plane
  carveLean: number;
  pose: 'grab' | 'carve' | 'roofJump' | 'benchChill';
  visible: boolean;
}

/**
 * Future drop-in configuration if Pol replaces the stickman with multi-layer
 * transparent 2D PNG snapshots of himself stacked in Z depth.
 */
export const PHOTO_STACK_PRESET: PhotoStackLayer[] = [];

export function evaluateRiderPose(t: number, timeSec: number): RiderPoseState {
  // Freeze gently in mid-air during Hero snapshot (t < 0.04)
  if (t < 0.05) {
    const bob = Math.sin(timeSec * 1.9) * 5;
    return {
      world: { x: 88, y: -15 + bob, z: 335 },
      boardAngle: -0.44,
      carveLean: -0.18,
      pose: 'grab',
      visible: true,
    };
  }

  // From t = 0.05 -> 0.56: drop onto slope, carve down, then launch high over lodge roof!
  if (t <= 0.57) {
    const rideZ = lerp(335, 2240, (t - 0.05) / 0.52);
    const baseSlopeX = getSlopeCenterX(rideZ);
    const carveWave = Math.sin(t * 19.5) * 82 * smoothstep(0.08, 0.2, t) * (1 - smoothstep(0.41, 0.48, t));
    const rx = baseSlopeX + carveWave;
    const groundY = getSlopeY(rideZ);

    // Hero air arc smoothly connecting y=-15 down onto slope by t=0.14
    const dropArc = (1 - smoothstep(0.05, 0.14, t)) * -105;

    // Massive roof gap jump arc over the ski lodge (rideZ ~ 1820..2260, t ~ 0.43..0.57)
    const jumpPhase = smoothstep(0.41, 0.495, t) * (1 - smoothstep(0.495, 0.58, t));
    const roofLift = -jumpPhase * 235;

    const isJump = t > 0.42;
    const boardAngle = isJump
      ? -0.46 + (t - 0.42) * 1.9
      : Math.cos(t * 19.5) * 0.24 * smoothstep(0.1, 0.2, t);

    return {
      world: {
        x: rx,
        y: groundY + dropArc + roofLift - 48,
        z: rideZ,
      },
      boardAngle,
      carveLean: Math.cos(t * 19.5) * 0.22,
      pose: isJump ? 'roofJump' : t < 0.12 ? 'grab' : 'carve',
      visible: t < 0.565,
    };
  }

  // Reappears sitting on the sunset deck wooden bench at t >= 0.85!
  if (t >= 0.85) {
    return {
      world: { x: 165, y: getSlopeY(2120) - 22, z: 3890 },
      boardAngle: -1.12, // propped snowboard beside bench
      carveLean: 0,
      pose: 'benchChill',
      visible: true,
    };
  }

  return {
    world: { x: 0, y: 0, z: 0 },
    boardAngle: 0,
    carveLean: 0,
    pose: 'carve',
    visible: false,
  };
}

/**
 * Draws the stylized 3D-shaded glossy black Snowboarder Stickman
 * (knit beanie, mirrored iridescent goggles, flutter scarf, custom PTG board)
 * projected seamlessly into the 3D scene.
 */
export function drawStylizedRider(
  ctx: CanvasRenderingContext2D,
  rider: RiderPoseState,
  cam: CameraState,
  cx: number,
  cy: number,
  timeSec: number,
  photoLayers: HTMLImageElement[] = []
): void {
  if (!rider.visible) return;
  const proj = projectWorld(rider.world, cam, cx, cy);
  if (!proj.visible || proj.scale < 0.08) return;

  const s = proj.scale * 1.26;
  ctx.save();
  ctx.translate(proj.x, proj.y);
  ctx.scale(s, s);

  // Soft grounded shadow when carving on slope or sitting on bench
  if (rider.pose === 'carve') {
    ctx.fillStyle = 'rgba(15, 35, 70, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 52, 46, 10, rider.boardAngle * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional 2.5D stacked PNG photo mode when real layered frames are supplied
  if (photoLayers.length > 0) {
    photoLayers.forEach((img, idx) => {
      const layerShift = (idx - photoLayers.length / 2) * cam.yaw * 14;
      ctx.drawImage(img, -60 + layerShift, -85, 120, 170);
    });
    ctx.restore();
    return;
  }

  if (rider.pose === 'benchChill') {
    drawBenchRider(ctx, timeSec);
    ctx.restore();
    return;
  }

  // Flowing scarf behind rider
  const wave = Math.sin(timeSec * 6.5) * 7;
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 8.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -22);
  ctx.quadraticCurveTo(-30, -28 + wave, -56, -18 - wave * 0.6);
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -24 + wave * 0.35);
  ctx.lineTo(-42, -22 - wave * 0.25);
  ctx.stroke();

  ctx.rotate(rider.boardAngle);

  // Snowboard Deck ("POL TG // PORTFO" cyan-violet graphic deck)
  ctx.save();
  ctx.translate(0, 38);
  const boardGrad = ctx.createLinearGradient(-56, -8, 56, 8);
  boardGrad.addColorStop(0, '#0f172a');
  boardGrad.addColorStop(0.35, '#06b6d4');
  boardGrad.addColorStop(0.7, '#7c3aed');
  boardGrad.addColorStop(1, '#0f172a');

  ctx.fillStyle = boardGrad;
  ctx.beginPath();
  ctx.roundRect(-60, -9, 120, 18, 9);
  ctx.fill();

  // Crisp glossy rim highlight on snowboard edge
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Center deck emblem text
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 8.5px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('POL TG // 3D', 0, 0.5);
  ctx.restore();

  // Bindings + Boots
  drawLimbSegment(ctx, -18, 12, -24, 34, 9);
  drawLimbSegment(ctx, 16, 12, 24, 34, 9);
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-31, 27, 16, 11, 4);
  ctx.roundRect(16, 27, 16, 11, 4);
  ctx.fill();

  // Stylized glossy 3D shaded Torso
  drawLimbSegment(ctx, 0, -24, rider.carveLean * 18, 13, 15);

  // Arms: Indy/Method Grab vs Carving Balance
  if (rider.pose === 'grab' || rider.pose === 'roofJump') {
    // Left arm stretched high for style, right arm reaching down grabbing edge!
    drawLimbSegment(ctx, -6, -18, -42, -38, 9.5);
    drawLimbSegment(ctx, 6, -18, 22, 30, 9.5);
  } else {
    drawLimbSegment(ctx, -6, -18, -40, -10, 9.5);
    drawLimbSegment(ctx, 6, -18, 42, -16, 9.5);
  }

  // Glossy Sphere Head
  const headGrad = ctx.createRadialGradient(-5, -45, 3, 0, -40, 21);
  headGrad.addColorStop(0, '#475569');
  headGrad.addColorStop(0.55, '#1e293b');
  headGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, -40, 17.5, 0, Math.PI * 2);
  ctx.fill();

  // Cozy Knit Beanie
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(0, -44, 18.2, Math.PI * 1.05, -0.05);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(0, -64, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Mirrored Iridescent Ski Goggles
  const goggleGrad = ctx.createLinearGradient(-12, -45, 14, -35);
  goggleGrad.addColorStop(0, '#38bdf8');
  goggleGrad.addColorStop(0.5, '#f472b6');
  goggleGrad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = goggleGrad;
  ctx.beginPath();
  ctx.roundRect(-11, -46, 24, 11, 5);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Goggle reflection streak
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.roundRect(-7, -44, 9, 3, 2);
  ctx.fill();

  ctx.restore();
}

function drawLimbSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number
): void {
  const grad = ctx.createLinearGradient(x1 - width * 0.5, y1, x1 + width * 0.5, y2);
  grad.addColorStop(0, '#334155');
  grad.addColorStop(0.5, '#0f172a');
  grad.addColorStop(1, '#020617');
  ctx.strokeStyle = grad;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawBenchRider(ctx: CanvasRenderingContext2D, timeSec: number): void {
  // Timber deck bench under relaxed rider
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-48, 12, 96, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-38, 24, 8, 22);
  ctx.fillRect(30, 24, 8, 22);

  // Snowboard propped vertically next to rider
  ctx.save();
  ctx.translate(42, -8);
  ctx.rotate(0.18);
  const bg = ctx.createLinearGradient(0, -45, 0, 45);
  bg.addColorStop(0, '#06b6d4');
  bg.addColorStop(1, '#7c3aed');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(-9, -46, 18, 92, 9);
  ctx.fill();
  ctx.restore();

  // Sitting legs + torso
  drawLimbSegment(ctx, -10, 8, -14, 40, 9);
  drawLimbSegment(ctx, 8, 8, 12, 40, 9);
  drawLimbSegment(ctx, 0, -26, 0, 10, 14);

  // Waving right arm toward camera!
  const waveAngle = Math.sin(timeSec * 4.5) * 10;
  drawLimbSegment(ctx, -6, -20, -22, 6, 8.5);
  drawLimbSegment(ctx, 6, -20, 26, -42 + waveAngle, 8.5);

  // Head + Beanie + Goggles
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -42, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(0, -45, 16.5, Math.PI * 1.05, -0.05);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.roundRect(-10, -48, 20, 9, 4);
  ctx.fill();
}
