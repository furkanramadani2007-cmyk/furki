// Studio-Engine: begehbares 3D-Diorama für jede Branche. Alles kommt aus window.CONFIG (Farben, Branche, Name).
import * as THREE from './vendor/three.module.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { makeKit } from './props.js';
import { buildKit, animateKit } from './kits.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const hex = (c) => new THREE.Color(c).getHex();

export function startScene({ canvas, stage, reducedMotion, onReady, config }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  const mobile = () => stage.clientWidth < 820;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile() ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const c3 = config.scene;
  const pal = {
    wall: hex(c3.wall), floor: hex(c3.floor), metal: hex(c3.metal), furniture: hex(c3.furniture),
    accent: hex(c3.accent), accent2: hex(c3.accent2), uniform: hex(c3.uniform),
  };
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
  const P = makeKit(pal);
  const { add, rbox, M } = P;

  const tex = (w, h, draw, repeat) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
  };
  const col = new THREE.Color(c3.wall), hsl = {}; col.getHSL(hsl);
  const wallTex = tex(512, 256, (g, w, h) => {
    if (c3.wallStyle === 'curtain') {
      for (let x = 0; x < w; x++) { const f = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 20); g.fillStyle = `hsl(${hsl.h * 360},${hsl.s * 100}%,${Math.max(6, hsl.l * 100 - 6 + f * 11)}%)`; g.fillRect(x, 0, 1, h); }
    } else {
      g.fillStyle = c3.wall; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h);
      g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, h * 0.62, w, 6);
    }
  }, [3, 1]);
  const fcol = new THREE.Color(c3.floor), fh = {}; fcol.getHSL(fh);
  const floorTex = tex(512, 512, (g, w, h) => {
    const type = c3.floorType;
    if (type === 'tile' || type === 'rubber') {
      const n = type === 'tile' ? 8 : 4;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `hsl(${fh.h * 360},${fh.s * 100}%,${fh.l * 100 + ((i + j) % 2 ? 3 : -3)}%)`; g.fillRect(i * w / n, j * h / n, w / n, h / n); }
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w / n, 0); g.lineTo(i * w / n, h); g.moveTo(0, i * h / n); g.lineTo(w, i * h / n); g.stroke(); }
    } else if (type === 'carpet') {
      g.fillStyle = c3.floor; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.strokeStyle = c3.metal; g.globalAlpha = 0.35; g.lineWidth = 3; for (let x = 32; x < w; x += 128) for (let y = 32; y < h; y += 128) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.stroke(); }
    } else {
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        let x = -((r * 97) % 180);
        while (x < w) {
          const len = 160 + ((r * 31 + x) % 90);
          g.fillStyle = `hsl(${fh.h * 360},${fh.s * 100}%,${fh.l * 100 - 3 + ((r * 13 + x) % 6)}%)`;
          g.fillRect(x, (r * h) / rows, len, h / rows);
          g.fillStyle = 'rgba(40,25,10,.35)'; g.fillRect(x, (r * h) / rows, 2, h / rows);
          x += len;
        }
        g.fillStyle = 'rgba(40,25,10,.4)'; g.fillRect(0, (r * h) / rows, w, 1.5);
      }
    }
  }, [5, 3.5]);

  const world = new THREE.Group(); scene.add(world);
  const pops = [];
  const shell = new THREE.Group(); world.add(shell); pops.push({ g: shell, delay: 0 });
  add(shell, rbox(13.2, 0.5, 9.2, 0.12), M.darkWood, 0, -0.25, 0).castShadow = false;
  add(shell, new THREE.PlaneGeometry(12.9, 8.9), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.6 }), 0, 0.002, 0, false).rotation.x = -Math.PI / 2;
  add(shell, new THREE.BoxGeometry(13.26, 0.05, 9.26), M.gold, 0, -0.06, 0, false);
  const wallM = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85 });
  const wallH = 2.9;
  add(shell, new THREE.BoxGeometry(13.2, wallH, 0.22), wallM, 0, wallH / 2, -4.49);
  add(shell, new THREE.BoxGeometry(0.22, wallH, 9.2), wallM, -6.49, wallH / 2, 0);
  add(shell, new THREE.BoxGeometry(13.24, 0.06, 0.26), M.gold, 0, wallH, -4.49);
  add(shell, new THREE.BoxGeometry(0.26, 0.06, 9.24), M.gold, -6.49, wallH, 0);
  // Leuchtschrift mit dem Firmennamen
  const name = config.business.name || '';
  const sign = tex(1024, 256, (g, w, h) => {
    let fs = 120; g.font = `italic 600 ${fs}px ${config.fonts.display3d}`;
    while (g.measureText(name).width > w * 0.92 && fs > 40) { fs -= 6; g.font = `italic 600 ${fs}px ${config.fonts.display3d}`; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = c3.neon; g.shadowBlur = 28; g.fillStyle = '#ffffff';
    g.fillText(name, w / 2, h / 2); g.shadowBlur = 0; g.fillText(name, w / 2, h / 2);
  });
  add(shell, new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: sign, transparent: true, toneMapped: false }), 0.9, 2.25, -4.37, false);
  [[-4.6, 1.85, 0.6, 0.8], [3.4, 1.75, 0.7, 0.9]].forEach(([x, y, w, h]) => {
    add(shell, new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.04), M.gold, x, y, -4.36);
    add(shell, new THREE.PlaneGeometry(w, h), M.accent, x, y, -4.335, false);
  });
  [[-5.9, -3.9], [5.9, -0.6], [-0.5, -3.95], [5.9, 4.0]].forEach(([x, z], i) => { const p = P.plant(); p.position.set(x, 0, z); world.add(p); pops.push({ g: p, delay: 0.9 + i * 0.05 }); });

  // Partikel
  function pool(count, color, size, opacity = 1) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3).fill(-99);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false }));
    pts.frustumCulled = false; world.add(pts);
    const vel = new Float32Array(count * 3), life = new Float32Array(count);
    let next = 0;
    return {
      emit(p, v, l) { const i = next; next = (next + 1) % count; pos.set([p.x, p.y, p.z], i * 3); vel.set([v.x, v.y, v.z], i * 3); life[i] = l; },
      update(dt, gravity, floorY = 0) {
        for (let i = 0; i < count; i++) {
          if (life[i] <= 0) continue;
          life[i] -= dt; vel[i * 3 + 1] += gravity * dt;
          for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k] * dt;
          if (pos[i * 3 + 1] < floorY) { pos[i * 3 + 1] = floorY; vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0; }
          if (life[i] <= 0) pos[i * 3 + 1] = -99;
        }
        geo.attributes.position.needsUpdate = true;
      },
    };
  }
  const fx = { hair: pool(140, 0x24180f, 0.035), steam: pool(60, 0xffffff, 0.09, 0.35), bubbles: pool(40, 0xffffff, 0.06, 0.8) };

  // Branche aufbauen
  const ctx = { P, world, pops, people: [], fx, pal };
  const { stations } = buildKit(ctx, config.kit, config.zones);
  // Ringleuchten/Pendel über den Stationen A, B (Arbeitsplätze)
  stations.slice(0, 2).forEach((s) => { const r = config.kit === 'barbershop' ? P.ringLight() : P.pendant(); r.position.copy(s.group.position).add(V(0, config.kit === 'barbershop' ? 2.55 : 2.4, 0)); world.add(r); });

  // Licht
  scene.add(new THREE.HemisphereLight(0xc8d4ff, 0x3a2614, 0.75));
  const sun = new THREE.DirectionalLight(0xffe6c2, 2.3);
  sun.position.set(7, 13, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(mobile() ? 1024 : 2048, mobile() ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  stations.forEach((s, i) => { if (i % 2) return; const l = new THREE.PointLight(0xffd9a0, 3, 4.5, 1.6); l.position.copy(s.group.position).add(V(0, 2.2, 0)); scene.add(l); });

  // Kamera
  const overview = () => (mobile() ? { target: V(-1.1, 0.3, -0.4), az: 0.62, polar: 0.9, r: 38 } : { target: V(-0.3, 0.2, -0.5), az: 0.7, polar: 0.98, r: 17.5 });
  const cam = { target: overview().target.clone(), az: -0.4, polar: 0.12, r: 42 };
  let tween = null, currentView = 'overview';
  function flyTo(id, duration = 1.6) {
    let to;
    if (id === 'overview') to = overview();
    else {
      const s = stations.find((x) => x.id === id);
      to = Object.assign({}, s.view, { target: s.at().add(V(0, -0.65, 0)) });
      if (mobile()) to.r *= 1.3;
    }
    tween = { from: { target: cam.target.clone(), az: cam.az, polar: cam.polar, r: cam.r }, to, t: 0, d: reducedMotion ? 0.001 : duration };
  }
  flyTo('overview', 2.8);
  const drag = { on: false, x: 0, off: 0, vel: 0 };
  const shift = { x: 0, y: 0, tx: 0, ty: 0 };
  canvas.addEventListener('pointerdown', (e) => { drag.on = true; drag.x = e.clientX; });
  window.addEventListener('pointerup', () => { drag.on = false; });
  canvas.addEventListener('pointermove', (e) => { if (!drag.on) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.off = THREE.MathUtils.clamp(drag.off - dx * 0.004, -0.6, 0.6); });
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = mobile() ? 34 : 30; camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', () => { resize(); if (!tween && currentView === 'overview') flyTo('overview', 0.6); });

  const clock = new THREE.Clock();
  let running = false, visible = true, first = true, elapsed = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) loop(); }).observe(stage);

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    const t = elapsed, m = reducedMotion ? 0.15 : 1;
    pops.forEach(({ g, delay }) => {
      const k = reducedMotion ? 1 : THREE.MathUtils.clamp((t - delay) / 0.7, 0, 1);
      g.scale.setScalar(k === 0 ? 0.0001 : easeOutBack(k));
    });
    animateKit(ctx, stations, t, dt, m);
    fx.hair.update(dt, -2.4, 0.01); fx.steam.update(dt, 0.15, -99); fx.bubbles.update(dt, 0.05, -99);

    if (tween) {
      tween.t += dt / tween.d;
      const k = easeInOut(Math.min(tween.t, 1));
      cam.target.lerpVectors(tween.from.target, tween.to.target, k);
      cam.az = THREE.MathUtils.lerp(tween.from.az, tween.to.az, k);
      cam.polar = THREE.MathUtils.lerp(tween.from.polar, tween.to.polar, k);
      cam.r = THREE.MathUtils.lerp(tween.from.r, tween.to.r, k);
      if (tween.t >= 1) tween = null;
    }
    drag.vel += (drag.off - drag.vel) * 0.08;
    shift.x += (shift.tx - shift.x) * 0.06; shift.y += (shift.ty - shift.y) * 0.06;
    const W = stage.clientWidth, H = stage.clientHeight;
    if (Math.abs(shift.x) + Math.abs(shift.y) > 1e-4) camera.setViewOffset(W, H, shift.x * W, shift.y * H, W, H); else camera.clearViewOffset();
    const az = cam.az + drag.vel + (reducedMotion || tween ? 0 : Math.sin(t * 0.12) * 0.03);
    camera.position.set(cam.target.x + cam.r * Math.sin(cam.polar) * Math.sin(az), cam.target.y + cam.r * Math.cos(cam.polar), cam.target.z + cam.r * Math.sin(cam.polar) * Math.cos(az));
    camera.lookAt(cam.target);
    renderer.render(scene, camera);
    if (api.onFrame) api.onFrame();
    if (first) { first = false; stage.classList.add('is-ready'); if (onReady) onReady(); }
  }
  function loop() {
    if (running) return;
    running = true; clock.getDelta();
    const tick = () => { if (!visible || document.hidden) { running = false; return; } frame(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });

  const proj = V();
  const api = {
    hotspots: stations.map((s) => ({ id: s.id, n: s.n, at: s.at })),
    onFrame: null,
    flyTo(id) { currentView = id; flyTo(id); },
    setShift(x, y) { shift.tx = x; shift.ty = y; },
    project(v) { proj.copy(v).project(camera); return { x: (proj.x * 0.5 + 0.5) * stage.clientWidth, y: (-proj.y * 0.5 + 0.5) * stage.clientHeight, behind: proj.z > 1 }; },
    get busy() { return !!tween; },
  };
  loop();
  return api;
}
