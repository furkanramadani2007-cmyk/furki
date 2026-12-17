// Macht 3 Screenshots eines GLB-Modells aus verschiedenen Winkeln (für die Prüfung vor dem Einbau).
// Aufruf:  node werkzeuge/glb-ansicht.mjs pfad/modell.glb ausgabe-ordner [--gold]
// --gold: zeigt das Modell zusätzlich mit goldenem Metall statt der Original-Farbe.
// Nutzt nur Playwright (schon da) und three.js r171 aus studio/engine/vendor.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); const GOLD = args.includes('--gold');
const [glbArg, outArg = 'ansicht'] = args.filter(a => !a.startsWith('--'));
if (!glbArg) { console.error('Aufruf: node werkzeuge/glb-ansicht.mjs modell.glb ausgabe-ordner'); process.exit(1); }
const glb = path.resolve(glbArg); const out = path.resolve(outArg);
fs.mkdirSync(out, { recursive: true });

const page = `<!doctype html><html><body style="margin:0;background:#2b2825">
<script type="importmap">{"imports":{"three":"/vendor/three.module.js"}}</script>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from '/vendor/GLTFLoader.js';
import { MeshoptDecoder } from '/vendor/MeshoptDecoder.js';
import { RoomEnvironment } from '/vendor/RoomEnvironment.js';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(innerWidth, innerHeight); r.setPixelRatio(1);
r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(r.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2b2825);
const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 1.4;
const key = new THREE.DirectionalLight(0xfff4e0, 3.2); key.position.set(3, 4, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0xffffff, 1.5); rim.position.set(-4, 2, -4); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 100);
const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/model.glb');
const m = g.scene; scene.add(m);
m.traverse(o => { if (o.isMesh && !o.geometry.attributes.normal) o.geometry.computeVertexNormals(); });
if (__GOLD__) m.traverse(o => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0xc29a4e, metalness: 1, roughness: 0.38 }); });
const box = new THREE.Box3().setFromObject(m); const c = box.getCenter(new THREE.Vector3());
const size = box.getSize(new THREE.Vector3()).length();
m.position.sub(c);
let tris = 0; m.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
window.info = { tris: Math.round(tris), size: box.getSize(new THREE.Vector3()).toArray().map(v => +v.toFixed(3)) };
window.shot = (az, el) => { const d = size * 1.9; const a = az * Math.PI / 180, e = el * Math.PI / 180;
  cam.position.set(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); cam.lookAt(0, 0, 0);
  r.render(scene, cam); };
window.ready = true;
</script></body></html>`;

const html = page.replace('__GOLD__', GOLD ? 'true' : 'false');
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(html); }
  if (u === '/model.glb') { res.writeHead(200, { 'content-type': 'model/gltf-binary' }); return fs.createReadStream(glb).pipe(res); }
  const f = path.join(ROOT, 'studio/engine', path.normalize(u).replace(/^([/\\])+/, ''));
  if (!f.startsWith(path.join(ROOT, 'studio/engine/vendor')) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'text/javascript' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await browser.newPage({ viewport: { width: 900, height: 900 } });
p.on('pageerror', e => console.error('Seitenfehler:', e.message));
await p.goto(`http://127.0.0.1:${port}/`);
await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
console.log('Modell:', await p.evaluate('window.info'), `${(fs.statSync(glb).size / 1e6).toFixed(2)} MB`);
const winkel = [['1-schraeg-vorne', -35, 12], ['2-seite', 90, 5], ['3-hinten-oben', 160, 35]];
for (const [name, az, el] of winkel) {
  await p.evaluate(([a, e]) => window.shot(a, e), [az, el]);
  const datei = path.join(out, `${name}${GOLD ? '-gold' : ''}.png`);
  await p.screenshot({ path: datei });
  console.log('Screenshot:', datei);
}
await browser.close(); server.close();
