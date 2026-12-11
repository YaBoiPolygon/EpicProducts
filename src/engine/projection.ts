export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  depth: number;
  visible: boolean;
}

export interface CameraState {
  pos: Vec3;
  yaw: number;
  pitch: number;
  roll: number;
  fov: number;
  lodgeBlend: number; // 0 = outside daylight, 1 = warm cozy interior
  sunsetBlend: number; // 0 = daylight/lodge, 1 = golden sunset deck
  windowFlash: number; // peaks at window breach t ~ 0.58
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates a point in 3D world space relative to the drone camera.
 */
export function projectWorld(
  world: Vec3,
  cam: CameraState,
  cx: number,
  cy: number
): ProjectedPoint {
  const dx = world.x - cam.pos.x;
  const dy = world.y - cam.pos.y;
  const dz = world.z - cam.pos.z;

  // Rotate by camera yaw (Y axis)
  const cosY = Math.cos(cam.yaw);
  const sinY = Math.sin(cam.yaw);
  const x1 = dx * cosY - dz * sinY;
  const z1 = dx * sinY + dz * cosY;

  // Rotate by camera pitch (X axis)
  const cosP = Math.cos(cam.pitch);
  const sinP = Math.sin(cam.pitch);
  const y2 = dy * cosP - z1 * sinP;
  const z2 = dy * sinP + z1 * cosP;

  // Rotate by camera roll (Z axis) for subtle drone banking
  const cosR = Math.cos(cam.roll);
  const sinR = Math.sin(cam.roll);
  const xr = x1 * cosR - y2 * sinR;
  const yr = x1 * sinR + y2 * cosR;

  if (z2 <= 18) {
    return { x: cx, y: cy, scale: 0, depth: z2, visible: false };
  }

  const scale = cam.fov / z2;
  return {
    x: cx + xr * scale,
    y: cy + yr * scale,
    scale,
    depth: z2,
    visible: true,
  };
}

/**
 * Slope centerline height along world Z so mountain trail feels steep and dynamic.
 */
export function getSlopeCenterX(z: number): number {
  return Math.sin(z * 0.0038) * 145 + Math.cos(z * 0.0017) * 55;
}

export function getSlopeY(z: number): number {
  // Steady downhill fall across outside slope (z: 0..2400), leveling out around the lodge
  const preLodge = clamp(z / 2150, 0, 1);
  const drop = z * 0.23 * (1 - preLodge * 0.28);
  const kickerBump =
    z > 1680 && z < 1940
      ? -Math.sin(((z - 1680) / 260) * Math.PI) * 78
      : 0;
  return 165 + drop + kickerBump;
}

export const LODGE_WORLD_Z = 2280;
export const LODGE_ENTRY_Z = 2120;
export const LODGE_EXIT_Z = 3350;
export const DECK_WORLD_Z = 3780;

/**
 * Evaluates full drone camera choreography from 0% (frozen hero air)
 * -> slope carve chase -> dive under roof-jumping rider & through window
 * -> glide between warm lodge restaurant tables -> sunset terrace deck.
 */
export function evaluateCamera(
  t: number,
  orbitX: number,
  orbitY: number,
  viewportW: number
): CameraState {
  const fov = viewportW < 640 ? 480 : 620;

  // World progression Z of camera
  let camZ: number;
  if (t < 0.56) {
    // 0 -> ~1960 approaching lodge facade
    camZ = lerp(40, 1960, t / 0.56);
  } else if (t < 0.86) {
    // 1960 -> 3240 passing right through the chalet window and across tables
    camZ = lerp(1960, 3240, (t - 0.56) / 0.30);
  } else {
    // 3240 -> 3620 out the back sunset deck
    camZ = lerp(3240, 3580, (t - 0.86) / 0.14);
  }

  // Orbit yaw/pitch from mouse/drag (strongest during mid-air hero freeze and deck chill)
  const heroWeight = lerp(1.0, 0.55, smoothstep(0.05, 0.35, t));
  const yaw = orbitX * 0.36 * heroWeight + Math.sin(t * 9.5) * 0.085 * smoothstep(0.08, 0.45, t) * (1 - smoothstep(0.50, 0.62, t));

  // Camera position follows the curve + sweeps beneath rider at t~0.48
  const trailX = getSlopeCenterX(camZ + 180);
  const slopeGroundY = getSlopeY(camZ + 140);

  let camX = trailX * (1 - smoothstep(0.50, 0.62, t)) + orbitX * 135 * heroWeight;
  // Sweep sideways around rider on slope for authentic drone orbit
  const droneSideOrbit = Math.sin(t * Math.PI * 3.1) * 145 * smoothstep(0.06, 0.25, t) * (1 - smoothstep(0.45, 0.58, t));
  camX += droneSideOrbit;

  // Height choreography: hover high mid-air with rider at t=0 -> drop with slope -> dip low before window
  const midAirHover = (1 - smoothstep(0.0, 0.16, t)) * -155;
  const slopeChaseY = slopeGroundY - 120;
  const windowAlignY = getSlopeY(LODGE_ENTRY_Z) - 52;
  const lodgeFloorOffset = smoothstep(0.54, 0.63, t);

  let camY = lerp(slopeChaseY + midAirHover, windowAlignY, lodgeFloorOffset) + orbitY * 58;

  // Inside lodge: weave gently side to side past cozy tables (z 2300..3250)
  if (t > 0.60 && t < 0.88) {
    const insideRatio = (t - 0.60) / 0.28;
    camX = Math.sin(insideRatio * Math.PI * 2.1) * 95 + orbitX * 85;
    camY = windowAlignY - 12 + Math.sin(insideRatio * Math.PI * 3) * 8 + orbitY * 36;
  }

  // Subtle drone roll banking into turns
  const roll = -Math.cos(t * Math.PI * 3.1) * 0.045 * smoothstep(0.06, 0.3, t) * (1 - smoothstep(0.5, 0.62, t)) + orbitX * -0.025;
  const pitch = (t < 0.12 ? -0.06 : 0.045 * (1 - lodgeFloorOffset)) + orbitY * 0.08;

  // Atmospheric mood blends
  const enterLodge = smoothstep(0.555, 0.615, t);
  const leaveLodge = smoothstep(0.84, 0.90, t);
  const lodgeBlend = clamp(enterLodge * (1 - leaveLodge), 0, 1);
  const sunsetBlend = smoothstep(0.83, 0.94, t);

  // Crisp frost/amber window flash right as the drone passes z ~ LODGE_ENTRY_Z
  const windowDist = Math.abs(camZ - (LODGE_ENTRY_Z - 30));
  const windowFlash = clamp(1 - windowDist / 115, 0, 1);

  return {
    pos: { x: camX, y: camY, z: camZ },
    yaw,
    pitch,
    roll,
    fov,
    lodgeBlend,
    sunsetBlend,
    windowFlash,
  };
}
