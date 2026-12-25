// scene.js: "Hewan 10 Detik" (54.78 s, 1643 frames @ 30 fps)
// 100% pure Three.js + 16 AI-generated 2D textures (zero forma/GLB).
// Non-overlapping Z-up ground layering:
//   Sidewalks / plaza       : top z =  0.00
//   Interiors (class/kit)   : top z =  0.02
//   Asphalt main road       : top z = -0.04 (dashes at -0.026)
//   Park grass lawn         : top z = -0.06
import { createEngine, PI, THREE, b2t, lensFov } from './lib/engine.js';
import { createKit } from './lib/kit.js';
import { createAvatarKit, EXPR } from './lib/avatar.js';
import { actor, cameraCuts, createRipples } from './lib/anim.js';
import { createCrowd } from './lib/crowd.js';
import { createBuildings } from './lib/buildings.js';
import { createSky } from './lib/sky.js';
import { createCinematic } from './lib/cinematic.js';
import { createTown } from './lib/town.js';
import * as CT from './lib/codetex.js';

const E = createEngine({ sky: '#A4DAFF', ao: 0.72 });
const sky = createSky(E, {
  time: 'day', clouds: 20, size: [22, 46], seed: 31,
  sun: { dir: [-24, 66, 30], size: 2.6, color: '#FFF5D0', glow: 1.35 },
});
const { mat, box, panel } = createKit(E);
const AV = createAvatarKit(E);
const B = createBuildings(E);
const T = createTown(E, { mat, box, panel }, B);
const ripples = createRipples(E);

// ---------------------------------------------------------------- Materials
const mRoadAI = mat('roadAI', { map: 'textures/h10_road_asphalt.png', tile: 0.25, rough: 0.92 });
const mCobble = mat('cobble', { map: 'textures/sidewalk_cobble.png', tile: 0.55, rough: 0.85 });
const mGrass = mat('grass', { map: 'textures/park_grass.png', tile: 0.35, rough: 0.95 });
const mWallDapur = mat('wallDapur', { map: 'textures/h10_wall_dapur.png', tile: 0.65, rough: 0.35 });
const mWallKelas = mat('wallKelas', { map: 'textures/wall_classroom.png', tile: 0.5, rough: 0.88 });
const mFloorKelas = mat('floorKelas', { map: 'textures/floor_classroom_tile.png', tile: 0.65, rough: 0.5 });
const mWood = mat('wood', { map: 'textures/wood_warm_oak.png', tile: 0.65, rough: 0.68 });
const mCurb = mat('curb', { color: '#CEC7B8', rough: 0.85 });
const mDash = mat('dash', { color: '#FFE066', rough: 0.85 });
const mDark = mat('dark', { color: '#242329', rough: 0.78 });
const mMetal = mat('metal', { color: '#C4CCD4', rough: 0.3 });
const mWhite = mat('white', { color: '#F7F8FA', rough: 0.4 });
const mCream = mat('cream', { color: '#FFF2DC', rough: 0.65 });
// AI Animal fur/shell textures!
const mLionFur = mat('lionFur', { map: 'textures/h10_bulu_singa.png', tile: 1.0, rough: 0.85 });
const mOwlFur = mat('owlFur', { map: 'textures/h10_bulu_burunghantu.png', tile: 1.2, rough: 0.85 });
const mCatFur = mat('catFur', { map: 'textures/h10_bulu_kucing.png', tile: 1.2, rough: 0.85 });
const mSnailShell = mat('snailShell', { map: 'textures/h10_kulit_siput.png', tile: 1.5, rough: 0.4 });

// ---------------------------------------------------------------- Ground Layers
box('plaza_main', [31.0, 26.0, 0.2], [-10.5, 12.8, -0.10], mCobble, 0, false);        // top z=0.00, x in [-26, 5]
box('school_courtyard', [13.0, 8.2, 0.04], [-5.5, 7.6, -0.01], T.mats.pavingPlaza, 0, false); // top z=+0.01
box('sidewalk_south', [50.0, 10.5, 0.2], [0.0, -11.05, -0.10], mCobble, 0, false);    // top z=0.00
// Main road dark clean asphalt (top z=-0.04) with yellow dashed lane markings along X
const mAsphaltClean = mat('asphaltClean', { map: 'textures/road_asphalt.png', tile: 0.45, rough: 0.92 });
box('main_road', [56.0, 5.6, 0.2], [0.0, -3.0, -0.14], mAsphaltClean, 0, false);
box('curb_north', [44.0, 0.28, 0.08], [0.0, -0.14, -0.02], mCurb, 0.01, false);
box('curb_south', [50.0, 0.28, 0.08], [0.0, -5.86, -0.02], mCurb, 0.01, false);
for (let x = -24; x <= 24; x += 2.6) {
  box('ydash_' + x, [1.3, 0.16, 0.014], [x, -3.0, -0.032], mDash, 0, false);
}
// Expanded Green City Park on east (x in [5..24], y in [0..16], z = -0.06)
box('park_rescue', [19.5, 16.5, 0.2], [14.75, 8.25, -0.16], mGrass, 0, false);
// Stone garden pathway (top z = -0.045, cleanly above grass -0.06!)
box('park_path_main', [2.4, 9.2, 0.03], [14.5, 4.6, -0.06], T.mats.parkPath, 0, false);
box('park_path_side', [5.6, 2.2, 0.03], [11.8, 9.2, -0.06], T.mats.parkPath, 0, false);

// ---------------------------------------------------------------- Kawasan Sekolah SDN & Taman Kota Hijau
// Full 2-story Elementary School building behind the gate
T.shopBuilding({
  at: [-5.5, 12.6, 0], w: 12.0, d: 4.6, h: 6.2,
  frontMap: 'textures/town_school_facade.png', sideMap: 'textures/town_clocktower_stone.png',
  roofStyle: 'gable', roofMap: 'textures/town_roof_shingle_blue.png',
});
// Red-and-white flagpole in school courtyard
const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 6.2, 10), mMetal);
fPole.rotation.x = PI / 2; fPole.position.set(-1.0, 7.2, 3.1); fPole.castShadow = true; E.SET.add(fPole);
box('flag_red', [1.35, 0.04, 0.44], [-0.32, 7.2, 5.88], mat('flagR', { color: '#DC2626', rough: 0.65 }), 0);
box('flag_white', [1.35, 0.04, 0.44], [-0.32, 7.2, 5.44], mWhite, 0);

// West of school: Minimarket + vending machine
T.shopBuilding({
  at: [-16.0, 11.8, 0], w: 7.2, d: 4.0, h: 4.6,
  frontMap: 'textures/town_shop_minimarket.png', sideMap: 'textures/town_brick_red.png',
  roofStyle: 'flat',
});
T.vendingMachine({ at: [-12.2, 9.5, 0], rot: 0 });

// Park fountain + cozy sage-green houses along north edge of park
T.fountain({ at: [14.5, 9.2, -0.04], r: 1.85 });
T.shopBuilding({
  at: [13.5, 14.8, 0], w: 5.2, d: 3.8, h: 4.6,
  frontMap: 'textures/town_wood_siding.png', sideMap: 'textures/town_wood_siding.png',
  roofStyle: 'gable', roofMap: 'textures/town_roof_shingle_blue.png',
});
T.shopBuilding({
  at: [20.0, 14.5, 0], w: 5.0, d: 3.8, h: 4.6,
  frontMap: 'textures/town_wood_siding.png', sideMap: 'textures/town_wood_siding.png',
  roofStyle: 'gable', roofMap: 'textures/town_roof_shingle_blue.png',
});

// School gate pillars at [-6.8, 3.8] & [-3.2, 3.8]
box('gate_L', [0.65, 0.65, 3.0], [-6.8, 3.8, 1.5], mCream, 0.03);
box('gate_R', [0.65, 0.65, 3.0], [-3.2, 3.8, 1.5], mCream, 0.03);
box('gate_top', [4.6, 0.52, 0.58], [-5.0, 3.8, 3.15], mat('gateBlue', { color: '#2B6CB0', rough: 0.5 }), 0.02);
function makeGateSign() {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 128;
  const c = cv.getContext('2d');
  c.fillStyle = '#2B6CB0'; c.fillRect(0, 0, 640, 128);
  c.fillStyle = '#FFE047'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center';
  c.fillText('SDN KOTA HEWAN', 320, 84);
  return cv;
}
panel('gate_sign', makeGateSign(), [4.0, 0.5], [-5.0, 3.52, 3.15], 0, { glow: 0.25 });

// South across road: Warung, Bakery, Bus Stop
T.shopBuilding({ at: [-7.0, -9.4, 0], rot: PI, w: 5.6, d: 3.8, h: 4.8, frontMap: 'textures/town_shop_warung.png', sideMap: 'textures/town_brick_red.png', roofStyle: 'gable' });
T.shopBuilding({ at: [3.2, -9.4, 0], rot: PI, w: 5.6, d: 3.8, h: 5.2, frontMap: 'textures/town_shop_bakery.png', sideMap: 'textures/town_brick_red.png', roofStyle: 'flat' });
T.busStop({ at: [-12.5, -6.6, 0], rot: PI });

// Crosswalks, traffic light, park fences/benches/trees & skyline backdrop
T.zebraCross({ x: -5.0, y: -3.0, width: 2.6, roadW: 5.2, stripes: 6 });
T.zebraCross({ x: 10.5, y: -3.0, width: 2.5, roadW: 5.2, stripes: 6 });
T.trafficLight({ at: [-2.2, 0.3, 0], rot: 0, active: 'green' });
B.fence({ from: [16.2, 0.4], to: [23.6, 0.4], z: -0.06, h: 0.85, color: '#F4F1EA' });
B.bench({ at: [11.6, 6.2, -0.06], rot: PI / 2, color: '#8C5A33' });
B.bench({ at: [17.4, 6.2, -0.06], rot: -PI / 2, color: '#8C5A33' });
B.lamp({ at: [-4.5, 0.25, 0], h: 3.3 });
B.lamp({ at: [4.2, 0.25, 0], h: 3.3 });
B.tree({ at: [11.8, 10.8, -0.06], kind: 'round', h: 4.1, color: '#4E9440', seed: 11 });
B.tree({ at: [18.5, 8.8, -0.06], kind: 'pine', h: 4.4, color: '#2F6644', seed: 29 });
B.tree({ at: [17.2, 2.2, -0.06], kind: 'round', h: 3.6, color: '#5DA348', seed: 19 });
B.bush({ at: [10.6, 1.2, -0.06], r: 0.48, flowers: '#F6C744', seed: 23 });
B.bush({ at: [16.6, 4.8, -0.06], r: 0.52, flowers: '#FF7AA2', seed: 27 });
T.skylineBackdrop({ seed: 33, northY: 21.5, southY: -18.0 });

// ---------------------------------------------------------------- Zone B: Classroom (x = 38, y = 6, z = 0.02)
const CX = 38.0, CY = 6.0;
box('class_floor', [9.2, 7.8, 0.08], [CX, CY - 0.3, -0.02], mFloorKelas, 0, false);
box('class_back', [9.2, 0.24, 3.6], [CX, CY + 3.5, 1.82], mWallKelas, 0, false);
box('class_L', [0.24, 7.8, 3.6], [CX - 4.5, CY - 0.3, 1.82], mWallKelas, 0, false);
box('class_R', [0.24, 7.8, 3.6], [CX + 4.5, CY - 0.3, 1.82], mWallKelas, 0, false);
box('chalk', [4.4, 0.10, 1.8], [CX, CY + 3.34, 1.95], mat('chalkG', { color: '#1F4B3B', rough: 0.88 }), 0.02, false);
box('lectern', [0.85, 0.62, 1.05], [CX, CY + 2.0, 0.54], mWood, 0.02);
box('stud_desk', [1.2, 0.62, 0.06], [CX - 1.3, CY - 0.4, 0.74], mWood, 0.015);
box('stud_chair', [0.56, 0.48, 0.06], [CX - 1.3, CY - 0.86, 0.44], mat('chB', { color: '#4A89B8', rough: 0.55 }), 0.012);

// ---------------------------------------------------------------- Zone C: Bright Kitchen + Tall Fridge (x = -34, y = 6, z = 0.02)
const KX = -34.0, KY = 6.0;
box('kit_floor', [8.6, 7.2, 0.08], [KX, KY - 0.2, -0.02], mFloorKelas, 0, false);
box('kit_back', [8.6, 0.24, 3.8], [KX, KY + 3.2, 1.92], mWallDapur, 0, false);
box('kit_L', [0.24, 7.2, 3.8], [KX - 4.2, KY - 0.2, 1.92], mWallDapur, 0, false);
box('counter', [3.2, 0.82, 0.92], [KX - 1.2, KY + 2.55, 0.48], mat('cab', { color: '#74C0FC', rough: 0.45 }), 0.02);
box('counter_top', [3.3, 0.88, 0.06], [KX - 1.2, KY + 2.55, 0.97], mWhite, 0.015);
// Tall retro fridge (top at z = 2.02 -> cat sleeps comfortably on top!)
box('fridge_body', [1.15, 0.96, 2.00], [KX + 1.4, KY + 2.45, 1.02], mat('fridge', { color: '#E3F2FD', rough: 0.25 }), 0.05);
box('fridge_seam', [1.17, 0.03, 0.04], [KX + 1.4, KY + 1.97, 1.32], mMetal, 0);
box('fridge_handle1', [0.06, 0.09, 0.38], [KX + 0.95, KY + 1.92, 1.62], mMetal, 0.01);
box('fridge_handle2', [0.06, 0.09, 0.46], [KX + 0.95, KY + 1.92, 0.95], mMetal, 0.01);

// ---------------------------------------------------------------- Procedural Three.js Animals (Textured with AI Fur/Shell!)
// 1. Blocky Golden Lion (Satpam transform!)
const lion = new THREE.Group();
lion.name = 'lion';
E.SET.add(lion);
const mMane = mat('mane', { color: '#B05A1B', rough: 0.9 });
const addPart = (p, geo, m, loc) => { const x = new THREE.Mesh(geo, m); x.position.set(...loc); x.castShadow = true; x.receiveShadow = true; p.add(x); return x; };
addPart(lion, new THREE.BoxGeometry(0.95, 1.45, 0.72), mLionFur, [0, 0, 0.78]);
for (const [lx, ly] of [[-0.3, -0.5], [0.3, -0.5], [-0.3, 0.5], [0.3, 0.5]]) {
  addPart(lion, new THREE.BoxGeometry(0.24, 0.24, 0.5), mLionFur, [lx, ly, 0.25]);
}
const lionMane = addPart(lion, new THREE.BoxGeometry(1.12, 0.55, 1.08), mMane, [0, -0.78, 1.08]);
addPart(lion, new THREE.BoxGeometry(0.76, 0.52, 0.72), mLionFur, [0, -1.04, 1.06]);
addPart(lion, new THREE.BoxGeometry(0.28, 0.14, 0.18), mDark, [0, -1.32, 0.96]); // nose
for (const ex of [-0.19, 0.19]) addPart(lion, new THREE.BoxGeometry(0.11, 0.06, 0.11), mDark, [ex, -1.31, 1.18]);
addPart(lion, new THREE.BoxGeometry(0.12, 0.78, 0.12), mLionFur, [0, 0.95, 0.95]);
lion.visible = false;

// 2. Cute Blocky Owl (Guru transform — rotatable head!)
const owl = new THREE.Group();
owl.name = 'owl';
E.SET.add(owl);
addPart(owl, new THREE.BoxGeometry(0.72, 0.62, 0.85), mOwlFur, [0, 0, 0.52]);
const owlHead = new THREE.Group();
owlHead.position.set(0, 0, 1.05);
owl.add(owlHead);
addPart(owlHead, new THREE.BoxGeometry(0.78, 0.64, 0.60), mOwlFur, [0, 0, 0.20]);
for (const ex of [-0.18, 0.18]) {
  addPart(owlHead, new THREE.CylinderGeometry(0.14, 0.14, 0.08, 14), mat('owlEye', { color: '#FFE066', rough: 0.2, emit: 0.35 }), [ex, -0.32, 0.24]);
  addPart(owlHead, new THREE.CylinderGeometry(0.06, 0.06, 0.10, 12), mDark, [ex, -0.33, 0.24]);
}
const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 4), mat('beak', { color: '#FF922B', rough: 0.4 }));
beak.rotation.x = PI; beak.position.set(0, -0.38, 0.10); owlHead.add(beak);
owl.visible = false;

// 3. Sleeping Orange Tabby Cat on Fridge (Adik transform!)
const catFridge = new THREE.Group();
catFridge.position.set(KX + 1.4, KY + 2.42, 2.04);
E.SET.add(catFridge);
addPart(catFridge, new THREE.BoxGeometry(0.76, 0.56, 0.38), mCatFur, [0, 0, 0.19]);
addPart(catFridge, new THREE.BoxGeometry(0.46, 0.44, 0.36), mCatFur, [-0.28, -0.18, 0.32]);
for (const ex of [-0.42, -0.14]) {
  const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 4), mCatFur);
  ear.rotation.x = PI / 2; ear.position.set(ex, -0.18, 0.55); catFridge.add(ear);
}
addPart(catFridge, new THREE.BoxGeometry(0.55, 0.12, 0.12), mCatFur, [0.42, 0.12, 0.12]);

// 4. Tiny Cute Snail (Narator transform!)
const snail = new THREE.Group();
snail.name = 'snail';
E.SET.add(snail);
const mSnailBody = mat('snailBody', { color: '#F5E1B5', rough: 0.5 });
addPart(snail, new THREE.BoxGeometry(0.24, 0.62, 0.16), mSnailBody, [0, 0, 0.08]);
const shellMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 22), mSnailShell);
shellMesh.rotation.z = PI / 2; shellMesh.position.set(0, 0.08, 0.29); shellMesh.castShadow = true; snail.add(shellMesh);
for (const sx of [-0.07, 0.07]) {
  addPart(snail, new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8), mSnailBody, [sx, -0.28, 0.26]).rotation.x = PI * 0.42;
  addPart(snail, new THREE.SphereGeometry(0.04, 10, 8), mDark, [sx, -0.37, 0.35]);
}
snail.visible = false;

// 5. Chunky Toy Motorcycle (with Rider!)
const moto = new THREE.Group();
moto.name = 'motorcycle';
E.SET.add(moto);
const mMotoGreen = mat('motoGreen', { color: '#2F9E44', rough: 0.35 });
const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 22);
// Note: axle along Y so wheels face X -> moto drives along X cleanly!
const whF = new THREE.Mesh(wGeo, mDark); whF.position.set(0.85, 0, 0.42); whF.castShadow = true; moto.add(whF);
const whR = new THREE.Mesh(wGeo, mDark); whR.position.set(-0.85, 0, 0.42); whR.castShadow = true; moto.add(whR);
addPart(moto, new THREE.BoxGeometry(1.55, 0.46, 0.44), mMotoGreen, [0, 0, 0.72]);
addPart(moto, new THREE.BoxGeometry(0.58, 0.42, 0.14), mDark, [-0.15, 0, 0.98]); // seat
addPart(moto, new THREE.BoxGeometry(0.24, 0.72, 0.12), mMetal, [0.58, 0, 1.18]); // handlebars
const headLight = addPart(moto, new THREE.SphereGeometry(0.14, 14, 10), mat('hl', { color: '#FFF4A3', rough: 0.15, emit: 3.2 }), [0.88, 0, 0.95]);
const brakeLight = addPart(moto, new THREE.BoxGeometry(0.08, 0.24, 0.12), mat('bl', { color: '#FF3B30', rough: 0.2, emit: 2.5 }), [-0.82, 0, 0.92]);
moto.visible = false;

// ---------------------------------------------------------------- Cast (Using All 10 AI Character Textures!)
const pNarator = AV.buildAvatar('Narator', {
  skin: '#E6B28B', scale: 0.92,
  faces: CT.faceSheet({ eyes: 'wide', eyeSize: 1.05, brows: 'normal', blush: true }),
  hair: { color: '#3B2316', back: 'short', sides: 'short', fringe: 'spiky', top: 'messy', seed: 14 },
  outfit: { front: 'textures/h10_narator_front.png', back: CT.tshirt({ color: '#4B82B8', graphic: 'none' }), sleeve: CT.sleeve({ color: '#D93B32' }), leg: 'textures/h10_narator_leg.png' },
});
const pSatpam = AV.buildAvatar('Satpam', {
  skin: '#C88D63', scale: 1.15,
  faces: CT.faceSheet({ eyes: 'oval', brows: 'thick', mustache: 'handlebar' }),
  hair: { color: '#1B1512', back: 'short', sides: 'short', fringe: 'side', top: 'flat', seed: 21 },
  outfit: { front: 'textures/h10_satpam_front.png', back: CT.tshirt({ color: '#5D8DC4', graphic: 'none' }), sleeve: CT.sleeve({ color: '#5D8DC4' }), leg: 'textures/guru_leg.png' },
});
const pMaling = AV.buildAvatar('Maling', {
  skin: '#D69F78', scale: 1.08,
  faces: CT.faceSheet({ eyes: 'round', brows: 'thick' }),
  hair: { color: '#1D1818', back: 'short', sides: 'short', fringe: 'straight', top: 'flat', seed: 24 },
  outfit: { front: 'textures/h10_maling_front.png', back: CT.tshirt({ color: '#33363B', graphic: 'none' }), sleeve: CT.sleeve({ color: '#33363B' }), leg: 'textures/tukangsate_leg.png' },
});
const pGuru = AV.buildAvatar('PakGuru', {
  skin: '#D49A6A', scale: 1.14,
  faces: CT.faceSheet({ eyes: 'oval', brows: 'normal', glasses: 'square' }),
  hair: { color: '#261C16', back: 'short', sides: 'short', fringe: 'side', top: 'flat', seed: 30 },
  outfit: { front: 'textures/h10_guru_front.png', back: CT.tshirt({ color: '#6E7F47', graphic: 'none' }), sleeve: CT.sleeve({ color: '#6E7F47' }), leg: 'textures/guru_leg.png' },
});
const pAdik = AV.buildAvatar('Adik', {
  skin: '#ECC09D', scale: 0.72,
  faces: CT.faceSheet({ eyes: 'wide', eyeSize: 1.1, brows: 'normal', blush: true }),
  hair: { color: '#3A2316', back: 'short', sides: 'short', fringe: 'spiky', top: 'messy', seed: 33 },
  outfit: { front: 'textures/h10_adik_front.png', back: CT.tshirt({ color: '#A5D8FF', graphic: 'none' }), sleeve: CT.sleeve({ color: '#A5D8FF' }), leg: 'textures/h10_narator_leg.png' },
});
const pRider = AV.buildAvatar('Rider', {
  skin: '#DCA37A', scale: 1.12,
  faces: CT.faceSheet({ eyes: 'wide', brows: 'normal', blush: true }),
  hair: { color: '#231A16', back: 'short', sides: 'short', fringe: 'side', top: 'quiff', seed: 42 },
  outfit: { front: 'textures/h10_rider_front.png', back: CT.tshirt({ color: '#23282D', graphic: 'none' }), sleeve: CT.sleeve({ color: '#2F9E44' }), leg: 'textures/h10_rider_leg.png' },
});
const pWarga1 = AV.buildAvatar('Warga1', {
  skin: '#E0AC84', scale: 0.94,
  faces: CT.faceSheet({ eyes: 'wide', brows: 'normal', blush: true }),
  hair: { color: '#3B2316', back: 'shoulder', sides: 'short', fringe: 'curtain', top: 'flat', seed: 51 },
  outfit: { front: 'textures/h10_warga1_front.png', back: CT.tshirt({ color: '#C5B3E6', graphic: 'none' }), sleeve: CT.sleeve({ color: '#C5B3E6' }), leg: 'textures/h10_narator_leg.png' },
});
const pWarga2 = AV.buildAvatar('Warga2', {
  skin: '#D69B72', scale: 1.05,
  faces: CT.faceSheet({ eyes: 'round', brows: 'normal' }),
  hair: { color: '#2A1D15', back: 'short', sides: 'short', fringe: 'side', top: 'curly', seed: 52 },
  outfit: { front: 'textures/h10_warga2_front.png', back: CT.tshirt({ color: '#F08C3A', graphic: 'none' }), sleeve: CT.sleeve({ color: '#F08C3A' }), leg: 'textures/guru_leg.png' },
});

const crowd = createCrowd(E, AV, {
  count: 10, area: [-6.0, 1.4, 4.5, 6.2], seed: 41, minGap: 0.95,
  avoid: [[0, 2.2, 2.4], [-5.0, 3.8, 2.2], [11.0, 4.0, 4.0]],
});

// ---------------------------------------------------------------- Actor Animation
const nar = actor(pNarator);
const satpam = actor(pSatpam);
const maling = actor(pMaling);
const guru = actor(pGuru);
const adik = actor(pAdik);
const rider = actor(pRider);
const w1 = actor(pWarga1);
const w2 = actor(pWarga2);

function holdPose(A, f0, f1, loc, rot = [0, 0, 0]) {
  A.loc(f0, loc).loc(f1, loc).rot(f0, rot).rot(f1, rot);
}

// S01 (1..142): Intro square
holdPose(nar, 1, 142, [0.0, 2.2, 0], [0, 0, 0]);
nar.expr(1, EXPR.smile).pose(50, { armR: [-2.3, 0, 0.25], armL: [-2.2, 0, -0.25] }).expr(50, EXPR.laugh);
holdPose(w1, 1, 1643, [-2.2, 2.8, 0], [0, 0, 0.35]);
holdPose(w2, 1, 1643, [2.1, 2.9, 0], [0, 0, -0.35]);
w1.expr(1, EXPR.smile).expr(948, EXPR.laugh).pose(948, { armR: [-2.2, 0, 0.3] });
w2.expr(1, EXPR.smile).expr(948, EXPR.laugh).pose(948, { armL: [-2.2, 0, -0.3] });

// S02 (143..203) & S03 (204..247): Satpam turns into Lion, Maling sprints!
holdPose(satpam, 143, 179, [-5.0, 2.6, 0], [0, 0, 0]);
satpam.expr(143, EXPR.mischief).pose(143, { armR: [-2.1, 0, 0.25] });
maling.walk(180, 247, [-3.4, 2.2], [4.5, 2.2], { step: 4, amp: 0.72, z: 0 });
maling.expr(180, EXPR.scared);

// S04..S05 (248..378): Guru turns into Owl watching cheating student!
holdPose(guru, 248, 277, [CX, CY + 2.5, 0.02], [0, 0, 0]);
holdPose(nar, 248, 378, [CX - 1.3, CY - 0.86, 0.02], [0, 0, PI]);
nar.pose(248, { legL: [-PI / 2, 0, 0], legR: [-PI / 2, 0, 0] }).expr(248, EXPR.mischief).expr(352, EXPR.scared);

// S06 (379..486): Adik becomes cat sleeping on top of fridge
holdPose(adik, 379, 390, [KX + 1.4, KY + 1.2, 0.02], [0, 0, 0]);

// S07..S10 (487..873): Narator ready -> imagines Dragon/Tiger/Eagle -> panics -> thinks Snail!
holdPose(nar, 487, 873, [0.0, 2.2, 0], [0, 0, 0]);
nar.expr(487, EXPR.laugh).pose(487, { armL: [-2.4, 0, -0.3], armR: [-2.4, 0, 0.3] })
  .expr(566, EXPR.mischief).pose(566, { armR: [-2.5, 0, 0.35], armL: [-0.6, 0, -0.2] })
  .expr(688, EXPR.scared).pose(688, { armL: [-1.8, 0.3, -0.2], armR: [-1.8, -0.3, 0.2] })
  .expr(801, EXPR.surprised).pose(801, { armL: [-0.4, 0, -0.2], armR: [-1.2, 0, 0.15] });

// S11..S16: Narator IS snail in road! Transformed back at f=1347 on park grass!
holdPose(nar, 1347, 1643, [6.2, 2.4, -0.06], [0, 0, 0]);
nar.expr(1347, EXPR.smile).pose(1347, { armR: [-1.8, 0, 0.2] })
  .expr(1478, EXPR.laugh).pose(1478, { armL: [-2.4, 0, -0.3], armR: [-2.4, 0, 0.3] });

// Rider arrives on motorcycle (S13..S15), dismounts & carries snail to grass (S16..S19)!
holdPose(rider, 1232, 1346, [4.0, -0.6, 0], [0, 0, -0.2]);
rider.expr(1232, EXPR.smile).pose(1232, { armL: [-1.2, 0, -0.2], armR: [-1.2, 0, 0.2] });
holdPose(rider, 1347, 1643, [7.6, 2.6, -0.06], [0, 0, -0.35]);
rider.expr(1347, EXPR.laugh).pose(1347, { armL: [-2.2, 0, -0.25], armR: [-2.2, 0, 0.25] });

for (const A of [nar, satpam, maling, guru, adik, rider, w1, w2]) {
  A.build();
  if (A.build().loc) A.build().loc.mode = 'linear';
}

ripples.add(180, [-5.0, 2.6, 0.85], [PI / 2, 0, 0], 2.8, 18);
ripples.add(278, [CX, CY + 2.0, 1.3], [PI / 2, 0, 0], 2.5, 18);
ripples.add(874, [0.0, -2.8, 0.35], [PI / 2, 0, 0], 3.2, 22);
ripples.add(1205, [-0.5, -2.8, 0.6], [PI / 2, 0, 0], 3.6, 20);

// ---------------------------------------------------------------- Lights
E.lights.hemi('#B8DEFF', '#D9CBB5', 0.88);
E.lights.sun({ target: [0, 3, 1.2], euler: [52, 16, -26], intensity: 2.5, color: [1.0, 0.96, 0.88], size: 22, mapSize: 2048 });
E.lights.area([CX, CY - 1.0, 3.2], [CX, CY + 1.0, 1.0], 2.1, 8, 5, [1.0, 0.98, 0.94]);
E.lights.area([KX, KY - 1.0, 3.2], [KX, KY + 1.2, 1.2], 2.2, 7, 5, [1.0, 0.98, 0.92]);

// ---------------------------------------------------------------- Camera Cuts
const cam = cameraCuts(E, [
  { from: 1, keys: [[1, [-6.5, -9.2, 8.8, 0, 2.4, 1.2]], [142, [-0.6, -1.5, 1.7, 0, 2.2, 1.15]]], roll: [[1, -0.04], [142, 0.04]] },
  { from: 143, whipIn: 4, keys: [[143, [-4.8, -3.2, 1.75, -5.0, 2.6, 0.95]], [203, [-4.8, -2.5, 1.6, -5.0, 2.6, 0.95]]], roll: [[143, -0.05], [203, 0.05]] },
  { from: 204, keys: [[204, [-1.5, -3.8, 1.85, -1.5, 2.2, 1.1]], [247, [2.8, -3.5, 1.8, 3.0, 2.2, 1.1]]], roll: [[204, 0.06], [247, -0.05]] },
  { from: 248, whipIn: 4, keys: [[248, [CX + 0.5, CY - 1.8, 1.85, CX, CY + 2.2, 1.4]], [310, [CX, CY - 0.8, 1.75, CX, CY + 2.0, 1.4]]], roll: [[248, -0.05], [310, 0.05]] },
  { from: 311, keys: [[311, [CX - 0.55, CY - 3.6, 1.9, CX - 0.55, CY + 0.8, 1.25]], [378, [CX - 0.65, CY - 3.2, 1.82, CX - 0.65, CY + 0.6, 1.2]]], roll: [[311, 0.05], [378, -0.04]] },
  { from: 379, whipIn: 4, keys: [[379, [KX + 1.4, KY - 1.4, 1.8, KX + 1.4, KY + 2.4, 1.4]], [486, [KX + 1.4, KY - 0.4, 2.45, KX + 1.4, KY + 2.4, 2.15]]], roll: [[379, 0.02], [486, -0.02]] },
  { from: 487, whipIn: 4, keys: [[487, [0.0, -1.6, 1.5, 0.0, 2.2, 1.2]], [565, [0.0, -0.7, 1.32, 0.0, 2.2, 1.25]]], roll: [[487, -0.05], [565, 0.05]] },
  { from: 566, keys: [[566, [-1.4, -2.5, 1.75, 0.0, 2.2, 1.4]], [687, [1.4, -2.4, 1.75, 0.0, 2.2, 1.45]]], roll: [[566, 0.07], [630, -0.07], [687, 0.05]] },
  { from: 688, keys: [[688, [0.0, -0.9, 1.38, 0.0, 2.2, 1.22]], [800, [0.0, -0.1, 1.28, 0.0, 2.2, 1.25]]], roll: [[688, -0.11], [740, 0.11], [800, -0.08]] },
  { from: 801, keys: [[801, [0.0, -0.6, 1.32, 0.0, 2.2, 1.25]], [873, [0.0, -0.3, 1.28, 0.0, 2.2, 1.25]]], roll: [[801, 0.06], [873, -0.05]] },
  // Worm's-eye view of tiny snail in middle of asphalt road!
  { from: 874, whipIn: 4, keys: [[874, [0.3, -4.6, 0.58, 0.0, -2.8, 0.22]], [947, [0.2, -3.9, 0.38, 0.0, -2.8, 0.18]]], roll: [[874, -0.07], [947, 0.05]] },
  { from: 948, keys: [[948, [-2.4, -5.2, 1.25, 0.0, -1.6, 0.55]], [1062, [2.6, -5.0, 1.25, 0.0, -1.6, 0.55]]], roll: [[948, 0.04], [1062, -0.04]] },
  // Urgent low shot: motorcycle zooms toward tiny snail!
  { from: 1063, keys: [[1063, [1.6, -5.0, 0.72, -3.0, -2.8, 0.55]], [1127, [0.8, -4.5, 0.58, -0.9, -2.8, 0.45]]], roll: [[1063, -0.09], [1127, 0.08]] },
  { from: 1128, whipIn: 4, keys: [[1128, [-2.2, -1.4, 1.55, -2.2, 2.5, 1.15]], [1179, [-1.4, -1.0, 1.45, -2.2, 2.5, 1.15]]], roll: [[1128, 0.06], [1179, -0.06]] },
  { from: 1180, keys: [[1180, [0.4, -6.2, 1.12, -0.65, -2.8, 0.58]], [1231, [0.2, -5.8, 1.02, -0.55, -2.8, 0.55]]], roll: [[1180, 0.08], [1231, 0]] },
  { from: 1232, keys: [[1232, [1.2, -4.8, 1.55, 1.5, -1.2, 0.65]], [1346, [5.8, -2.2, 1.45, 5.8, 1.6, 0.65]]], roll: [[1232, 0], [1346, 0]] },
  { from: 1347, keys: [[1347, [6.4, -1.2, 1.48, 6.8, 2.5, 1.1]], [1477, [6.6, -0.4, 1.42, 6.8, 2.5, 1.15]]], roll: [[1347, 0.02], [1477, -0.02]] },
  { from: 1478, keys: [[1478, [5.8, -1.6, 1.55, 6.8, 2.5, 1.15]], [1538, [6.2, -2.1, 1.65, 6.8, 2.5, 1.15]]], roll: [[1478, -0.03], [1538, 0.03]] },
  { from: 1539, keys: [[1539, [6.4, -2.2, 1.75, 6.8, 2.5, 1.18]], [1643, [6.4, -3.5, 2.15, 6.8, 2.5, 1.25]]], roll: [[1539, 0.03], [1643, -0.02]] },
]);
E.setBlur((f) => (cam.whipping(f) ? 14 : null));

// ---------------------------------------------------------------- setFrame
function setFrame(f) {
  for (const A of [nar, satpam, maling, guru, adik, rider, w1, w2]) A.apply(f, AV);

  // Animal transforms!
  const isLion = f >= 180 && f <= 247;
  lion.visible = isLion || (f >= 1128 && f <= 1179);
  if (lion.visible) {
    lion.position.set(isLion ? -5.0 : -2.8, 2.6, 0);
    lion.rotation.z = isLion ? -0.25 : 0.3;
  }
  pSatpam.root.visible = (f >= 143 && f < 180);
  pMaling.root.visible = (f >= 180 && f <= 247);

  const isOwl = (f >= 278 && f <= 378) || (f >= 1128 && f <= 1179);
  owl.visible = isOwl;
  if (owl.visible) {
    if (f <= 378) {
      owl.position.set(CX, CY + 2.0, 1.07); // perched on lectern!
      owlHead.rotation.z = f >= 335 ? Math.sin((f - 335) * 0.25) * 1.1 : 0;
    } else {
      owl.position.set(-1.3, 2.6, 0);
      owlHead.rotation.z = 0.2;
    }
  }
  pGuru.root.visible = (f >= 248 && f < 278);

  catFridge.visible = (f >= 379 && f <= 486);
  pAdik.root.visible = (f >= 379 && f < 391);

  // Snail phase (f=874..1346)
  snail.visible = (f >= 874 && f <= 1346) || f >= 1478;
  if (f >= 874 && f < 1232) {
    snail.position.set(0.0, -2.8, -0.04); // middle of asphalt road!
    snail.rotation.z = 0;
  } else if (f >= 1232 && f <= 1346) {
    const t = Math.min(1, (f - 1232) / 90);
    snail.position.set(t * 5.6, -2.8 + t * 5.1, -0.04 + Math.sin(t * PI) * 1.15);
    snail.rotation.z = -PI * 0.35;
  } else if (f >= 1478) {
    snail.position.set(6.9, 1.4, -0.06);
    snail.rotation.z = 0.4;
  }

  // Narator human visibility (hidden while snail!)
  pNarator.root.visible = !(f >= 874 && f <= 1346);

  // Motorcycle zooming in S13 (f=1063..1231) and parked S16..S19
  moto.visible = (f >= 1063);
  if (f >= 1063 && f < 1180) {
    const t = (f - 1063) / 117;
    moto.position.set(-8.5 + t * 6.1, -2.8, -0.04);
    moto.rotation.z = 0;
  } else if (f >= 1180 && f < 1232) {
    const t = Math.min(1, (f - 1180) / 18);
    moto.position.set(-2.4 + t * 1.25, -2.8, -0.04);
    moto.rotation.z = Math.sin(t * PI) * 0.08;
  } else if (f >= 1232) {
    moto.position.set(-1.15, -2.8, -0.04);
    moto.rotation.z = 0;
  }
  pRider.root.visible = f >= 1063;
  if (f >= 1063 && f < 1232) {
    pRider.root.position.set(moto.position.x - 0.15, moto.position.y, 0.72);
    pRider.root.rotation.set(0, 0, -PI / 2);
  }

  crowd.apply(f);
  for (const m of crowd.people) m.P.root.visible = (f < 248 || (f >= 487 && f <= 1127));

  ripples.apply(f);
  cam(f);

  // Dynamic FOV punch + shake
  let mm = 36;
  if (f >= 566 && f <= 687) mm = 29;
  else if (f >= 688 && f <= 800) mm = 41;
  else if (f >= 1063 && f <= 1127) mm = 28;
  let shake = 0;
  if (f >= 180 && f < 196) shake = 0.032 * (1 - (f - 180) / 16);
  if (f >= 688 && f <= 800) shake = Math.max(shake, 0.022);
  if (f >= 1063 && f <= 1127) shake = Math.max(shake, 0.036);
  if (f >= 1180 && f < 1205) shake = Math.max(shake, 0.052 * (1 - (f - 1180) / 25));
  if (Math.abs(E.camera.fov - lensFov(mm)) > 0.01) {
    E.camera.fov = lensFov(mm);
    E.camera.updateProjectionMatrix();
  }
  const sx = shake * Math.sin(f * 3.9), sy = shake * Math.cos(f * 5.1), sz = shake * 0.8 * Math.sin(f * 4.4);
  if (sx || sy || sz) {
    E.camera.rotateX(sx); E.camera.rotateY(sy); E.camera.rotateZ(sz);
    E.camera.updateMatrixWorld(true);
  }
}

// ---------------------------------------------------------------- Comic Overlays
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const _v = new THREE.Vector3();
function projSet(x, y, z, W, H) {
  _v.copy(b2t(x, y, z)).project(E.camera);
  if (_v.z > 1 || _v.z < -1) return null;
  return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H };
}
function drawTimerRing(ctx, x, y, secsLeft) {
  const frac = clamp(secsLeft / 10, 0, 1);
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20, 22, 30, 0.72)'; ctx.beginPath(); ctx.arc(0, 0, 74, 0, PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 58, 0, PI * 2); ctx.stroke();
  ctx.strokeStyle = secsLeft <= 3 ? '#FF4D4F' : '#FFE047';
  ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 58, -PI / 2, -PI / 2 + frac * PI * 2); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 54px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(Math.ceil(secsLeft) + 's', 0, 4);
  ctx.restore();
}
function drawPill(ctx, x, y, text, bg = '#FFE047', fg = '#1E1A22', size = 48) {
  ctx.save(); ctx.font = `900 ${size}px sans-serif`;
  const w = ctx.measureText(text).width + 58;
  ctx.fillStyle = bg; ctx.strokeStyle = '#1E1A22'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(clamp(x, w / 2 + 20, 1060 - w / 2) - w / 2, clamp(y, 90, 1040) - 42, w, 84, 24);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, clamp(x, w / 2 + 20, 1060 - w / 2), clamp(y, 90, 1040) + 2);
  ctx.restore();
}
function drawPoof(ctx, x, y, t) {
  if (t <= 0 || t >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - t;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    const r = 40 + t * 145;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#D6E0EC'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 46 * (1 - t * 0.4), 0, PI * 2);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawSpeedLines(ctx, W, H, a = 0.65, color = '#FFFFFF') {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const ang = (i / 22) * PI * 2;
    ctx.lineWidth = 4 + (i % 3) * 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + Math.cos(ang) * 320, H * 0.48 + Math.sin(ang) * 320);
    ctx.lineTo(W * 0.5 + Math.cos(ang) * 980, H * 0.48 + Math.sin(ang) * 980);
    ctx.stroke();
  }
  ctx.restore();
}
function drawConfetti(ctx, W, H, f, f0, f1, count = 48, seed = 7) {
  if (f < f0 || f > f1) return;
  const cols = ['#FFE047', '#48CAE4', '#FF4D79', '#70E000', '#FF9F2E', '#C77DFF'];
  for (let i = 0; i < count; i++) {
    const r1 = ((i * 71 + seed * 37) % 100) / 100;
    const r2 = ((i * 47 + seed * 13) % 100) / 100;
    ctx.save(); ctx.translate(r1 * W + Math.sin((f - f0) * 0.1 + i) * 32, ((f - f0) * (9 + r2 * 9) + i * 26) % 1120);
    ctx.rotate(f * 0.08 + i); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-10, -6, 20, 12); ctx.restore();
  }
}

E.overlay((ctx, f, W, H) => {
  // 10-second timer ring on intro & snail phase!
  if (f >= 40 && f <= 140) drawTimerRing(ctx, 900, 210, 10 - ((f - 40) % 100) / 10);
  if (f >= 874 && f <= 1231) drawTimerRing(ctx, 900, 210, Math.max(0.5, 10 * (1 - (f - 874) / 360)));

  // Cartoon POOF clouds on transforms!
  if (f >= 178 && f <= 198) { const p = projSet(-5.0, 2.6, 1.0, W, H); if (p) drawPoof(ctx, p.x, p.y, (f - 178) / 20); }
  if (f >= 276 && f <= 296) { const p = projSet(CX, CY + 2.0, 1.3, W, H); if (p) drawPoof(ctx, p.x, p.y, (f - 276) / 20); }
  if (f >= 389 && f <= 409) { const p = projSet(KX + 1.4, KY + 2.4, 2.1, W, H); if (p) drawPoof(ctx, p.x, p.y, (f - 389) / 20); }
  if (f >= 872 && f <= 896) { const p = projSet(0.0, -2.8, 0.35, W, H); if (p) drawPoof(ctx, p.x, p.y, (f - 872) / 24); }

  // Owl catches cheater "!"
  if (f >= 340 && f <= 378) {
    const p = projSet(CX - 1.3, CY - 0.86, 1.75, W, H);
    if (p) drawPill(ctx, p.x, p.y - 70, '!', '#FF4D4F', '#FFFFFF', 56);
  }
  // Cat sleeping Zzz bubbles on fridge
  if (f >= 395 && f <= 486) {
    const p = projSet(KX + 1.4, KY + 2.4, 2.55, W, H);
    if (p) {
      for (let i = 0; i < 3; i++) {
        const t = ((f - 395 + i * 16) % 48) / 48;
        ctx.save(); ctx.globalAlpha = Math.sin(t * PI); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1E1A22'; ctx.lineWidth = 6;
        ctx.font = `900 ${46 + i * 10}px sans-serif`; ctx.textAlign = 'center';
        ctx.strokeText('Z', p.x + 55 + t * 80, clamp(p.y - t * 140, 80, 900));
        ctx.fillText('Z', p.x + 55 + t * 80, clamp(p.y - t * 140, 80, 900));
        ctx.restore();
      }
    }
  }
  // S08: Epic Dragon / Tiger / Giant Eagle sky pills
  if (f >= 572 && f <= 687) {
    drawPill(ctx, 250, 260, 'NAGA!', '#FF6B6B', '#FFFFFF', 46);
    if (f >= 605) drawPill(ctx, 820, 310, 'HARIMAU!', '#FF9F2E', '#1E1A22', 44);
    if (f >= 635) drawPill(ctx, 540, 175, 'ELANG!', '#48CAE4', '#1E1A22', 46);
  }
  // S09: Panic empty mind
  if (f >= 688 && f <= 800) {
    drawSpeedLines(ctx, W, H, 0.45, '#FFE066');
    drawPill(ctx, W * 0.5, 290, 'KOSONG!!', '#FFFFFF', '#E03131', 50);
  }
  // S10: Snail pop
  if (f >= 820 && f <= 873) {
    drawPill(ctx, W * 0.5, 290, 'SIPUT?!', '#FFD43B', '#1E1A22', 54);
  }
  // S13: Motorcycle incoming speed lines + "!"
  if (f >= 1063 && f <= 1127) {
    drawSpeedLines(ctx, W, H, 0.65, '#FFF066');
    drawPill(ctx, W * 0.5, 250, 'AWAS MOTOR!!', '#FF3B30', '#FFFFFF', 52);
  }
  // S15: Dramatic stop!
  if (f >= 1180 && f <= 1231) {
    drawPill(ctx, W * 0.5, 280, 'CIIT!! BERHENTI!', '#FFE047', '#1E1A22', 48);
  }
  // S19: Finale confetti + giant question
  if (f >= 1539 && f <= 1643) {
    drawConfetti(ctx, W, H, f, 1539, 1643, 54, 14);
    drawPill(ctx, W * 0.5, 280, 'KAMU MAU JADI APA?', '#FFE047', '#1E1A22', 44);
  }
});

const cine = createCinematic(E, {
  sky,
  avatars: [pNarator.root, pSatpam.root, pMaling.root, pGuru.root, pAdik.root, pRider.root, pWarga1.root, pWarga2.root],
});

E.start({
  first: 1, last: 1643, label: 'Hewan 10 Detik', setFrame,
  extra: { cineInfo: () => cine.info() },
});

const qaList = new URLSearchParams(location.search).get('qa');
if (qaList) {
  (async () => {
    await E.ready;
    for (const s of qaList.split(',')) {
      const f = Number(s);
      if (!f) continue;
      window.mp.setFrame(f);
      await window.mp.saveStill(f);
    }
    await fetch('/done', { method: 'POST', body: JSON.stringify({ qa: 'ok' }) });
  })();
}
