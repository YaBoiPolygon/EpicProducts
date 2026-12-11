import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Lightweight FileReader polyfill for Node ESM binary GLB export
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class NodeFileReader {
    onloadend = null;
    onload = null;
    onerror = null;
    result = null;
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          if (this.onloadend) this.onloadend({ target: this });
          if (this.onload) this.onload({ target: this });
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        if (this.onloadend) this.onloadend({ target: this });
      });
    }
  };
}

const outDir = path.resolve(process.cwd(), 'public', 'models');
fs.mkdirSync(outDir, { recursive: true });

function exportGlb(root, filename) {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      root,
      (result) => {
        const buf = Buffer.from(result);
        const dest = path.join(outDir, filename);
        fs.writeFileSync(dest, buf);
        console.log(`Generated ${filename}: ${(buf.byteLength / 1024).toFixed(1)} KB`);
        resolve(dest);
      },
      reject,
      { binary: true, onlyVisible: false }
    );
  });
}

function buildSnowboarderModel() {
  const root = new THREE.Group();
  root.name = 'SnowboarderRoot';

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: '#11161f',
    roughness: 0.22,
    metalness: 0.35,
  });

  const bootMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.45,
    metalness: 0.15,
  });

  const boardMat = new THREE.MeshStandardMaterial({
    color: '#0f172a',
    roughness: 0.18,
    metalness: 0.65,
  });

  const trimCyanMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    roughness: 0.25,
    metalness: 0.5,
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.48, 8, 18), obsidianMat);
  torso.name = 'Torso';
  torso.position.set(0, 0.92, 0);
  root.add(torso);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 22), obsidianMat);
  head.name = 'Head';
  head.position.set(0, 1.54, 0.02);
  root.add(head);

  // Sleek Mirror Ski Goggles wrapping front of sphere head
  const gogglesMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    roughness: 0.08,
    metalness: 0.9,
    emissive: '#0284c7',
    emissiveIntensity: 0.25,
  });
  const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.14), gogglesMat);
  goggles.name = 'SkiGoggles';
  goggles.position.set(0, 1.56, 0.24);
  root.add(goggles);

  // Articulated Shoulder Pivots
  const armL = new THREE.Group();
  armL.name = 'ArmL';
  armL.position.set(-0.24, 1.16, 0);
  const armLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.46, 6, 14), obsidianMat);
  armLMesh.position.set(-0.18, -0.14, 0.04);
  armLMesh.rotation.z = -0.68;
  armL.add(armLMesh);
  root.add(armL);

  const armR = new THREE.Group();
  armR.name = 'ArmR';
  armR.position.set(0.24, 1.16, 0);
  const armRMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.46, 6, 14), obsidianMat);
  armRMesh.position.set(0.18, -0.14, 0.04);
  armRMesh.rotation.z = 0.68;
  armR.add(armRMesh);
  root.add(armR);

  // Articulated Hip Pivots & Legs
  const legL = new THREE.Group();
  legL.name = 'LegL';
  legL.position.set(-0.14, 0.6, 0);
  const legLMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.46, 6, 14), obsidianMat);
  legLMesh.position.set(-0.12, -0.22, 0);
  legLMesh.rotation.z = -0.28;
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.28), bootMat);
  bootL.position.set(-0.22, -0.48, 0.04);
  legL.add(legLMesh, bootL);
  root.add(legL);

  const legR = new THREE.Group();
  legR.name = 'LegR';
  legR.position.set(0.14, 0.6, 0);
  const legRMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.46, 6, 14), obsidianMat);
  legRMesh.position.set(0.12, -0.22, 0);
  legRMesh.rotation.z = 0.28;
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.28), bootMat);
  bootR.position.set(0.22, -0.48, 0.04);
  legR.add(legRMesh, bootR);
  root.add(legR);

  // Sculpted Contoured Snowboard Deck with Curved Nose/Tail Tips
  const boardGroup = new THREE.Group();
  boardGroup.name = 'SnowboardDeck';
  boardGroup.position.set(0, 0.06, 0);

  const boardBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.045, 0.36), boardMat);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.045, 16), boardMat);
  nose.position.set(0.71, 0.03, 0);
  nose.rotation.z = 0.22;
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.045, 16), boardMat);
  tail.position.set(-0.71, 0.03, 0);
  tail.rotation.z = -0.22;

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.1), trimCyanMat);
  stripe.position.set(0, 0.002, 0);

  boardGroup.add(boardBase, nose, tail, stripe);
  root.add(boardGroup);

  return root;
}

function buildChaletModel() {
  const root = new THREE.Group();
  root.name = 'AlpineChaletRoot';

  const timberDark = new THREE.MeshStandardMaterial({ color: '#4a2c18', roughness: 0.82 });
  const timberWarm = new THREE.MeshStandardMaterial({ color: '#6b3e22', roughness: 0.72 });
  const plankFloorMat = new THREE.MeshStandardMaterial({ color: '#58331c', roughness: 0.65 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.55 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.35, metalness: 0.7 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.22 });
  const cocoaMat = new THREE.MeshStandardMaterial({ color: '#3f1d0b', roughness: 0.3 });
  const stickMat = new THREE.MeshStandardMaterial({ color: '#11161f', roughness: 0.24, metalness: 0.35 });

  // Cabin Exterior Dimensions: width=14 (-7..7), height=5.8, length=18 (z=0..-18 local)
  // Floor Slab
  const floor = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.35, 18.4), plankFloorMat);
  floor.name = 'CabinFloor';
  floor.position.set(0, -0.175, -9);
  root.add(floor);

  // Back Wall (z=-18) WITH PICTURE PORTAL APERTURE (x=-2.65..2.65, y=1.25..4.25) so zooming into the picture enters the sunset lift summit!
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(4.35, 6, 0.45), timberWarm);
  backLeft.position.set(-4.825, 3, -18);
  const backRight = new THREE.Mesh(new THREE.BoxGeometry(4.35, 6, 0.45), timberWarm);
  backRight.position.set(4.825, 3, -18);
  const backBottom = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.25, 0.45), timberWarm);
  backBottom.position.set(0, 0.625, -18);
  const backTop = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.75, 0.45), timberWarm);
  backTop.position.set(0, 5.125, -18);
  root.add(backLeft, backRight, backBottom, backTop);

  // Left & Right Log Cabin Walls
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6, 18), timberDark);
  leftWall.position.set(-7, 3, -9);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6, 18), timberDark);
  rightWall.position.set(7, 3, -9);
  root.add(leftWall, rightWall);

  // Front Wall (z=0) WITH WIDE OPEN CENTER FLY-THROUGH WINDOW (x=-2.7..+2.7, y=0.9..4.3)
  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(4.3, 6, 0.45), timberWarm);
  frontLeft.position.set(-4.85, 3, 0);
  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(4.3, 6, 0.45), timberWarm);
  frontRight.position.set(4.85, 3, 0);
  const frontBottom = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.0, 0.45), timberWarm);
  frontBottom.position.set(0, 0.5, 0);
  const frontTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.7, 0.45), timberWarm);
  frontTop.position.set(0, 5.15, 0);
  root.add(frontLeft, frontRight, frontBottom, frontTop);

  // Window Timber Frame & Cross Mullions (around fly-through opening!)
  const sillSnow = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.65), snowMat);
  sillSnow.position.set(0, 1.04, 0.1);
  root.add(sillSnow);

  // Pitched Gable Roof + Thick Snow Blanket
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.35, 19.6), timberDark);
  roofL.position.set(-3.7, 7.25, -9);
  roofL.rotation.z = 0.46;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.35, 19.6), timberDark);
  roofR.position.set(3.7, 7.25, -9);
  roofR.rotation.z = -0.46;
  const roofSnowL = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.34, 19.9), snowMat);
  roofSnowL.position.set(-3.7, 7.52, -9);
  roofSnowL.rotation.z = 0.46;
  const roofSnowR = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.34, 19.9), snowMat);
  roofSnowR.position.set(3.7, 7.52, -9);
  roofSnowR.rotation.z = -0.46;
  root.add(roofL, roofR, roofSnowL, roofSnowR);

  // Exposed Interior Timber Ceiling Rafter Beams
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.28, 0.32), timberDark);
    beam.position.set(0, 5.35, -3.2 - i * 3.8);
    root.add(beam);
  }

  // Exterior Stone Chimney on Right Roof Edge
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 1.5), stoneMat);
  chimney.position.set(-4.1, 7.9, -4.5);
  root.add(chimney);

  // Cozy Stone Hearth Fireplace Inside Left Wall (z = -7.5)
  const fpGroup = new THREE.Group();
  fpGroup.name = 'InteriorFireplace';
  fpGroup.position.set(-6.1, 0, -7.5);
  const fpBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.8, 3.0), stoneMat);
  fpBody.position.set(0, 2.4, 0);
  const fpHearth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 3.4), stoneMat);
  fpHearth.position.set(0.15, 0.15, 0);
  const fpOpening = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.35, 1.6), ironMat);
  fpOpening.position.set(0.42, 0.9, 0);
  fpGroup.add(fpBody, fpHearth, fpOpening);
  root.add(fpGroup);

  // Right Wall Architect Drafting Desk & Propped Snowboards (z = -6.5)
  const desk = new THREE.Group();
  desk.name = 'WorkshopDesk';
  desk.position.set(5.4, 0, -6.2);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 2.8), timberWarm);
  deskTop.position.set(0, 1.05, 0);
  deskTop.rotation.z = 0.2;
  const legA = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.14), timberDark);
  legA.position.set(0, 0.5, -1.1);
  const legB = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.14), timberDark);
  legB.position.set(0, 0.5, 1.1);
  desk.add(deskTop, legA, legB);
  root.add(desk);

  // Two Propped Snowboards on Wall
  for (let b = 0; b < 2; b++) {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.65, 0.05),
      b === 0 ? snowMat : ironMat
    );
    board.position.set(6.45, 0.85, -4.1 - b * 0.55);
    board.rotation.z = 0.18;
    root.add(board);
  }

  // Center-Forward Oak Restaurant Tables & Steaming Hero Cocoa Cup!
  const tablePositions = [
    { x: -2.9, z: -10.4, stick: true },
    { x: 2.9, z: -10.8, stick: true },
    { x: 0.0, z: -12.6, stick: false, heroCup: true }, // Center table + steaming mug right on flight path!
  ];

  tablePositions.forEach((tp, idx) => {
    const tGroup = new THREE.Group();
    tGroup.name = `LodgeTable_${idx}`;
    tGroup.position.set(tp.x, 0, tp.z);

    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.5), timberWarm);
    top.position.y = 0.88;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.85, 0.8), timberDark);
    base.position.y = 0.42;
    const benchL = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.42), timberDark);
    benchL.position.set(0, 0.46, 1.05);
    const benchR = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.42), timberDark);
    benchR.position.set(0, 0.46, -1.05);
    tGroup.add(top, base, benchL, benchR);

    // Hot Cocoa Mug on every table (extra hero scaled mug at tp.heroCup!)
    const cupScale = tp.heroCup ? 1.65 : 1.0;
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * cupScale, 0.09 * cupScale, 0.22 * cupScale, 16),
      ceramicMat
    );
    mug.name = tp.heroCup ? 'HeroCocoaMug' : `Mug_${idx}`;
    mug.position.set(tp.heroCup ? 0 : 0.3, 0.94 + 0.11 * cupScale, 0.15);
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095 * cupScale, 0.095 * cupScale, 0.04, 16),
      cocoaMat
    );
    liquid.position.set(mug.position.x, mug.position.y + 0.09 * cupScale, mug.position.z);
    tGroup.add(mug, liquid);

    // Chilling Stickman Guest Seated by Left/Right Tables
    if (tp.stick) {
      const guest = new THREE.Group();
      guest.position.set(tp.x < 0 ? -0.4 : 0.4, 0.48, 0.95);
      const gTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.36, 6, 12), stickMat);
      gTorso.position.y = 0.36;
      const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), stickMat);
      gHead.position.y = 0.82;
      guest.add(gTorso, gHead);
      tGroup.add(guest);
    }

    root.add(tGroup);
  });

  // Back Wall Carved Oak Picture Frame bordering the portal aperture (z=-17.75)
  const frameGroup = new THREE.Group();
  frameGroup.name = 'FramedSunsetPicture';
  frameGroup.position.set(0, 2.75, -17.75);
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.24, 0.34), timberDark);
  fTop.position.set(0, 1.55, 0);
  const fBot = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.24, 0.34), timberDark);
  fBot.position.set(0, -1.55, 0);
  const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.34, 0.34), timberDark);
  fLeft.position.set(-2.73, 0, 0);
  const fRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.34, 0.34), timberDark);
  fRight.position.set(2.73, 0, 0);
  frameGroup.add(fTop, fBot, fLeft, fRight);
  root.add(frameGroup);

  return root;
}

function buildPropsModel() {
  const root = new THREE.Group();
  root.name = 'AlpinePropsRoot';

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#452612', roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#1b4332', roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });

  // Snow-Draped Stylized Alpine Pine Tree
  const tree = new THREE.Group();
  tree.name = 'SnowPineTree';
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.1, 8), trunkMat);
  trunk.position.y = 0.55;
  tree.add(trunk);

  const cones = [
    { y: 1.85, r: 1.35, h: 1.8 },
    { y: 2.95, r: 1.05, h: 1.55 },
    { y: 3.9, r: 0.72, h: 1.3 },
  ];
  cones.forEach((c) => {
    const bough = new THREE.Mesh(new THREE.ConeGeometry(c.r, c.h, 10), pineMat);
    bough.position.y = c.y;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(c.r * 0.76, c.h * 0.52, 10), snowMat);
    cap.position.y = c.y + c.h * 0.26;
    tree.add(bough, cap);
  });
  root.add(tree);

  // Wooden Mountain Summit Bench
  const bench = new THREE.Group();
  bench.name = 'SummitBench';
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.68), trunkMat);
  seat.position.y = 0.52;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.58, 0.1), trunkMat);
  back.position.set(0, 0.92, -0.28);
  back.rotation.x = -0.14;
  const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.55), trunkMat);
  leg1.position.set(-0.82, 0.26, 0);
  const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.55), trunkMat);
  leg2.position.set(0.82, 0.26, 0);
  bench.add(seat, back, leg1, leg2);
  root.add(bench);

  return root;
}

await exportGlb(buildSnowboarderModel(), 'snowboarder.glb');
await exportGlb(buildChaletModel(), 'chalet.glb');
await exportGlb(buildPropsModel(), 'alpine_props.glb');
