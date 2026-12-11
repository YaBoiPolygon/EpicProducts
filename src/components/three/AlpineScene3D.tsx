import { ContactShadows, Environment, Float, Html, Lightformer, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { TRAIL_MILESTONES, VENTURES } from '../../data/portfolio';
import {
  clamp,
  evaluateCameraRig,
  evaluateRider,
  getTerrainHeight,
  lerp,
  smoothstep,
} from '../../engine/worldChoreography';
import { SnowAndEmbers3D } from './SnowAndEmbers3D';

useGLTF.preload('./models/snowboarder.glb');
useGLTF.preload('./models/chalet.glb');
useGLTF.preload('./models/alpine_props.glb');

interface AlpineScene3DProps {
  progressRef: React.MutableRefObject<number>;
  orbitRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollPhase: number;
  onSelectMilestone: (id: string) => void;
  onSelectVenture: (id: string) => void;
  onOpenWorkshop: () => void;
}

const PINE_COORDS: { x: number; z: number; scale: number }[] = [
  { x: -6.5, z: 10, scale: 1.05 },
  { x: 6.2, z: 7, scale: 1.15 },
  { x: -7.5, z: 2, scale: 0.95 },
  { x: 5.8, z: -3, scale: 1.25 },
  { x: -5.4, z: -8, scale: 1.1 },
  { x: 7.4, z: -13, scale: 1.0 },
  { x: -7.8, z: -18, scale: 1.3 },
  { x: 6.8, z: -23, scale: 1.1 },
  { x: -6.4, z: -29, scale: 1.2 },
  { x: -10.5, z: -43, scale: 1.35 },
  { x: 10.2, z: -44, scale: 1.3 },
  { x: -11.5, z: -53, scale: 1.4 },
  { x: 11.4, z: -55, scale: 1.25 },
  { x: -10.8, z: -72, scale: 1.2 },
  { x: 10.5, z: -73, scale: 1.15 },
];

const MOUNTAIN_PEAKS: { x: number; z: number; r: number; h: number }[] = [
  { x: -24, z: -16, r: 16, h: 24 },
  { x: 26, z: -22, r: 18, h: 26 },
  { x: -30, z: -64, r: 22, h: 28 },
  { x: 32, z: -68, r: 22, h: 27 },
  { x: -22, z: -112, r: 26, h: 32 },
  { x: 4, z: -118, r: 30, h: 36 },
  { x: 28, z: -114, r: 25, h: 30 },
];

function createIceTitleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createLinearGradient(80, 40, 1180, 320);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.45, '#e0f2fe');
  grad.addColorStop(0.75, '#ffffff');
  grad.addColorStop(1, '#bae6fd');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 172px "Syne", "Space Grotesk", system-ui, sans-serif';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = grad;
  ctx.fillText('POL TG', 640, 165, 1080);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 3.5;
  ctx.strokeText('POL TG', 640, 165, 1080);

  ctx.shadowBlur = 0;
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('3D ALPINE PORTFOLIO  //  @YABOIPOLYGON', 640, 305, 1120);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function AlpineScene3D({
  progressRef,
  orbitRef,
  scrollPhase,
  onSelectMilestone,
  onSelectVenture,
  onOpenWorkshop,
}: AlpineScene3DProps) {
  const { camera, scene, size } = useThree();

  // Load real compressed/compact binary .glb models via Drei
  const riderGltf = useGLTF('./models/snowboarder.glb');
  const chaletGltf = useGLTF('./models/chalet.glb');
  const propsGltf = useGLTF('./models/alpine_props.glb');

  const riderRef = useRef<THREE.Group>(null);
  const bgColorRef = useRef(new THREE.Color('#8ec5ed'));
  const hearthLightRef = useRef<THREE.PointLight>(null);
  const fireFlameRef = useRef<THREE.Mesh>(null);
  const steamGroupRef = useRef<THREE.Group>(null);
  const chair1Ref = useRef<THREE.Group>(null);
  const chair2Ref = useRef<THREE.Group>(null);
  const chair3Ref = useRef<THREE.Group>(null);
  const skyTextGroupRef = useRef<THREE.Group>(null);
  const windowTintRef = useRef<THREE.MeshPhysicalMaterial>(null);

  // Clone rider scene cleanly & locate articulated limb pivots
  const riderRig = useMemo(() => {
    const clone = riderGltf.scene.clone(true);
    return {
      root: clone,
      head: clone.getObjectByName('Head'),
      armL: clone.getObjectByName('ArmL'),
      armR: clone.getObjectByName('ArmR'),
      legL: clone.getObjectByName('LegL'),
      legR: clone.getObjectByName('LegR'),
      deck: clone.getObjectByName('SnowboardDeck'),
    };
  }, [riderGltf]);

  const chaletObj = useMemo(() => chaletGltf.scene.clone(true), [chaletGltf]);

  // Extract reusable snow pine & wooden deck bench templates from alpine_props.glb
  const { trees, benchObj } = useMemo(() => {
    const treeSrc = propsGltf.scene.getObjectByName('SnowPineTree');
    const benchSrc = propsGltf.scene.getObjectByName('SummitBench');
    const clonedTrees = PINE_COORDS.map((c) => {
      const tObj = treeSrc ? treeSrc.clone(true) : new THREE.Group();
      const y = getTerrainHeight(c.x, c.z);
      return { obj: tObj, pos: [c.x, y - 0.1, c.z] as [number, number, number], scale: c.scale };
    });
    return {
      trees: clonedTrees,
      benchObj: benchSrc ? benchSrc.clone(true) : new THREE.Group(),
    };
  }, [propsGltf]);

  // Deformed continuous snow terrain geometry
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(76, 102, 54, 72);
    geo.rotateX(-Math.PI / 2);
    // Shift center so Z spans +25 .. -77 cleanly
    geo.translate(0, 0, -26);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, getTerrainHeight(vx, vz));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const iceTitleTex = useMemo(() => createIceTitleTexture(), []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      iceTitleTex.dispose();
    };
  }, [terrainGeo, iceTitleTex]);

  useFrame((state) => {
    const p = progressRef.current;
    const ox = orbitRef.current.x;
    const oy = orbitRef.current.y;
    const tSec = state.clock.elapsedTime;

    // 1. Update Continuous 3D Camera Position, LookAt Target, and Dynamic Speed-Dash FOV (plus portrait mobile framing boost!)
    const camFrame = evaluateCameraRig(p, ox, oy);
    const isNarrow = size.width < 680;
    const aspectBoost = isNarrow ? 18 : 0;
    camera.position.lerp(camFrame.pos, 0.25);
    camera.lookAt(camFrame.lookAt);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = lerp(camera.fov, camFrame.fov + aspectBoost, 0.22);
      camera.updateProjectionMatrix();
    }

    // 2. Dynamic Sky Atmosphere Crossfade (Daylight -> Chalet Approach -> Warm Hearth -> Sunset Summit)
    const dayCol = new THREE.Color('#9bc9ee');
    const approachCol = new THREE.Color('#5a7ba8');
    const lodgeCol = new THREE.Color('#1d1109');
    const sunsetCol = new THREE.Color('#e08976');

    if (p < 0.38) {
      bgColorRef.current.lerpColors(dayCol, approachCol, smoothstep(0.18, 0.38, p));
    } else if (p < 0.56) {
      bgColorRef.current.lerpColors(approachCol, lodgeCol, smoothstep(0.45, 0.56, p));
    } else if (p < 0.85) {
      bgColorRef.current.copy(lodgeCol);
    } else {
      bgColorRef.current.lerpColors(lodgeCol, sunsetCol, smoothstep(0.84, 0.94, p));
    }

    scene.background = bgColorRef.current;
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(bgColorRef.current);
      // Keep foreground + cabin sharp & richly contrasted outdoors; open sunset horizon
      scene.fog.near = p > 0.54 && p < 0.86 ? 16 : 38;
      scene.fog.far = p > 0.54 && p < 0.86 ? 54 : p >= 0.86 ? 165 : 155;
    }

    // 3. Animate Articulated .glb Snowboarder Limbs & Position
    const riderFrame = evaluateRider(p, tSec);
    if (riderRef.current) {
      riderRef.current.visible = riderFrame.visible;
      riderRef.current.position.copy(riderFrame.pos);
      riderRef.current.rotation.copy(riderFrame.rot);

      if (riderRig.armL && riderRig.armR && riderRig.legL && riderRig.legR) {
        if (riderFrame.pose === 'grab' || riderFrame.pose === 'roofJump') {
          riderRig.armL.rotation.set(0.35, 0, 1.35);
          riderRig.armR.rotation.set(0.65, 0, -0.75);
          riderRig.legL.rotation.set(0.25, 0, 0.25);
          riderRig.legR.rotation.set(0.25, 0, -0.25);
        } else if (riderFrame.pose === 'benchWave') {
          riderRig.armL.rotation.set(0.2, 0, 0.3);
          riderRig.armR.rotation.set(-0.2, 0, -2.2 + Math.sin(tSec * 4.5) * 0.42);
          riderRig.legL.rotation.set(1.25, 0, 0.08);
          riderRig.legR.rotation.set(1.25, 0, -0.08);
        } else {
          // Carving balance
          const lean = Math.sin(tSec * 2.5) * 0.16;
          riderRig.armL.rotation.set(0, 0, 0.9 + lean);
          riderRig.armR.rotation.set(0, 0, -0.9 + lean);
          riderRig.legL.rotation.set(0.15, 0, 0.1);
          riderRig.legR.rotation.set(0.15, 0, -0.1);
        }
      }
    }

    // 4. Flickering Fireplace Glow & Flame Animation Inside Lodge
    if (hearthLightRef.current) {
      hearthLightRef.current.intensity = 16 + Math.sin(tSec * 14) * 2.8 + Math.cos(tSec * 23) * 1.5;
    }
    if (fireFlameRef.current) {
      fireFlameRef.current.scale.set(
        1 + Math.sin(tSec * 11) * 0.12,
        1 + Math.cos(tSec * 16) * 0.18,
        1
      );
    }

    // 5. Animated Steaming Hot Cocoa Curl Puffs Above Center Table Mug (z=-60.45)
    if (steamGroupRef.current) {
      steamGroupRef.current.children.forEach((child, idx) => {
        const cycle = (tSec * 0.55 + idx * 0.33) % 1;
        child.position.y = cycle * 1.15;
        child.position.x = Math.sin(cycle * Math.PI * 2 + idx) * 0.1;
        const s = 0.07 + cycle * 0.14;
        child.scale.set(s, s, s);
      });
    }

    // 6. Sunset Chairlift Chairs Moving Overhead Along Lift Cable (Z = -84)
    const updateChair = (ref: React.RefObject<THREE.Group>, offset: number) => {
      if (!ref.current) return;
      const u = ((tSec * 0.035 + offset) % 1);
      ref.current.position.x = lerp(-24, 24, u);
      ref.current.position.y = 4.6 + Math.sin(u * Math.PI) * -0.4;
    };
    updateChair(chair1Ref, 0.05);
    updateChair(chair2Ref, 0.38);
    updateChair(chair3Ref, 0.72);

    // 7. Gently clear window glass opacity right at window speed-dash entry (z ~ -48)
    if (windowTintRef.current) {
      windowTintRef.current.opacity = clamp(0.28 * (1 - smoothstep(0.47, 0.54, p)), 0, 0.28);
    }

    // 8. Hero Floating Title adaptive desktop (side-by-side) / portrait mobile (stacked cleanly above rider)
    if (skyTextGroupRef.current) {
      skyTextGroupRef.current.visible = p < 0.22;
      const isNarrowViewport = size.width < 680;
      skyTextGroupRef.current.scale.setScalar(isNarrowViewport ? 0.52 : 0.8);
      skyTextGroupRef.current.position.set(
        isNarrowViewport ? 0.15 : -2.15,
        isNarrowViewport ? 17.55 : 15.15,
        10.2
      );
    }
  });

  const showSlopePins = scrollPhase >= 0.12 && scrollPhase <= 0.34;
  const showWorkshopPins = scrollPhase >= 0.54 && scrollPhase <= 0.72;
  const showCocoaPins = scrollPhase >= 0.69 && scrollPhase <= 0.85;

  return (
    <>
      <color attach="background" args={['#9bc9ee']} />
      <fog attach="fog" args={['#9bc9ee', 38, 155]} />

      {/* Drei Offline-Safe Procedural Studio & Alpine Lighting Environment */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#fff7ed"
          scale={12}
          position={[8, 18, 12]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#bae6fd"
          scale={[24, 12, 1]}
          position={[0, 14, -20]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.0}
          color="#fb923c"
          scale={6}
          position={[-6, 3, -55]}
        />
      </Environment>

      {/* Main Outdoor Directional Sun + Sky Fill */}
      <hemisphereLight args={['#dbeafe', '#475569', 0.95]} />
      <directionalLight
        position={[18, 28, 16]}
        intensity={1.9}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Sunset Golden Rim Light illuminating bench & peaks */}
      <directionalLight position={[-14, 10, -92]} intensity={2.2} color="#fb923c" />

      {/* Crisp Continuous Snow Mountain Slope Terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial color="#f1f5f9" roughness={0.62} metalness={0.04} />
      </mesh>

      {/* Crisp Alpine Mountain Peak Ridges */}
      {MOUNTAIN_PEAKS.map((pk, idx) => (
        <group key={idx} position={[pk.x, pk.h * 0.4 - 2, pk.z]} rotation={[0, idx * 0.9, 0]}>
          <mesh>
            <coneGeometry args={[pk.r, pk.h, 14, 4]} />
            <meshStandardMaterial
              color={idx >= 4 ? '#f1f5f9' : '#94a3b8'}
              roughness={0.82}
              metalness={0.04}
              flatShading
            />
          </mesh>
          <mesh position={[0, pk.h * 0.25, 0]}>
            <coneGeometry args={[pk.r * 0.53, pk.h * 0.52, 14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.55} flatShading />
          </mesh>
        </group>
      ))}

      {/* Snow-Draped Pine Forest from alpine_props.glb */}
      {trees.map((tree, idx) => (
        <primitive
          key={idx}
          object={tree.obj}
          position={tree.pos}
          scale={tree.scale}
        />
      ))}

      {/* Hero Floating 3D Translucent Frosted-Ice Title ("POL TG") */}
      <group ref={skyTextGroupRef} position={[-2.15, 15.15, 10.2]}>
        <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.35}>
          <mesh>
            <planeGeometry args={[7.2, 2.15]} />
            <meshPhysicalMaterial
              map={iceTitleTex}
              transparent
              roughness={0.12}
              metalness={0.25}
              clearcoat={1}
              side={THREE.DoubleSide}
            />
          </mesh>
        </Float>
      </group>

      {/* Interactive Slope Milestones Anchored in 3D World */}
      {showSlopePins && (
        <>
          <group position={[-2.2, getTerrainHeight(-2.2, -11) + 1.4, -11]}>
            <Html center distanceFactor={14}>
              <button
                type="button"
                onClick={() => onSelectMilestone(TRAIL_MILESTONES[0].id)}
                className="pointer-events-auto rounded-full border border-white/80 bg-slate-950/75 px-3 py-1 font-mono text-[11px] font-bold text-amber-200 backdrop-blur-md shadow-lg hover:scale-105 transition whitespace-nowrap"
              >
                ✦ {TRAIL_MILESTONES[0].label}
              </button>
            </Html>
          </group>

          <group position={[2.6, getTerrainHeight(2.6, -20) + 1.4, -20]}>
            <Html center distanceFactor={14}>
              <button
                type="button"
                onClick={() => onSelectMilestone(TRAIL_MILESTONES[1].id)}
                className="pointer-events-auto rounded-full border border-white/80 bg-slate-950/75 px-3 py-1 font-mono text-[11px] font-bold text-sky-200 backdrop-blur-md shadow-lg hover:scale-105 transition whitespace-nowrap"
              >
                ✦ {TRAIL_MILESTONES[1].label}
              </button>
            </Html>
          </group>
        </>
      )}

      {/* Articulated 3D Snowboarder Stickman (.glb) */}
      <group ref={riderRef}>
        <primitive object={riderRig.root} scale={1.15} />
      </group>

      {/* Main Timber Ski Chalet Cabin & Cozy Interior (.glb) placed at Z = -48 */}
      <group position={[0, 0, -48]}>
        <primitive object={chaletObj} />

        {/* Subtle Glowing Front Window Glass Pane you physically dash right through */}
        <mesh position={[0, 2.65, 0.05]}>
          <planeGeometry args={[5.35, 3.3]} />
          <meshPhysicalMaterial
            ref={windowTintRef}
            color="#fef3c7"
            transparent
            opacity={0.25}
            roughness={0.08}
            metalness={0.1}
          />
        </mesh>

        {/* Interior Stone Hearth Fireplace Glow + Animated Flames (local z=-7.5 -> world -55.5) */}
        <pointLight
          ref={hearthLightRef}
          position={[-5.1, 1.4, -7.5]}
          color="#ff8c2b"
          intensity={16}
          distance={20}
          decay={1.8}
        />
        <mesh ref={fireFlameRef} position={[-5.7, 0.9, -7.5]}>
          <coneGeometry args={[0.38, 0.95, 8]} />
          <meshBasicMaterial color="#fb923c" />
        </mesh>

        {/* Warm Overhead Cabin Edison Chandelier Light */}
        <pointLight
          position={[0, 4.7, -10.5]}
          color="#fde68a"
          intensity={14}
          distance={22}
          decay={1.6}
        />

        {/* Animated Rising Steam Over Hero Oak Table & Steaming Cocoa Cup (local z=-12.6) */}
        <group ref={steamGroupRef} position={[0, 1.42, -12.45]}>
          {[0, 1, 2].map((idx) => (
            <mesh key={idx}>
              <sphereGeometry args={[1, 8, 8]} />
              <meshBasicMaterial color="#fff7ed" transparent opacity={0.38} depthWrite={false} />
            </mesh>
          ))}
        </group>

        {/* Interactive Workshop Drafting Plaque inside Chalet Right Wall */}
        {showWorkshopPins && (
          <group position={[3.8, 2.2, -6.2]}>
            <Html center distanceFactor={9}>
              <button
                type="button"
                onClick={onOpenWorkshop}
                className="pointer-events-auto rounded-2xl border border-amber-300/60 bg-[#1a110b]/85 px-4 py-2 font-mono text-xs font-bold text-amber-200 backdrop-blur-md shadow-2xl hover:bg-amber-300 hover:text-slate-950 transition whitespace-nowrap"
              >
                ✦ OPEN 12 WORKSHOP BUILDS
              </button>
            </Html>
          </group>
        )}

        {/* Interactive Venture Coasters Pinned Over Cozy Cocoa Dining Tables */}
        {showCocoaPins && (
          <>
            <group position={[-2.9, 1.65, -10.4]}>
              <Html center distanceFactor={9}>
                <button
                  type="button"
                  onClick={() => onSelectVenture(VENTURES[0].id)}
                  className="pointer-events-auto rounded-full border border-amber-200/70 bg-[#1c120b]/85 px-3 py-1 font-mono text-[10px] font-bold text-amber-200 hover:bg-amber-300 hover:text-slate-950 transition whitespace-nowrap"
                >
                  ☕ {VENTURES[0].title}
                </button>
              </Html>
            </group>
            <group position={[0, 1.9, -12.5]}>
              <Html center distanceFactor={8}>
                <button
                  type="button"
                  onClick={() => onSelectVenture(VENTURES[1].id)}
                  className="pointer-events-auto rounded-full border border-amber-200 bg-amber-300 px-3 py-1 font-mono text-[10px] font-bold text-slate-950 shadow-xl hover:scale-105 transition whitespace-nowrap"
                >
                  ☕ COR PURE COCOA
                </button>
              </Html>
            </group>
            <group position={[2.9, 1.65, -10.8]}>
              <Html center distanceFactor={9}>
                <button
                  type="button"
                  onClick={() => onSelectVenture(VENTURES[2].id)}
                  className="pointer-events-auto rounded-full border border-amber-200/70 bg-[#1c120b]/85 px-3 py-1 font-mono text-[10px] font-bold text-amber-200 hover:bg-amber-300 hover:text-slate-950 transition whitespace-nowrap"
                >
                  ✦ {VENTURES[2].title}
                </button>
              </Html>
            </group>
          </>
        )}
      </group>

      {/* Sunset Mountain Lift Summit Terrace (visible directly through Back Wall Framed Picture Aperture!) */}
      <group position={[0, 0, -74]}>
        {/* Timber Sunset Deck Platform */}
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <boxGeometry args={[18, 0.3, 14]} />
          <meshStandardMaterial color="#5c3a21" roughness={0.78} />
        </mesh>

        {/* Weathered Timber Guardrail Along Sunset Cliff Edge */}
        <mesh position={[0, 0.75, -6.8]}>
          <boxGeometry args={[17.8, 0.14, 0.14]} />
          <meshStandardMaterial color="#452814" roughness={0.8} />
        </mesh>

        {/* Wooden Deck Bench & Propped Snowboard from alpine_props.glb */}
        <primitive object={benchObj} position={[2.35, 0, -1.55]} rotation={[0, -0.28, 0]} />
        <mesh position={[0.9, 0.9, -1.6]} rotation={[0.14, -0.2, 0.22]}>
          <boxGeometry args={[0.36, 1.85, 0.05]} />
          <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.7} />
        </mesh>

        {/* Drei Studio Contact Shadows anchoring bench & interior tables (baked 1 frame for 60fps!) */}
        <ContactShadows
          position={[1.8, 0.06, -1.5]}
          opacity={0.45}
          scale={12}
          blur={2.2}
          far={4}
          frames={1}
        />

        {/* Animated Overhead Mountain Chairlift Cables & Moving Gondola Chairs */}
        <mesh position={[0, 5.4, -10.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 54, 6]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} />
        </mesh>
        {[chair1Ref, chair2Ref, chair3Ref].map((cRef, i) => (
          <group key={i} ref={cRef} position={[0, 4.6, -10.5]}>
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 1.1, 6]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, -0.08, 0]}>
              <boxGeometry args={[1.15, 0.45, 0.55]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Golden Sun Orb sitting low between distant snow peaks */}
        <mesh position={[-6.5, 5.2, -52]}>
          <sphereGeometry args={[4.2, 24, 24]} />
          <meshBasicMaterial color="#fde68a" />
        </mesh>
      </group>

      {/* GPU Snowfall Outside -> Warm Hearth Embers Inside -> Sunset Flakes */}
      <SnowAndEmbers3D progressRef={progressRef} />
    </>
  );
}
