// Bühnen-Vorschau für ein GLB: schwarzer Raum, harter Spot von oben, goldenes Streiflicht von hinten, leichter Nebel.
// Originalfarbe/Textur bleibt. Kamera nur vorne / schräg vorne (wie auf der Website: max. 15° Drehung zur Maus).
// Aufruf: node werkzeuge/glb-buehne.mjs modell.glb ausgabe-ordner [--vorne=GRAD] [--name=praefix] [--test]
//   --vorne  Blickrichtung, in der das Gesicht des Modells zur Kamera schaut (Grad um die Hochachse, Standard 0)
//   --test   macht 8 kleine Bilder rundherum, um --vorne zu finden
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = k => (args.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1];
const [glbArg, outArg = 'buehne'] = args.filter(a => !a.startsWith('--'));
const VORNE = +(opt('vorne') || 0), NAME = opt('name') || 'buehne', TEST = args.includes('--test');
const glb = path.resolve(glbArg), out = path.resolve(outArg); fs.mkdirSync(out, { recursive: true });

const page = `<!doctype html><html><body style="margin:0;background:#000">
<script type="importmap">{"imports":{"three":"/vendor/three.module.js"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from '/vendor/GLTFLoader.js';
import { MeshoptDecoder } from '/vendor/MeshoptDecoder.js';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(innerWidth, innerHeight); r.setPixelRatio(1);
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.35; r.outputColorSpace = THREE.SRGBColorSpace;
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(r.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x050403, 0.18);
// Glatte Normalen nach Position (Textur-Nähte bleiben), gegen den eckigen KI-Look
function glatt(geo) {
  const pos = geo.attributes.position, idx = geo.index ? geo.index.array : [...Array(pos.count).keys()];
  const key = i => Math.round(pos.getX(i) * 1e4) + ',' + Math.round(pos.getY(i) * 1e4) + ',' + Math.round(pos.getZ(i) * 1e4);
  const acc = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < idx.length; t += 3) {
    const [i, j, k] = [idx[t], idx[t + 1], idx[t + 2]];
    a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, j); c.fromBufferAttribute(pos, k);
    const n = new THREE.Vector3().subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b));
    for (const v of [i, j, k]) { const kk = key(v); const e = acc.get(kk); e ? e.add(n) : acc.set(kk, n.clone()); }
  }
  const nor = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const n = acc.get(key(i)).normalize(); nor.set([n.x, n.y, n.z], i * 3); }
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
}
const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/model.glb');
const m = g.scene;
m.traverse(o => { if (o.isMesh) { if (!o.geometry.attributes.normal) glatt(o.geometry);
  o.castShadow = o.receiveShadow = true; const mt = o.material; if (mt) { mt.roughness = Math.min(mt.roughness ?? 1, 0.55); mt.metalness = Math.max(mt.metalness ?? 0, 0.35); mt.envMapIntensity = 0; } } });
// Grösse normieren: längste Seite = 2
let box = new THREE.Box3().setFromObject(m); const s = 2 / Math.max(...box.getSize(new THREE.Vector3()).toArray());
m.scale.setScalar(s); m.rotation.y = __VORNE__ * Math.PI / 180;
box = new THREE.Box3().setFromObject(m); const c = box.getCenter(new THREE.Vector3());
m.position.set(-c.x, -box.min.y, -c.z); scene.add(m);
const h = box.getSize(new THREE.Vector3()).y;
// Boden, der im Nebel verschwindet
const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: 0.85 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
// Harter Spot von oben
const spot = new THREE.SpotLight(0xfff1dc, 300, 12, 0.36, 0.12, 1.6);
spot.position.set(0.2, 5.0, 1.8); spot.target.position.set(0, h * 0.55, 0); spot.castShadow = true;
spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0005; spot.shadow.normalBias = 0.03; scene.add(spot, spot.target);
// Goldenes Streiflicht von hinten (Rim)
const rim = new THREE.SpotLight(0xffae3d, 180, 12, 0.5, 0.35, 1.5);
rim.position.set(-1.6, 2.2, -3.2); rim.target.position.set(0, h * 0.6, 0); scene.add(rim, rim.target);
const rim2 = new THREE.SpotLight(0xffc266, 90, 12, 0.5, 0.35, 1.5);
rim2.position.set(1.8, 1.6, -3.0); rim2.target.position.set(0, h * 0.5, 0); scene.add(rim2, rim2.target);
scene.add(new THREE.AmbientLight(0xffffff, 0.04));
// Leichter Lichtkegel im Nebel (sichtbarer Spot)
const kegel = new THREE.Mesh(new THREE.ConeGeometry(1.55, 5.2, 48, 1, true),
  new THREE.MeshBasicMaterial({ color: 0xfff1dc, transparent: true, opacity: 0.022, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
kegel.position.set(0.15, 2.6, 0.55); kegel.rotation.z = -0.03; scene.add(kegel);
const cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.05, 50);
window.shot = (az, el, k) => { const dist = k * Math.max(h, 1.3); const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(Math.sin(a) * Math.cos(e) * dist, h * 0.5 + Math.sin(e) * dist, Math.cos(a) * Math.cos(e) * dist);
  cam.lookAt(0, h * 0.48, 0); r.render(scene, cam); };
window.ready = true;
</script></body></html>`.replace('__VORNE__', String(VORNE));

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page); }
  if (u === '/model.glb') { res.writeHead(200, { 'content-type': 'model/gltf-binary' }); return fs.createReadStream(glb).pipe(res); }
  const f = path.join(ROOT, 'studio/engine', path.normalize(u).replace(/^([/\\])+/, ''));
  if (!f.startsWith(path.join(ROOT, 'studio/engine/vendor')) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'text/javascript' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await browser.newPage({ viewport: TEST ? { width: 400, height: 400 } : { width: 1600, height: 1000 } });
p.on('pageerror', e => console.error('Seitenfehler:', e.message));
await p.goto(`http://127.0.0.1:${server.address().port}/`);
await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
const bilder = TEST ? [0, 45, 90, 135, 180, 225, 270, 315].map(a => [`test-${a}`, a, 8, 2.6]) : [[`${NAME}-1-vorne`, 0, 4, 2.6], [`${NAME}-2-schraeg`, 15, 6, 2.6]];
for (const [n, az, el, d] of bilder) { await p.evaluate(([a, e, d]) => window.shot(a, e, d), [az, el, d]);
  const f = path.join(out, `${n}.png`); await p.screenshot({ path: f }); console.log('Screenshot:', f); }
await browser.close(); server.close();
