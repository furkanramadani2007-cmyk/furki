// 3D-Hero: Barber Pole aus Glas und Gold, umkreist von goldenen Ringleuchten
// (angelehnt an die Ringleuchten im Shop). Three.js ist lokal in vendor/ abgelegt.
import * as THREE from './vendor/three.module.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

export function startScene({ canvas, stage, reducedMotion }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    stage.classList.add('no-webgl');
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x040817, 9, 22);

  // Realistische Reflexionen über eine vorgefilterte Studio-Umgebung
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  // ---------- Materialien ----------
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9b25a, metalness: 1, roughness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.15 });
  const goldBrushed = new THREE.MeshPhysicalMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.38 });
  const marble = new THREE.MeshPhysicalMaterial({ color: 0x0c1535, metalness: 0.1, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });

  // Streifen-Textur für die Pole: rot / weiss / blau, nahtlos diagonal
  const stripeTex = (() => {
    const s = 512, c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d');
    const colors = ['#b3121f', '#f6f1e6', '#1d3a9e', '#f6f1e6'];
    const band = s / colors.length;
    for (let k = -colors.length; k < colors.length * 2; k++) {
      g.fillStyle = colors[((k % colors.length) + colors.length) % colors.length];
      g.beginPath();
      g.moveTo(k * band, 0);
      g.lineTo(k * band + band, 0);
      g.lineTo(k * band + band + s, s);
      g.lineTo(k * band + s, s);
      g.closePath();
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 2.4);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  })();
  const stripes = new THREE.MeshPhysicalMaterial({ map: stripeTex, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.04,
    transmission: 1, thickness: 0.25, ior: 1.45,
    clearcoat: 1, clearcoatRoughness: 0.02,
    transparent: true, opacity: 1, envMapIntensity: 1.4,
  });

  // ---------- Barber Pole ----------
  const pole = new THREE.Group();
  const H = 2.6;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, H, 96, 1, true), stripes);
  pole.add(inner);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, H, 96, 1, true), glass);
  pole.add(tube);

  // Kappen: gedrehtes Profil (Lathe) für edle Goldformen
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96);
  const topCap = new THREE.Mesh(lathe([[0, 0.62], [0.12, 0.6], [0.2, 0.5], [0.3, 0.36], [0.44, 0.22], [0.5, 0.12], [0.5, 0.04], [0.46, 0]]), gold);
  topCap.position.y = H / 2;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.15, 48, 32), gold);
  finial.position.y = H / 2 + 0.74;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.14, 32), goldBrushed);
  neck.position.y = H / 2 + 0.62;
  const botCap = new THREE.Mesh(lathe([[0.46, 0], [0.5, -0.04], [0.5, -0.14], [0.42, -0.24], [0.34, -0.32], [0.38, -0.42], [0.4, -0.5], [0, -0.5]]), gold);
  botCap.position.y = -H / 2;
  [0.48, -0.48].forEach((y) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.018, 16, 96), goldBrushed);
    band.rotation.x = Math.PI / 2;
    band.position.y = (y * H) / 1.04 + (y > 0 ? 0.02 : -0.02);
    pole.add(band);
  });
  pole.add(topCap, finial, neck, botCap);

  // ---------- Sockel ----------
  const base = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.28, 128), marble);
  plinth.position.y = -H / 2 - 0.64;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.155, 0.022, 16, 160), gold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -H / 2 - 0.5;
  base.add(plinth, rim);

  // weicher Kontaktschatten
  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,.75)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -H / 2 - 0.79;
  base.add(shadow);

  // ---------- Goldene Ringleuchten ----------
  const halo = new THREE.Group();
  const lightStrip = new THREE.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffe2a8, emissiveIntensity: 2.4, roughness: 1 });
  const ringDefs = [
    { r: 1.35, tilt: [1.2, 0, 0.25], speed: 0.18 },
    { r: 1.62, tilt: [1.45, 0.4, -0.35], speed: -0.12 },
    { r: 1.9, tilt: [1.05, -0.3, 0.1], speed: 0.08 },
  ];
  const rings = ringDefs.map(({ r, tilt, speed }) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 24, 220), gold);
    const strip = new THREE.Mesh(new THREE.TorusGeometry(r - 0.06, 0.016, 12, 220), lightStrip);
    g.add(body, strip);
    g.rotation.set(...tilt);
    g.userData.speed = speed;
    halo.add(g);
    return g;
  });

  // ---------- Goldstaub ----------
  const COUNT = 420;
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const a = Math.random() * Math.PI * 2, rr = 0.8 + Math.random() * 3.4;
    pos[i * 3] = Math.cos(a) * rr;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pos[i * 3 + 2] = Math.sin(a) * rr;
    seed[i] = Math.random();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dotTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,236,190,1)');
    gr.addColorStop(0.35, 'rgba(226,194,117,.6)');
    gr.addColorStop(1, 'rgba(226,194,117,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.07, map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));

  // ---------- Licht ----------
  const key = new THREE.SpotLight(0xffe7b8, 60, 20, 0.5, 0.6, 1.6);
  key.position.set(3.5, 5, 4);
  const rimLight = new THREE.PointLight(0x3d63ff, 40, 12, 1.8);
  rimLight.position.set(-3, 1, -2.5);
  const fill = new THREE.PointLight(0xffd28a, 8, 8, 2);
  fill.position.set(0, -1, 3);
  scene.add(key, rimLight, fill, new THREE.AmbientLight(0x1d3a9e, 0.4));

  const hero = new THREE.Group();
  hero.add(pole, base, halo);
  scene.add(hero, dust);

  // ---------- Layout ----------
  const target = new THREE.Vector3();
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const mobile = w < 820;
    camera.fov = mobile ? 40 : 32;
    camera.position.set(0, 0.5, mobile ? 10.5 : 9.5);
    hero.position.set(mobile ? 0 : Math.min(3.1, 1.45 * camera.aspect), mobile ? 2.1 : -0.1, 0);
    hero.scale.setScalar(mobile ? 0.6 : 0.92);
    target.set(hero.position.x * 0.55, mobile ? 0.35 : hero.position.y * 0.6, 0);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // ---------- Interaktion ----------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) loop(); }).observe(stage);

  const clock = new THREE.Clock();
  let running = false, first = true;

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const motion = reducedMotion ? 0 : 1;
    const scroll = Math.min(window.scrollY / window.innerHeight, 1);

    stripeTex.offset.y -= dt * 0.22 * motion;               // Streifen drehen sich wie bei einer echten Pole
    rings.forEach((r) => { r.rotation.z += r.userData.speed * dt * motion; });
    halo.rotation.y = t * 0.05 * motion;
    pole.position.y = Math.sin(t * 0.8) * 0.05 * motion;

    const p = dust.geometry.attributes.position;
    for (let i = 0; i < COUNT; i++) {
      let y = p.getY(i) + dt * (0.08 + seed[i] * 0.18) * motion;
      if (y > 3) y = -3;
      p.setY(i, y);
    }
    p.needsUpdate = true;
    dust.position.x = hero.position.x;

    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;
    hero.rotation.y = pointer.x * 0.35 * motion + scroll * 0.8;
    hero.rotation.x = pointer.y * 0.08 * motion;
    camera.position.y = 0.5 - scroll * 1.2;
    camera.lookAt(target);

    renderer.render(scene, camera);
    if (first) { first = false; stage.classList.add('is-ready'); }
  }

  function loop() {
    if (running) return;
    running = true;
    clock.getDelta();
    const tick = () => {
      if (!visible || document.hidden) { running = false; return; }
      frame();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  loop();

  return { renderer };
}
