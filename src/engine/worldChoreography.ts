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

  // Chalet footprint pit: recessed safely to y=-0.45 so snow terrain never Z-fights oak cabin floorboards!
  if (z <= -47.2 && z >= -66.8 && Math.abs(x) <= 7.8) {
    return -0.45;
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
      pos: new THREE.Vector3(1.85, 14.85 + Math.sin(elapsed * 2.1) * 0.16, 10.6),
      rot: new THREE.Euler(0.16, -0.42, 0.34),
      pose: 'grab',
      visible: true,
    };
  }

  // 2. Drop in & Carve down mountain S-curve (t: 0.06 -> 0.34)
  if (t <= 0.34) {
    const u = (t - 0.06) / 0.28;
    const z = lerp(10.6, -29.0, u);
    const carveX =
      u < 0.72
        ? lerp(1.85, 0, smoothstep(0, 0.25, u)) + Math.sin(u * Math.PI * 2.6) * 2.6 * (1 - smoothstep(0.6, 0.75, u))
        : lerp(2.2, 5.4, (u - 0.72) / 0.28);
    const groundY = Math.max(0.05, getTerrainHeight(carveX, z));
    const airArc = (1 - smoothstep(0.06, 0.15, t)) * 3.1;
    const leanZ = Math.cos(u * Math.PI * 2.6) * -0.26 * (1 - smoothstep(0.65, 0.85, u));

    return {
      pos: new THREE.Vector3(carveX, groundY + airArc + 0.08, z),
      rot: new THREE.Euler(-0.22, Math.PI + leanZ * 0.8, leanZ),
      pose: t < 0.14 ? 'grab' : 'carve',
      visible: true,
    };
  }

  // 3. Pre-rotated Front View: Rider comes OFF chalet roof visible cleanly ABOVE roof & window at t=0.38..0.45,
  //    then flies right OVER camera top frame edge as camera dashes into window (t=0.47..0.52)!
  if (t < 0.52) {
    const u = (t - 0.34) / 0.18;
    const x = lerp(2.8, -0.2, smoothstep(0, 0.85, u));
    const z = lerp(-53.0, -31.5, u);
    // Arch cleanly in visible sky right above snowy roof crest before rising past upper camera edge on dash
    const roofPeakY = 6.35 + Math.sin(u * Math.PI * 0.88) * 0.75 + smoothstep(0.68, 1.0, u) * 4.4;

    return {
      pos: new THREE.Vector3(x, roofPeakY, z),
      rot: new THREE.Euler(0.38 + u * 0.65, 0.2, -0.26 + u * 0.38),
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
    // Act 1: Frozen mid-air hero beside centered "POL TG" frosted ice chrome letters
    const u = t / 0.08;
    pos.set(lerp(0.15, 0.6, u) + orbitX * 1.5, lerp(14.8, 14.0, u) + orbitY * 0.9, lerp(19.2, 16.2, u));
    lookAt.set(0.35 + orbitX * 0.45, lerp(15.0, 14.0, u) + orbitY * 0.35, 10.2);
    fov = 48;
  } else if (t < 0.25) {
    // Act 2: Downhill drone chase behind curving rider
    const u = (t - 0.08) / 0.17;
    const z = lerp(16.2, -17.0, u);
    const groundY = Math.max(0.1, getTerrainHeight(0, z));
    const orbitSide = Math.sin(u * Math.PI * 1.5) * 3.1;
    pos.set(orbitSide + orbitX * 1.3, groundY + 3.1 + orbitY * 0.8, z);
    lookAt.set(orbitSide * 0.25, groundY + 1.0, z - 8.5);
    fov = 50;
  } else if (t < 0.36) {
    // CRITICAL PRE-JUMP ORBIT ROTATION: swings ahead BEFORE jump so BOTH chalet window & overhead roof jump frame cleanly!
    const u = smoothstep(0.25, 0.36, t);
    const angle = lerp(0, Math.PI * 0.95, u);
    const radius = lerp(7.0, 6.2, u);
    const pivotZ = lerp(-24.5, -36.5, u);
    pos.set(
      Math.sin(angle) * radius * 0.8 + orbitX * 0.9,
      lerp(5.8, 2.3, u) + orbitY * 0.6,
      pivotZ + Math.cos(angle) * 4.5
    );
    lookAt.set(
      lerp(1.0, 0.0, u),
      lerp(2.4, 4.35, u),
      lerp(-29.0, -49.5, u)
    );
    fov = 55;
  } else if (t < 0.56) {
    // Act 3: Pre-rotated front view -> see BOTH glowing cabin window & rider launching overhead -> FOV SPEED-DASH THROUGH WINDOW!
    const u = (t - 0.36) / 0.20;
    const dashCurve = smoothstep(0.32, 0.92, u);
    const z = lerp(-29.8, -50.8, dashCurve);
    pos.set(
      lerp(0.4, 0.0, smoothstep(0, 0.65, u)) + orbitX * 0.65,
      lerp(2.15, 2.45, dashCurve) + orbitY * 0.4,
      z
    );
    lookAt.set(
      0,
      lerp(5.45, 2.2, smoothstep(0.22, 0.75, u)),
      lerp(-48.5, -60.5, u)
    );
    const speedPulse = Math.sin(clamp((u - 0.26) / 0.70, 0, 1) * Math.PI);
    fov = lerp(56, 50, smoothstep(0.5, 1.0, u)) + speedPulse * 18;
  } else if (t < 0.83) {
    // Act 4 (t~0.58): Workshop wall + drafting bench -> Act 5 (t~0.74): Oak dining tables + Steaming Hero Cocoa Mug!
    const u = (t - 0.56) / 0.27;
    const weaveX = lerp(0.95, 0.0, smoothstep(0.15, 0.7, u)) + Math.sin(u * Math.PI * 1.4) * 0.65;
    const z = lerp(-50.8, -59.6, u);
    const cupDip = Math.sin(smoothstep(0.45, 0.95, u) * Math.PI) * 0.48;
    pos.set(
      weaveX + orbitX * 0.7,
      2.36 - cupDip + orbitY * 0.32,
      z
    );
    lookAt.set(
      lerp(1.4, 0.0, smoothstep(0.25, 0.72, u)) + orbitX * 0.28,
      lerp(2.15, 1.85, u),
      lerp(-56.5, -64.5, u)
    );
    fov = 52;
  } else {
    // Act 6: Glide past steaming mug & zoom STRAIGHT INTO Back-Wall Framed Picture onto Sunset Lift Summit!
    const u = smoothstep(0.83, 0.97, t);
    const z = lerp(-59.6, -69.0, u);
    pos.set(
      lerp(0.0, -0.35, u) + orbitX * 0.8,
      lerp(2.1, 1.85, u) + orbitY * 0.4,
      z
    );
    lookAt.set(
      lerp(0.0, 0.95, smoothstep(0.35, 1.0, u)),
      lerp(2.45, 1.6, u),
      lerp(-65.8, -78.5, u)
    );
    fov = lerp(52, 46, u);
  }

  return {
    pos,
    lookAt,
    fov,
    skyProgress: t,
  };
}
