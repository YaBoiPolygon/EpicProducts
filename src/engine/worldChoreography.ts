import * as THREE from 'three';

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / Math.max(0.0001, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Analytic heightfield along the continuous mountain -> chalet -> sunset summit route.
 * Cabin foundation sits cleanly at (x=0, y=0, z=-48..-66).
 * Beyond the back wall picture portal (z=-66) lies the open sunset summit deck at y=0.
 */
export function getTerrainHeight(x: number, z: number): number {
  // Outside upper mountain slope: z from +24 down to -38
  if (z > -40) {
    const tSlope = clamp((z + 36) / 56, 0, 1);
    const elevation = Math.pow(tSlope, 1.15) * 14.5;
    // Gentle valley half-pipe sides
    const bowl = Math.pow(Math.max(0, Math.abs(x) - 3.5) * 0.14, 1.55) * 2.2;
    return elevation + bowl;
  }

  // Chalet courtyard & cabin pad (-40 .. -67): level pad at y=0, snow hills along outer edges
  if (z >= -68) {
    const outerSide = Math.pow(Math.max(0, Math.abs(x) - 8.5) * 0.16, 1.5) * 2.4;
    return outerSide;
  }

  // Sunset ski lift deck & dropping horizon ridges (z < -68)
  const deckDrop = Math.max(0, (-79 - z) * 0.22);
  return -deckDrop * 0.15;
}

export interface RiderFrame {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  pose: 'grab' | 'carve' | 'roofJump' | 'benchWave';
  visible: boolean;
}

/**
 * Computes continuous 3D position + orientation of the snowboarder stickman.
 * Notice how during t=0.35..0.50 the rider launches from behind/above the chalet roof
 * straight toward & above the camera heading +Z before disappearing cleanly overhead!
 */
export function evaluateRider(t: number, elapsed: number): RiderFrame {
  // 1. Frozen Mid-Air Hero Jump (t < 0.06)
  if (t < 0.06) {
    return {
      pos: new THREE.Vector3(2.35, 14.8 + Math.sin(elapsed * 2.1) * 0.16, 10.8),
      rot: new THREE.Euler(0.18, -0.45, 0.36),
      pose: 'grab',
      visible: true,
    };
  }

  // 2. Drop in & Carve down mountain S-curve (t: 0.06 -> 0.34)
  if (t <= 0.34) {
    const u = (t - 0.06) / 0.28;
    const z = lerp(10.8, -29.0, u);
    // Rider carves S-turns, swinging right behind the cabin ridge near u~1
    const carveX =
      u < 0.72
        ? lerp(2.35, 0, smoothstep(0, 0.25, u)) + Math.sin(u * Math.PI * 2.6) * 2.8 * (1 - smoothstep(0.6, 0.75, u))
        : lerp(2.6, 6.2, (u - 0.72) / 0.28);
    const groundY = getTerrainHeight(carveX, z);
    const airArc = (1 - smoothstep(0.06, 0.15, t)) * 3.1;
    const leanZ = Math.cos(u * Math.PI * 2.6) * -0.26 * (1 - smoothstep(0.65, 0.85, u));

    return {
      pos: new THREE.Vector3(carveX, groundY + airArc + 0.08, z),
      rot: new THREE.Euler(-0.22, Math.PI + leanZ * 0.8, leanZ),
      pose: t < 0.14 ? 'grab' : 'carve',
      visible: true,
    };
  }

  // 3. Pre-rotated Front View: Rider comes OFF the chalet snowy roof heading +Z OVER camera & disappears!
  if (t < 0.51) {
    const u = (t - 0.34) / 0.17;
    // Rider approaches from upper back-right of chalet roof (-54) -> vaults roof ridge (-48) -> flies ABOVE camera (-34)
    const x = lerp(4.4, -0.35, smoothstep(0, 0.85, u));
    const z = lerp(-53.5, -34.0, u);
    // Parabolic high aerial arc clearing the cabin roof (~8.3m height) then rising past upper camera edge!
    const roofPeakY = 7.75 + Math.sin(u * Math.PI * 0.92) * 3.1 + smoothstep(0.68, 1.0, u) * 3.2;

    return {
      pos: new THREE.Vector3(x, roofPeakY, z),
      rot: new THREE.Euler(0.45 + u * 0.7, 0.25, -0.32 + u * 0.45),
      pose: 'roofJump',
      visible: true,
    };
  }

  // 4. Inside chalet (0.51..0.82): main rider has cleared the building & gone down back ridge;
  //    reappears chilling on the Sunset Lift Summit Bench from t >= 0.82 onward!
  if (t >= 0.82) {
    return {
      pos: new THREE.Vector3(2.35, 0.36, -75.4),
      rot: new THREE.Euler(0, -0.28, 0),
      pose: 'benchWave',
      visible: true,
    };
  }

  return {
    pos: new THREE.Vector3(0, -20, 0),
    rot: new THREE.Euler(),
    pose: 'carve',
    visible: false,
  };
}

export interface CameraFrame {
  pos: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  skyProgress: number; // 0=alpine day, 0.5=cabin warm, 1=sunset lift
}

/**
 * Evaluates unbroken continuous 3D camera rig spline + mouse orbit offsets:
 * - Rotates cleanly BEFORE the chalet roof jump (`t=0.25..0.35`) into a front-facing view of BOTH cabin window & roof jump
 * - FOV speed-dashes straight through the front window (`t=0.45..0.56`)
 * - Glides past oak dining tables & steaming cocoa mug (`t=0.58..0.82`)
 * - Zooms directly through the back-wall framed picture onto Sunset Lift Terrace (`t=0.83..1.00`)
 */
export function evaluateCameraRig(t: number, orbitX: number, orbitY: number): CameraFrame {
  const pos = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  let fov = 48;

  if (t < 0.08) {
    // Act 1: Frozen mid-air hero beside "POL TG" frosted ice chrome letters
    const u = t / 0.08;
    pos.set(lerp(0.2, 0.8, u) + orbitX * 1.6, lerp(14.6, 13.8, u) + orbitY * 0.9, lerp(18.0, 15.8, u));
    lookAt.set(0.2 + orbitX * 0.5, lerp(14.9, 13.8, u) + orbitY * 0.4, 10.6);
    fov = 48;
  } else if (t < 0.25) {
    // Act 2: Downhill drone chase behind curving rider
    const u = (t - 0.08) / 0.17;
    const z = lerp(15.8, -17.0, u);
    const groundY = getTerrainHeight(0, z);
    const orbitSide = Math.sin(u * Math.PI * 1.5) * 3.4;
    pos.set(orbitSide + orbitX * 1.4, groundY + 3.1 + orbitY * 0.8, z);
    lookAt.set(orbitSide * 0.25, groundY + 1.0, z - 8.5);
    fov = 50;
  } else if (t < 0.36) {
    // CRITICAL PRE-JUMP ORBIT ROTATION:
    // Camera swings ahead & around rider BEFORE the jump, turning cleanly to face -Z toward cabin window & roof!
    const u = smoothstep(0.25, 0.36, t);
    const angle = lerp(0, Math.PI * 0.95, u);
    const radius = lerp(7.0, 6.2, u);
    const pivotZ = lerp(-24.5, -39.5, u);
    pos.set(
      Math.sin(angle) * radius * 0.85 + orbitX * 0.9,
      lerp(5.8, 2.35, u) + orbitY * 0.6,
      pivotZ + Math.cos(angle) * 5.0
    );
    // Look smoothly shifts onto glowing chalet front window + cabin roof sky above!
    lookAt.set(
      lerp(1.2, 0.0, u),
      lerp(2.4, 3.35, u),
      lerp(-29.0, -49.5, u)
    );
    fov = 52;
  } else if (t < 0.56) {
    // Act 3: Pre-rotated front view -> rider jumps over roof toward/above camera -> CAMERA SPEED-DASHES THROUGH WINDOW!
    const u = (t - 0.36) / 0.20;
    const dashCurve = smoothstep(0.25, 0.88, u);
    const z = lerp(-34.8, -51.4, dashCurve);
    pos.set(
      lerp(0.6, 0.0, smoothstep(0, 0.65, u)) + orbitX * 0.7,
      lerp(2.25, 2.45, dashCurve) + orbitY * 0.45,
      z
    );
    lookAt.set(
      0,
      lerp(4.4, 2.25, smoothstep(0.05, 0.68, u)),
      lerp(-49.0, -61.0, u)
    );
    // True Speed Dash FOV surge rushing through window panes (48 -> 68 -> 52)!
    const speedPulse = Math.sin(clamp((u - 0.22) / 0.72, 0, 1) * Math.PI);
    fov = 50 + speedPulse * 18;
  } else if (t < 0.83) {
    // Act 4 & 5: Cozy Timber Hut Workshop -> Glide Between Tables Past Steaming Cocoa Mug!
    const u = (t - 0.56) / 0.27;
    const weaveX = Math.sin(u * Math.PI * 1.65) * 1.45;
    const z = lerp(-51.4, -61.8, u);
    // Gentle dip slightly closer to table height as passing Hero Cocoa Mug around u ~ 0.74
    const cupDip = Math.sin(smoothstep(0.45, 0.95, u) * Math.PI) * 0.55;
    pos.set(
      weaveX + orbitX * 0.75,
      2.32 - cupDip + orbitY * 0.35,
      z
    );
    lookAt.set(
      lerp(0.6, 0.0, smoothstep(0.3, 0.85, u)) + orbitX * 0.3,
      lerp(2.25, 2.35, u),
      lerp(-60.5, -66.5, u)
    );
    fov = 50;
  } else {
    // Act 6: Zoom STRAIGHT INTO Back-Wall Framed Picture -> Arrive at Sunset Chairlift Summit & Contact Panel!
    const u = smoothstep(0.83, 0.97, t);
    const z = lerp(-61.8, -69.2, u);
    pos.set(
      lerp(0.0, -0.35, u) + orbitX * 0.85,
      lerp(2.38, 1.85, u) + orbitY * 0.45,
      z
    );
    lookAt.set(
      lerp(0.0, 0.95, smoothstep(0.35, 1.0, u)),
      lerp(2.7, 1.6, u),
      lerp(-66.0, -78.5, u)
    );
    fov = lerp(50, 46, u);
  }

  return {
    pos,
    lookAt,
    fov,
    skyProgress: t,
  };
}
