// Hood Barber 32 – Ein Tag an der Bahnhofstrasse 250 (Memphis Diorama, Hochformat)
// Alles ist eine deterministische Funktion von t. Ort, Zeitplan und Seitenvertrag (render, DUR, EV, TEXTS).
import * as THREE from 'three';
import { Diorama, W, H, FRAME, INK, flat, mesh, box, rng, ease, clamp01, lerp, setNight, setDusk, setWave, setHalftone, setLamps, signTex } from './memphis.js';
import { person, walk } from './people.js';

const dio = new Diorama(document.getElementById('gl'), document.getElementById('c').getContext('2d'));
const scene = dio.scene;
setHalftone(1);
const R = rng(32);
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const back = (x, s = 1.7) => { x = clamp01(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
// Squash & Spring: gestaucht → überschwingen → ruhig
const squash = (t, t0) => { const u = t - t0; if (u < 0 || u > 1.1) return 0; if (u < 0.22) return -Math.sin((u / 0.22) * Math.PI / 2) * 0.28; const v = (u - 0.22) / 0.88; return -0.28 * Math.cos(v * Math.PI * 2.5) * Math.exp(-v * 4); };

// ---------- Zeitplan (eine Quelle für Bild und Ton) ----------
const DUR = 20;
const T = { pole1: 1.25, sign: 3.0, lidUp: 5.6, lidBack: 6.4, rings: [6.9, 7.5, 8.1], call: [8.0, 8.7, 9.4], shot: 9.2, hush: 12.5, pole2: 13.1, lidIn: 14.2, lidDown: 15.0, close: 18.0 };
window.DUR = DUR;
window.EV = [
  { t: 0.0, type: 'open' },
  { t: T.pole1, type: 'ting' },
  { t: T.sign, type: 'flip' },
  { t: T.lidUp, type: 'lift' }, { t: T.lidBack, type: 'slide' },
  ...T.rings.map((t, i) => ({ t, type: 'light', i })),
  ...T.call.map((t, i) => ({ t, type: 'pop', i })),
  { t: T.shot, type: 'clack' },
  { t: 7.6, type: 'train' },
  { t: T.hush, type: 'hush' },
  { t: T.pole2, type: 'ting' },
  { t: T.lidIn, type: 'slide' }, { t: T.lidDown + 0.7, type: 'thump' },
  { t: T.close, type: 'close' },
];

// ---------- Paletten ----------
const C = { yellow: '#FFD234', pink: '#FF7EB3', sky: '#5CC8FF', mint: '#5EDFB0', lilac: '#B9A0FF', peach: '#FF9C6B', cobalt: '#2F5BFF', coral: '#FF5A5F', green: '#2FCB7A', white: '#FFFFFF', plum: '#4B3F7A', gold: '#FFC23D' };
const cache = new Map();
const M = (hex, o = {}) => { const k = hex + JSON.stringify(o); if (!cache.has(k)) cache.set(k, flat(hex, o)); return cache.get(k); };
const glass = () => M('#BFE4FF', { nightCol: '#FFD36E', zoneAware: true, shadow: false });

// ---------- Boden & Strasse ----------
mesh(new THREE.PlaneGeometry(220, 220).rotateX(-Math.PI / 2), M('#FFE4C4', { pat: 1, patCol: '#FFD4A8', patScale: 1.3 }), 0, 0, 0, scene).castShadow = false;
mesh(box(200, 0.06, 7), M('#9C92D6'), 0, 0, 10.5, scene).castShadow = false;                 // Bahnhofstrasse
for (let x = -96; x < 96; x += 5) mesh(box(2.2, 0.07, 0.35), M(C.white, { shadow: false }), x, 0, 10.5, scene).castShadow = false;
mesh(box(200, 0.12, 0.4), M(C.white), 0, 0, 6.8, scene);                                     // Randsteine
mesh(box(200, 0.12, 0.4), M(C.white), 0, 0, 14.2, scene);
mesh(box(200, 0.1, 4.6), M('#C7B9FF', { pat: 2, patCol: '#B4A3F7', patScale: 0.9 }), 0, 0, -15, scene).castShadow = false; // Gleis
[-15.7, -14.3].forEach((z) => mesh(box(200, 0.2, 0.18), M('#E9E4FF'), 0, 0.1, z, scene));
[[-20, -6, 9, 10], [20, -6, 10, 9], [-26, 20, 12, 6], [24, 21, 14, 6]].forEach(([x, z, w, d]) => mesh(box(w, 0.08, d), M(C.mint, { pat: 1, patCol: '#8FF0CC', patScale: 0.8 }), x, 0, z, scene).castShadow = false);

// ---------- Nachbarhäuser ----------
function house(x, z, w, d, h, col, roof) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  mesh(box(w + 0.4, 0.5, d + 0.4), M('#E8D5C0'), 0, 0, 0, g);
  mesh(box(w, h, d), M(col, { win: true, y0: 0.5, y1: h + 0.5, pat: 6, patCol: '#FFFFFF', patScale: 0.6, seed: x }), 0, 0.5, 0, g);
  [-1, 1].forEach((s) => [-1, 1].forEach((q) => mesh(box(0.22, h, 0.22), M(C.white), s * w / 2, 0.5, q * d / 2, g)));
  const rh = Math.min(w, d) * 0.42;
  [-1, 1].forEach((s) => {
    const m = mesh(new THREE.BoxGeometry(w + 0.8, 0.35, d / 2 / Math.cos(0.7) + 0.4), M(roof, { pat: 2, patCol: '#FFFFFF', patScale: 0.7 }), 0, h + 0.5 + rh / 2, s * d / 4, g);
    m.rotation.x = s * 0.7;
  });
  mesh(box(w + 0.9, 0.25, 0.3), M(C.white), 0, h + 0.5 + rh - 0.05, 0, g);
  mesh(box(1.4, 2.2, 0.2), M(C.plum), w * 0.25, 0.5, d / 2 + 0.05, g);
  const aw = mesh(box(2.2, 0.15, 1.1), M(C.yellow, { pat: 4, patCol: C.white, patScale: 0.4 }), w * 0.25, 2.9, d / 2 + 0.5, g);
  aw.rotation.x = 0.25;
  return g;
}
house(-17, 0, 9, 8, 7.4, C.peach, C.cobalt);
house(17.5, 0.5, 10, 8, 8.4, C.lilac, C.coral);
house(-31, 1, 8, 7, 6.6, C.sky, C.pink);
house(31, -1, 8, 7, 6.2, C.pink, C.green);

// ---------- Bäume (fünf Kronenformen) ----------
const trees = [];
function tree(x, z, kind, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.4, 8).translate(0, 1.2, 0), M('#B07A4E'), 0, 0, 0, g);
  const crown = new THREE.Group(); crown.position.y = 2.2; g.add(crown);
  const m = M(col), hi = M('#' + new THREE.Color(col).lerp(new THREE.Color('#FFFFFF'), 0.25).getHexString());
  if (kind === 0) { mesh(new THREE.SphereGeometry(1.7, 16, 12), m, 0, 1.5, 0, crown); mesh(new THREE.SphereGeometry(0.9, 12, 10), hi, -0.8, 2.1, 0.7, crown); }
  if (kind === 1) mesh(new THREE.ConeGeometry(1.6, 4.2, 12).translate(0, 2.1, 0), m, 0, 0, 0, crown);
  if (kind === 2) { const e = mesh(new THREE.SphereGeometry(1.4, 16, 12), m, 0, 1.9, 0, crown); e.scale.set(1, 1.45, 1); mesh(new THREE.SphereGeometry(0.7, 12, 10), hi, -0.6, 2.6, 0.6, crown); }
  if (kind === 3) [[0, 1.6, 0, 1.3], [-1.1, 1.2, 0.3, 1], [1.1, 1.3, -0.2, 1.05], [0.2, 2.5, 0.2, 0.9]].forEach(([a, b, c, r], k) => mesh(new THREE.SphereGeometry(r, 14, 10), k === 1 ? hi : m, a, b, c, crown));
  if (kind === 4) mesh(new THREE.CapsuleGeometry(0.9, 2.6, 6, 12).translate(0, 2.2, 0), m, 0, 0, 0, crown);
  trees.push({ crown, ph: R() * 6 });
}
[[-9.5, -9, 0, C.green], [-12, 5.2, 2, C.mint], [9.5, -9.5, 3, C.green], [12.5, 5, 1, '#2FB46C'], [-24, -8, 4, C.mint], [23, -9, 0, '#2FB46C'], [-36, 6, 3, C.green], [36, 6, 2, C.mint], [-6, -10.5, 1, C.green], [6, -11, 4, '#2FB46C']]
  .forEach(([x, z, k, c]) => tree(x, z, k, c));

// ---------- Hood Barber 32 ----------
const shop = new THREE.Group(); scene.add(shop);
const SW = 12, SD = 8, SH = 3.6;                        // Breite (x), Tiefe (z), Höhe
const wallM = M('#2E3FA8', { pat: 4, patCol: '#3B50C4', patScale: 0.5 });         // Samtvorhang-Streifen
mesh(box(SW + 0.6, 0.35, SD + 0.6), M('#E8D5C0'), 0, 0, -SD / 2 + 3, shop);
mesh(box(SW - 0.4, 0.06, SD - 0.4), M('#FFB27A', { pat: 6, patCol: '#F59A62', patScale: 0.45 }), 0, 0.35, -SD / 2 + 3, shop).castShadow = false; // Parkett
mesh(box(SW, SH, 0.3), wallM, 0, 0.35, -SD + 3 + 0.15, shop);
mesh(box(0.3, SH, SD), wallM, -SW / 2 + 0.15, 0.35, -SD / 2 + 3, shop);
mesh(box(0.3, SH, SD), wallM, SW / 2 - 0.15, 0.35, -SD / 2 + 3, shop);
const FZ = 2.85;                                        // Front
[[-6, -5.3], [-1.2, -0.7], [0.7, 1.2], [5.3, 6]].forEach(([a, b]) => mesh(box(b - a, SH, 0.3), wallM, (a + b) / 2, 0.35, FZ, shop));
mesh(box(SW, 0.75, 0.3), wallM, 0, 0.35, FZ, shop);
mesh(box(SW, 0.9, 0.3), M('#2B2E6E'), 0, 0.35 + SH - 0.9, FZ, shop);
[[-5.3, -1.2], [1.2, 5.3]].forEach(([a, b]) => {
  mesh(box(b - a, SH - 1.65, 0.12), glass(), (a + b) / 2, 1.1, FZ, shop);
  mesh(box(b - a, 0.12, 0.34), M(C.gold), (a + b) / 2, 1.04, FZ, shop);
});
mesh(box(1.4, 2.5, 0.12), glass(), 0, 0.35, FZ + 0.02, shop);
mesh(box(2.4, 0.25, 1.2), M('#E8D5C0'), 0, 0, FZ + 0.6, shop);
const signPivot = new THREE.Group(); signPivot.position.set(0, 0.35 + SH - 0.45, FZ + 0.2); shop.add(signPivot);
const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.9), new THREE.MeshBasicMaterial({ map: signTex('HOOD BARBER 32', '#2B2840', '#FFD36E', 1024, 144) }));
sign.position.set(0, 0, 0.02); signPivot.add(sign);
const poles = [-1, 1].map((x) => {
  const g = new THREE.Group(); g.position.set(x * 1.6, 1.0, FZ + 0.45); shop.add(g);
  const spin = new THREE.Group(); g.add(spin);
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 16).translate(0, 0.7, 0), M(C.white), 0, 0, 0, spin);
  [C.coral, C.cobalt].forEach((col, k) => {
    const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 6 + k * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * 0.205, i / 60 * 1.4, Math.sin(a) * 0.205)); }
    const tube = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.055, 6), M(col, { shadow: false }), 0, 0, 0, spin);
    tube.userData.noOutline = true;
  });
  mesh(new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(C.gold), 0, 1.4, 0, g);
  mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 16), M(C.gold), 0, -0.07, 0, g);
  return { g, spin };
});

// Innen: drei Stühle mit Ringleuchten und Spiegeln
const ringOn = M('#FFF1B8', { emit: true }), ringOff = M(C.gold);
const chairs = [], rings = [];
[-4.8, -2.6, -0.4].forEach((z) => {
  const g = new THREE.Group(); g.position.set(-4.3, 0.38, z); shop.add(g);
  mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.1, 18), M('#DDE1F0'), 0, 0, 0, g);
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 10), M('#DDE1F0'), 0, 0.1, 0, g);
  mesh(box(1.0, 0.3, 1.0), M(C.plum), 0, 0.5, 0, g);
  mesh(box(0.22, 1.2, 1.0), M(C.plum), -0.45, 0.7, 0, g);
  [-1, 1].forEach((s) => mesh(box(0.8, 0.14, 0.14), M(C.plum), 0.05, 0.95, s * 0.5, g));
  chairs.push(g);
  mesh(box(0.08, 1.6, 1.3), M('#CFEAFF'), -SW / 2 + 0.34, 1.3, z, shop);
  mesh(box(0.1, 1.75, 1.45), M(C.gold), -SW / 2 + 0.31, 1.22, z, shop);
  rings.push(mesh(new THREE.TorusGeometry(0.75, 0.09, 8, 36).rotateX(Math.PI / 2), ringOff, -4.3, 3.35, z, shop));
});
const seated = [], barbers = [];
chairs.forEach((c, i) => {
  if (i === 2) return;
  const p = person(c, { col: '#5A4E8C', hat: ['#3A2A20', '#1B1410'][i] });
  p.g.position.set(-0.05, 0.25, 0); p.g.scale.setScalar(0.9);
  p.legs.forEach((l) => { l.rotation.z = 1.45; });
  p.arms.forEach((a, k) => a.rotation.set(k ? -0.15 : 0.15, 0, 0.9));
  seated.push(p);
  const b = person(shop, { col: '#2B2840', hat: '#1B1410' });
  b.g.position.set(-4.3 + 0.55, 0.38, c.position.z + 1.05); b.g.rotation.y = Math.PI / 2 + 0.4; b.g.scale.setScalar(0.92);
  barbers.push(b);
});
// Lounge
const lounge = new THREE.Group(); lounge.position.set(3.0, 0.38, -4.0); shop.add(lounge);
mesh(box(3.8, 0.5, 1.2), M('#3A3560'), 0, 0, 0, lounge);
mesh(box(3.8, 0.9, 0.35), M('#3A3560', { pat: 1, patCol: '#4D4780', patScale: 0.25 }), 0, 0.3, -0.45, lounge);
[-1, 1].forEach((s) => mesh(box(0.35, 0.8, 1.2), M('#3A3560'), s * 1.9, 0, 0, lounge));
[-1.1, 1.0].forEach((x) => { const k = mesh(box(0.7, 0.6, 0.2), M(C.yellow), x, 0.55, -0.25, lounge); k.rotation.x = -0.25; });
mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 20), M(C.white), 0, 0.55, 1.4, lounge);
mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 8), M(C.gold), 0, 0, 1.4, lounge);
const cup = mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.18, 12), M(C.white), 0.15, 0.63, 1.35, lounge);
const sitter = person(lounge, { col: C.pink, hat: '#1B1410' });
sitter.g.position.set(-0.6, 0.3, 0.1); sitter.g.rotation.y = -Math.PI / 2; sitter.g.scale.setScalar(0.9);
sitter.legs.forEach((l) => { l.rotation.z = 1.45; });
// Billard
const pool = new THREE.Group(); pool.position.set(2.6, 0.38, -0.6); shop.add(pool);
mesh(box(3.2, 0.75, 1.8), M('#7A4E8A'), 0, 0, 0, pool);
mesh(box(2.9, 0.08, 1.5), M(C.mint, { pat: 1, patCol: '#7FE9C3', patScale: 0.3 }), 0, 0.75, 0, pool).castShadow = false;
[C.yellow, C.coral, C.cobalt, C.peach, C.pink].forEach((col, i) => mesh(new THREE.SphereGeometry(0.09, 12, 8), M(col), -0.8 - Math.floor(i / 2) * 0.16, 0.92, ((i % 2) - 0.5) * 0.2 + (i === 4 ? 0.1 : 0), pool));
const cueBall = mesh(new THREE.SphereGeometry(0.09, 12, 8), M(C.white), 0.8, 0.92, 0.1, pool);
const player = person(shop, { col: C.yellow, hat: '#1B1410' });
player.g.position.set(4.6, 0.38, -0.5); player.g.rotation.y = Math.PI; player.g.scale.setScalar(0.9);
// Empfang, Pflanze, Dampf
mesh(box(2.2, 1.1, 0.9), M(C.peach, { pat: 6, patCol: '#FFB98F', patScale: 0.3 }), 3.8, 0.38, 1.4, shop);
mesh(box(2.3, 0.08, 1.0), M(C.gold), 3.8, 1.48, 1.4, shop);
mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 12), M(C.coral), -5.2, 0.38, 2.2, shop);
mesh(new THREE.SphereGeometry(0.6, 12, 10), M(C.green), -5.2, 1.5, 2.2, shop);
const steam = Array.from({ length: 5 }, () => { const s = mesh(new THREE.SphereGeometry(0.08, 8, 6), M(C.white, { emit: true }), 0, 0, 0, shop); s.userData.noOutline = true; s.castShadow = false; return s; });

// Dach (Deckel)
const lid = new THREE.Group(); shop.add(lid);
mesh(box(SW + 0.5, 0.55, SD + 0.5), M(C.coral, { pat: 2, patCol: '#FF7C80', patScale: 0.7 }), 0, 0, -SD / 2 + 3, lid);
mesh(box(SW + 0.7, 0.3, 0.35), M(C.white), 0, 0.55, 3.2, lid);
mesh(box(SW + 0.7, 0.3, 0.35), M(C.white), 0, 0.55, -SD + 2.8, lid);
mesh(box(2.2, 0.7, 1.6), M(C.lilac), -3, 0.55, -2.5, lid);
mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 12), M(C.sky), 3.5, 0.55, -4.2, lid);
const LID_Y = 0.35 + SH;

// ---------- Strassenleben ----------
const lamps = [-9, 9].map((x) => {
  mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 8), M('#4B3F7A'), x, 0, 5.8, scene);
  mesh(new THREE.SphereGeometry(0.42, 12, 10), M('#FFD36E', { nightCol: '#FFD36E', zoneAware: true }), x, 4.6, 5.8, scene);
  return [x, 4.6, 5.8];
});
mesh(box(2.6, 0.5, 0.7), M(C.sky), -4, 0, 5.6, scene);
mesh(box(2.6, 0.8, 0.15), M(C.sky), -4, 0.5, 5.9, scene);
const cars = [[C.yellow, 9.2, 1, 0], [C.pink, 11.8, -1, 0.5], [C.sky, 9.2, 1, 0.62]].map(([col, z, dir, off]) => {
  const g = new THREE.Group(); scene.add(g);
  mesh(box(3.4, 1.0, 1.7), M(col), 0, 0.45, 0, g);
  mesh(box(1.9, 0.75, 1.5), M(C.white, { pat: 4, patCol: '#BFE4FF', patScale: 0.5 }), -0.2, 1.45, 0, g);
  [-1.1, 1.1].forEach((x) => [-0.85, 0.85].forEach((zz) => mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12).rotateX(Math.PI / 2), M('#2B2840'), x, 0.38, zz, g)));
  return { g, z, dir, off };
});
const train = new THREE.Group(); scene.add(train);
for (let k = 0; k < 3; k++) {
  mesh(box(9, 2.8, 2.8), M(k ? C.white : C.coral, { pat: 6, patCol: k ? '#FFD3D4' : '#FF8A8D', patScale: 0.5 }), k * 9.6, 0.35, -15, train);
  mesh(box(8.4, 0.9, 2.9), M(C.sky, { shadow: false }), k * 9.6, 1.7, -15, train);
}
const walkers = [
  { col: C.cobalt, hat: C.yellow, path: [[-30, 5.0], [-1.2, 5.0], [-0.2, 3.6]], t0: 0.6, dur: 8 },
  { col: C.coral, hat: '#1B1410', path: [[26, 4.6], [0.8, 4.6], [0.2, 3.6]], t0: 2.4, dur: 7.5 },
  { col: C.green, hat: C.pink, path: [[0, 3.6], [0, 4.8], [-28, 4.8]], t0: 9.5, dur: 8 },
  { col: C.lilac, hat: '#1B1410', path: [[-14, 5.4], [30, 5.4]], t0: 12.0, dur: 9 },
].map((w) => ({ ...w, p: person(scene, { col: w.col, hat: w.hat }) }));

// ---------- Kamera ----------
const TGT = new THREE.Vector3();
const keys = [   // t, Ziel x/y/z, Azimut, Polarwinkel, Abstand
  [0.0, 0, 1.2, 0, 0.55, 0.98, 88],
  [2.4, 0, 1.2, 0, 0.58, 0.98, 86],
  [6.0, -1.0, 1.0, -1.2, 0.66, 0.84, 44],
  [12.5, 1.0, 1.0, -1.2, 0.86, 0.82, 42],
  [16.5, 0.5, 1.6, -0.5, 0.98, 0.92, 80],
  [20.0, 0.5, 2.4, -0.5, 1.03, 0.82, 92],
];
function camAt(t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], u = ease(seg(t, a[0], b[0]));
  const v = a.map((x, k) => lerp(x, b[k], u));
  TGT.set(v[1], v[2], v[3]);
  const az = v[4], po = v[5], r = v[6];
  dio.cam.position.set(TGT.x + r * Math.sin(po) * Math.sin(az), TGT.y + r * Math.cos(po), TGT.z + r * Math.sin(po) * Math.cos(az));
  dio.cam.lookAt(TGT);
}
dio.cam.fov = 34;
dio.cam.setViewOffset(W, H, 0, H / 2 - FRAME.cy, W, H);   // Bildmitte in die Rahmenmitte
dio.cam.updateProjectionMatrix();

// ---------- Schrift ----------
const TITLE = 'Hood Barber 32';
const LINES2 = [[0.3, 'Bahnhofstrasse 250, Wetzikon'], [5.2, 'Ohne Termin. Einfach reinkommen.'], [9.6, 'Kaffee aufs Haus, Billard beim Warten.'], [14.2, 'Mo–Fr 9–19 · Sa 8:30–18']];
const LINES3 = [[0.3, '08:58'], [5.2, '12:30'], [14.2, '19:05']];
const pick = (list, t) => { let k = 0; for (let i = 0; i < list.length; i++) if (t >= list[i][0]) k = i; return k; };
function lineAlpha(list, t, k) {           // 0.4 s aus, 0.4 s ein
  const t0 = list[k][0], tn = k + 1 < list.length ? list[k + 1][0] : 1e9;
  return Math.min(k === 0 ? 1 : seg(t, t0, t0 + 0.4), 1 - seg(t, tn - 0.4, tn));
}
const typeAlpha = (t) => Math.min(seg(t, 0.3, 1.0), 1 - seg(t, T.close, T.close + 0.9));
const Y0 = FRAME.cy + FRAME.hh + 72;
function drawType(g, t) {
  const A = typeAlpha(t); if (A <= 0) return;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.globalAlpha = A;
  const mx = W / 2, my = Y0;
  g.fillStyle = '#FFC93C'; g.beginPath(); g.arc(mx - 38, my, 8, 0, 7); g.fill();
  g.fillStyle = '#FF7FAA'; g.beginPath(); g.moveTo(mx - 9, my + 7); g.lineTo(mx, my - 9); g.lineTo(mx + 9, my + 7); g.closePath(); g.fill();
  g.strokeStyle = '#2E5BE6'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx + 25, my); g.lineTo(mx + 31, my - 5.5); g.lineTo(mx + 38, my + 5.5); g.lineTo(mx + 45, my); g.stroke();
  g.fillStyle = '#2B2840'; g.font = '600 44px IT, sans-serif'; g.fillText(TITLE, mx, Y0 + 64);
  const k2 = pick(LINES2, t), k3 = pick(LINES3, t);
  g.globalAlpha = A * lineAlpha(LINES2, t, k2); g.fillStyle = '#6F6B88'; g.font = '400 31px IT, sans-serif'; g.fillText(LINES2[k2][1], mx, Y0 + 112);
  g.globalAlpha = A * lineAlpha(LINES3, t, k3); g.fillStyle = '#A9A6BC'; g.font = '400 26px PM, monospace'; g.fillText(LINES3[k3][1], mx, Y0 + 156);
  g.restore();
}

// Callouts: Pill mit Linie und Punkt
const callouts = [
  { text: 'Fade Cut · CHF 39', at: () => chairs[0].localToWorld(new THREE.Vector3(0, 1.9, 0)), dx: 170, dy: -190 },
  { text: 'Bart · CHF 26', at: () => chairs[1].localToWorld(new THREE.Vector3(0, 1.9, 0)), dx: 210, dy: -120 },
  { text: 'Kaffee · gratis', at: () => cup.localToWorld(new THREE.Vector3(0, 0.3, 0)), dx: -60, dy: -230 },
];
const calloutAlpha = (t, i) => Math.min(seg(t, T.call[i], T.call[i] + 0.35), 1 - seg(t, T.hush - 0.3, T.hush + 0.1));
const pillBox = (c, s) => {
  const p = c.at().project(dio.cam);
  const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
  return { x, y, bx: x + c.dx * s, by: y + c.dy * s };
};
function drawCallouts(g, t) {
  callouts.forEach((c, i) => {
    const a = calloutAlpha(t, i); if (a <= 0) return;
    const s = back(seg(t, T.call[i], T.call[i] + 0.5));
    const { x, y, bx, by } = pillBox(c, s);
    g.save(); g.globalAlpha = a;
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
    g.font = '600 30px IT, sans-serif';
    const w = g.measureText(c.text).width + 44, h = 54;
    g.translate(bx, by); g.scale(Math.max(s, 0.001), Math.max(s, 0.001));
    g.fillStyle = '#FFFCF6'; g.strokeStyle = INK; g.lineWidth = 3.5;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.stroke();
    g.fillStyle = '#2B2840'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.text, 0, 2);
    g.restore();
  });
}
window.TEXTS = (t) => {
  const out = [];
  if (typeAlpha(t) > 0.99) {
    out.push({ id: 'l1', text: TITLE, x0: 380, y0: Y0 + 24, x1: 700, y1: Y0 + 72 });
    const k2 = pick(LINES2, t), k3 = pick(LINES3, t);
    if (lineAlpha(LINES2, t, k2) > 0.99) out.push({ id: 'l2', text: LINES2[k2][1], x0: 160, y0: Y0 + 86, x1: 920, y1: Y0 + 122 });
    if (lineAlpha(LINES3, t, k3) > 0.99) out.push({ id: 'l3', text: LINES3[k3][1], x0: 470, y0: Y0 + 134, x1: 610, y1: Y0 + 164 });
  }
  callouts.forEach((c, i) => {
    if (calloutAlpha(t, i) < 0.99) return;
    const { bx, by } = pillBox(c, 1);
    out.push({ id: 'c' + i, text: c.text, x0: bx - 160, y0: by - 27, x1: bx + 160, y1: by + 27 });
  });
  return out;
};

// ---------- Ein Bild ----------
const _v = new THREE.Vector3();
function place(t) {
  // Tag → Dämmerung → Nacht; die Lichter gehen ringweise von der Pole aus an
  const nightU = ease(seg(t, T.pole2, T.pole2 + 2.0));
  setNight(0.8 * nightU);
  setDusk(Math.sin(Math.PI * seg(t, T.pole2, T.pole2 + 3.0)) * 0.7);
  setWave(t < T.pole2 ? 0 : (t - T.pole2) * 16, -1.6, FZ + 0.45);
  setLamps(nightU > 0.01 ? lamps.map(([x, y, z]) => [x, y, z, 3.4 * ease(seg(t, T.pole2 + 0.6, T.pole2 + 1.6))]) : []);

  poles.forEach((p, i) => {
    const sq = squash(t, T.pole1 + i * 0.08) + squash(t, T.pole2 + i * 0.08);
    p.g.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
    p.spin.rotation.y = -Math.max(0, t - T.pole1) * 2.2;
  });
  signPivot.rotation.x = -Math.PI / 2 * (1 - back(seg(t, T.sign, T.sign + 0.7)));
  const up = ease(seg(t, T.lidUp, T.lidUp + 0.8)) - ease(seg(t, T.lidDown, T.lidDown + 0.7));
  const away = ease(seg(t, T.lidBack, T.lidBack + 0.9)) - ease(seg(t, T.lidIn, T.lidIn + 0.8));
  lid.position.set(0, LID_Y + up * 3.2, -away * 18);
  lid.visible = away < 0.999;
  rings.forEach((r, i) => {
    r.material = t >= T.rings[i] ? ringOn : ringOff;
    const sq = squash(t, T.rings[i]);
    r.scale.set(1 - sq * 0.4, 1 + sq * 2, 1 - sq * 0.4);
  });
  chairs.forEach((c, i) => { c.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.12; });
  seated.forEach((p, i) => { p.head.position.y = 1.72 + Math.sin(t * 1.3 + i) * 0.03; });
  barbers.forEach((b, i) => {
    b.arms[0].rotation.set(0, 0, -1.1 + Math.sin(t * 5 + i) * 0.25);
    b.arms[1].rotation.set(0, 0, -0.6 + Math.sin(t * 2.5 + i) * 0.1);
    b.body.rotation.z = Math.sin(t * 1.1 + i) * 0.05;
  });
  sitter.head.position.y = 1.72 + Math.sin(t * 0.9) * 0.03;
  sitter.arms.forEach((a, k) => a.rotation.set(0, 0, 0.9 + (k ? Math.max(0, Math.sin(t * 0.8)) ** 4 * 0.6 : 0)));
  const roll = ease(seg(t, T.shot, T.shot + 1.4));
  cueBall.position.x = 0.8 - roll * 1.3;
  cueBall.rotation.z = (roll * 1.3) / 0.09;
  player.body.rotation.z = -0.35 + (t > T.shot - 0.6 && t < T.shot + 0.05 ? -Math.sin(seg(t, T.shot - 0.6, T.shot) * Math.PI) * 0.12 : 0);
  player.arms.forEach((a, k) => a.rotation.set(0, 0, -1.3 + (k ? 0 : Math.sin(Math.min(t, T.shot) * 3) * 0.15)));
  steam.forEach((s, i) => {
    const u = (t * 0.35 + i / steam.length) % 1;
    cup.getWorldPosition(_v);
    s.position.set(_v.x + Math.sin(u * 6 + i) * 0.1, _v.y + 0.2 + u * 1.2, _v.z);
    s.scale.setScalar(0.6 + u * 1.4);
    s.visible = u < 0.85 && t > 1;
  });
  trees.forEach((tr) => { tr.crown.rotation.z = Math.sin(t * 1.2 + tr.ph) * 0.04; tr.crown.rotation.x = Math.sin(t * 0.9 + tr.ph * 1.3) * 0.03; });
  cars.forEach((c) => {
    const u = (t / DUR + c.off) % 1;
    const x = c.dir * lerp(-70, 70, u);
    c.g.position.set(x, 0.06 + Math.abs(Math.sin(t * 9 + c.off * 10)) * 0.03, c.z);
    c.g.rotation.y = c.dir > 0 ? 0 : Math.PI;
  });
  train.position.x = lerp(-90, 70, ease(seg(t, 7.6, 13.4)));
  walkers.forEach((w) => {
    const u = seg(t, w.t0, w.t0 + w.dur);
    const vis = t >= w.t0 && u < 1;
    w.p.g.visible = vis; if (!vis) return;
    const pts = w.path, n = pts.length - 1;
    const lens = []; let L = 0; for (let i = 0; i < n; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); lens.push(d); L += d; }
    let s = ease(u) * L, i = 0; while (i < n - 1 && s > lens[i]) { s -= lens[i]; i++; }
    const a = pts[i], b = pts[i + 1], f = Math.min(1, s / lens[i]);
    walk(w.p, lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0]), t * 7 + w.t0);
  });
}

const grow = (t) => {           // Rahmen wächst auf / zieht sich zusammen
  const o = back(seg(t, 0, 1.4), 1.2), c = ease(seg(t, T.close, T.close + 1.6));
  return o * (1 - c) * 1500 + 1;
};

window.render = (t) => {
  place(t);
  camAt(t);
  dio.fitShadow(new THREE.Vector3(TGT.x, 0, TGT.z), 46);
  const g = dio.ctx;
  g.fillStyle = '#FFFCF6'; g.fillRect(0, 0, W, H);
  dio.render(t, Math.round(t * 30), { grow: grow(t) });
  drawCallouts(g, t);
  drawType(g, t);
};
document.fonts.ready.then(() => { window.render(0); window.READY = true; });
