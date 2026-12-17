/* Zwei 3D-Bühnen im Scheinwerfer:
   1. Löwenkopf in Gold (folgt der Maus bzw. dem Neigen des Handys, Kamera fährt beim Scrollen vorbei)
   2. Schere in Chrom (dreht sich und öffnet sich beim Scrollen)
   Liegt models/loewe.glb bzw. models/schere.glb im Ordner (lizenziert, komprimiert), wird das geladen.
   Sonst baut die Seite Platzhalter aus Grundformen. */
import * as THREE from '../vendor/three.module.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';

const motion = document.documentElement.classList.contains('motion');
const pointer = { x: 0, y: 0, sx: 0, sy: 0, gx: 0, gy: 0 };

const GOLD = new THREE.MeshStandardMaterial({ color: 0xd4ad6a, metalness: 1, roughness: 0.28, flatShading: true });
const GOLD_DARK = new THREE.MeshStandardMaterial({ color: 0x9c7a43, metalness: 1, roughness: 0.38, flatShading: true });
const CHROME = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.06, envMapIntensity: 1.6 });
const BLACK = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.4, roughness: 0.4 });

function stage(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { canvas.closest('section').classList.add('no-webgl'); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;

  scene.background = null;
  scene.fog = new THREE.Fog(0x0a0908, 7, 15);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

  /* Scheinwerfer von oben */
  const spot = new THREE.SpotLight(0xfff0d6, 260, 20, Math.PI / 9, 0.55, 1.6);
  spot.position.set(0, 8, 1.5);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004;
  scene.add(spot, spot.target);
  const fill = new THREE.DirectionalLight(0xb7c2ff, 0.25); fill.position.set(-4, 1, -3); scene.add(fill);

  /* Boden: fängt nur Licht und Schatten, sonst unsichtbar */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x1b1814, roughness: 1, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  return { renderer, scene, camera, spot, floor };
}

function size(st, canvas, onResize) {
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    st.renderer.setSize(w, h, false);
    st.camera.aspect = w / h; st.camera.updateProjectionMatrix();
    onResize && onResize(w, h);
  };
  new ResizeObserver(fit).observe(canvas); fit();
}

function shadowsOn(obj) { obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }

async function loadGlb(url, height) {
  try {
    const head = await fetch(url, { method: 'HEAD' });
    if (!head.ok) return null;
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);
    const obj = gltf.scene;
    const box = new THREE.Box3().setFromObject(obj), s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const k = height / Math.max(s.x, s.y, s.z);
    obj.scale.setScalar(k); obj.position.sub(c.multiplyScalar(k));
    const g = new THREE.Group(); g.add(obj); return g;
  } catch (e) { return null; }
}

/* ---------- Platzhalter: Löwenkopf aus Facetten ---------- */
function lionPlaceholder() {
  const g = new THREE.Group();
  const add = (geo, mat, p, s, r) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); g.add(m); return m; };

  /* Mähne: drei Kränze aus Zacken, nach hinten gestaffelt */
  const rings = [[16, 0.95, -0.1, 0.62], [20, 1.22, -0.35, 0.72], [24, 1.48, -0.6, 0.78]];
  rings.forEach(([n, rad, z, len], ri) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ri * 0.2;
      const cone = new THREE.ConeGeometry(0.2 + ri * 0.02, len, 5, 1);
      const m = new THREE.Mesh(cone, ri === 1 ? GOLD_DARK : GOLD);
      m.position.set(Math.cos(a) * rad, Math.sin(a) * rad * 1.08 + 0.05, z);
      m.rotation.z = a - Math.PI / 2;
      m.rotation.x = -0.35;
      g.add(m);
    }
  });
  /* Kopf, Schnauze, Nase, Augen, Ohren, Kinn */
  add(new THREE.IcosahedronGeometry(0.78, 1), GOLD, [0, 0.05, 0.15], [1, 1.12, 0.9]);
  add(new THREE.IcosahedronGeometry(0.42, 1), GOLD, [0, -0.32, 0.72], [1.1, 0.78, 0.85]);
  add(new THREE.ConeGeometry(0.16, 0.16, 3), GOLD_DARK, [0, -0.12, 1.05], null, [Math.PI / 2, 0, Math.PI]);
  [-1, 1].forEach((sx) => {
    add(new THREE.SphereGeometry(0.07, 12, 8), BLACK, [sx * 0.28, 0.2, 0.78]);
    add(new THREE.IcosahedronGeometry(0.16, 0), GOLD, [sx * 0.24, 0.32, 0.74], [1.4, 0.5, 0.6], [0, 0, sx * -0.3]);
    add(new THREE.ConeGeometry(0.17, 0.3, 4), GOLD_DARK, [sx * 0.55, 0.82, 0.05], null, [0, 0, sx * -0.5]);
  });
  add(new THREE.IcosahedronGeometry(0.24, 0), GOLD_DARK, [0, -0.66, 0.55], [1.2, 0.8, 0.9]);
  shadowsOn(g);
  return g;
}

/* ---------- Platzhalter: Schere aus Chrom ---------- */
function scissorsPlaceholder() {
  const g = new THREE.Group();
  /* Eine Hälfte: Klinge nach oben (Schneide innen, Rücken gewölbt), Schaft, Griffauge unten */
  function half(side) {
    const h = new THREE.Group();
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(0.004 * side, 2.2);
    sh.bezierCurveTo(0.07 * side, 1.5, 0.15 * side, 0.7, 0.15 * side, 0);
    sh.lineTo(0, 0);
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 40 }), CHROME);
    blade.position.z = side * 0.025 - 0.015; h.add(blade);
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.07, 0.05, 0), new THREE.Vector3(side * 0.1, -0.5, 0), new THREE.Vector3(side * 0.3, -0.82, 0)
    ]);
    h.add(new THREE.Mesh(new THREE.TubeGeometry(path, 24, 0.055, 12, false), CHROME));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 20, 56), CHROME);
    ring.position.set(side * 0.38, -1.12, 0); ring.scale.set(1, 1.22, 1); h.add(ring);
    if (side > 0) {
      const rest = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 12, 28, Math.PI), CHROME);
      rest.position.set(side * 0.66, -1.5, 0); rest.rotation.z = Math.PI * 0.95; h.add(rest);
    }
    return h;
  }
  const a = half(1), b = half(-1);
  g.add(a, b);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 28), CHROME);
  screw.rotation.x = Math.PI / 2; screw.position.set(0, 0.02, 0); g.add(screw);
  /* a dreht nach links, b nach rechts: die Klingen kreuzen sich am Drehpunkt */
  g.userData.open = (t) => { a.rotation.z = t; b.rotation.z = -t; };
  g.userData.open(0.1);
  g.position.y = 0; 
  const wrap = new THREE.Group(); g.position.y = -0.35; wrap.add(g); wrap.scale.setScalar(0.88);
  wrap.userData.open = g.userData.open;
  shadowsOn(wrap);
  return wrap;
}

/* ---------- Pointer und Neigen ---------- */
window.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
});
const onTilt = (e) => {
  if (e.gamma == null) return;
  pointer.gx = THREE.MathUtils.clamp(e.gamma / 35, -1, 1);
  pointer.gy = THREE.MathUtils.clamp((e.beta - 50) / 35, -1, 1);
};
if (motion && typeof DeviceOrientationEvent !== 'undefined') {
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    /* iPhone fragt erst nach einem Tipp */
    window.addEventListener('touchend', () => {
      DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') window.addEventListener('deviceorientation', onTilt); }).catch(() => {});
    }, { once: true });
  } else window.addEventListener('deviceorientation', onTilt);
}

/* ---------- Szene 1: Löwe ---------- */
async function lionScene() {
  const canvas = document.querySelector('.lion__canvas');
  const st = stage(canvas); if (!st) return;
  const { renderer, scene, camera, spot } = st;
  const pivot = new THREE.Group(); scene.add(pivot);
  /* Warmes Frontlicht, damit der Löwe auch aus der Ferne (Handy) Zeichnung behält */
  const front = new THREE.DirectionalLight(0xffdcae, 1.5); front.position.set(-4, 3.5, 7); scene.add(front);
  let model = await loadGlb('models/loewe.glb', 2.9);
  const realLion = !!model;
  if (model) {
    shadowsOn(model); document.querySelector('.lion__note')?.remove();
    /* Der Scan ist grau: per Material in warmes Gold färben, Form und Details bleiben */
    model.traverse((o) => { if (o.isMesh) { o.material.color.set(0xb68c52); o.material.metalness = 1; o.material.roughness = Math.max(o.material.roughness, 0.55); o.material.envMapIntensity = 1.4; } });
  } else model = lionPlaceholder();
  pivot.add(model);

  let mobile = false;
  size(st, canvas, (w) => { mobile = w < 700; scene.fog.near = mobile ? 17 : 7; scene.fog.far = mobile ? 30 : 15; });

  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(canvas);

  const t0 = performance.now();
  function frame() {
    const p = motion ? (window.__lion?.p || 0) : 0;
    const t = (performance.now() - t0) / 1000;
    pointer.sx += ((pointer.x + pointer.gx) - pointer.sx) * 0.05;
    pointer.sy += ((pointer.y + pointer.gy) - pointer.sy) * 0.05;

    /* Kopf folgt Maus/Neigung, atmet ganz leicht */
    pivot.rotation.y = (realLion ? 0.55 : 0) + pointer.sx * 0.26;
    pivot.rotation.x = pointer.sy * 0.1 + 0.02;
    pivot.position.y = (mobile ? 1.9 : 1.45) + (motion ? Math.sin(t * 1.1) * 0.03 : 0);

    /* Kamera fährt beim Scrollen am Löwen vorbei, Licht schwenkt */
    const e = p * p * (3 - 2 * p);
    camera.position.set(-e * 2.6, 1.55 + e * 0.4, (mobile ? (realLion ? 13.5 : 9.2) : 7.2) - e * (mobile ? 5 : 3.2));
    camera.lookAt(e * 0.6, pivot.position.y - 0.05, 0);
    spot.position.set(-2.5 + e * 5 + pointer.sx * 4.5, 8, 1.5 + e * 1 + pointer.sy * 1.5);
    spot.target.position.set(pointer.sx * 1.4, pivot.position.y, 0);
    canvas.parentElement.style.setProperty('--sx', pointer.sx.toFixed(3));
    renderer.render(scene, camera);
  }
  canvas.classList.add('is-in');
  if (motion) renderer.setAnimationLoop(() => { if (visible) frame(); });
  else frame();
}

/* ---------- Szene 2: Schere ---------- */
async function toolScene() {
  const canvas = document.querySelector('.tool__canvas');
  if (!canvas) return;
  const st = stage(canvas); if (!st) return;
  const { renderer, scene, camera, spot } = st;
  const pivot = new THREE.Group(); scene.add(pivot);
  let model = await loadGlb('models/schere.glb', 3.7);
  if (model) { shadowsOn(model); document.querySelector('.tool__note')?.remove(); } else model = scissorsPlaceholder();
  pivot.add(model);

  let mobile = false;
  size(st, canvas, (w) => { mobile = w < 900; });

  let prog = 0;
  if (motion && window.ScrollTrigger) {
    window.ScrollTrigger.create({ trigger: '.tool', start: 'top top', end: '+=160%', pin: '.tool__stage', scrub: 0.8, onUpdate: (s) => { prog = s.progress; } });
  }
  let visible = false;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(canvas);

  const t0 = performance.now();
  function frame() {
    const t = (performance.now() - t0) / 1000;
    pivot.position.set(mobile ? 0 : 1.1, mobile ? 2.5 : 1.6, 0);
    pivot.rotation.set(0.15 + pointer.sy * 0.1, -0.5 + prog * Math.PI * 2 + pointer.sx * 0.3, -0.55 + Math.sin(prog * Math.PI) * 0.25);
    if (model.userData.open) model.userData.open(0.05 + Math.abs(Math.sin(prog * Math.PI * 2)) * 0.16);
    pivot.position.y += motion ? Math.sin(t * 1.2) * 0.04 : 0;
    camera.position.set(mobile ? 0 : 0.4, 1.8, mobile ? 9 : 7.4);
    camera.lookAt(mobile ? 0 : 0.4, mobile ? 1.6 : 1.5, 0);
    spot.position.set(pivot.position.x, 8, 1.2);
    spot.target.position.copy(pivot.position);
    renderer.render(scene, camera);
  }
  if (motion) renderer.setAnimationLoop(() => { if (visible) frame(); });
  else { frame(); new ResizeObserver(frame).observe(canvas); }
}

Promise.all([lionScene(), toolScene()]).finally(() => window.dispatchEvent(new Event('scenes-ready')));
