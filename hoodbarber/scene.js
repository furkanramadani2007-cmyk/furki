// Begehbares 3D-Diorama von Hood Barber 32: aufgeschnittener Shop mit Cartoon-Figuren,
// nummerierten Punkten und Kamerafahrten (Idee: interaktiver Gebäude-Querschnitt).
import * as THREE from './vendor/three.module.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { makePerson, reach, reachLocal, step, blink, clay } from './chars.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export function startScene({ canvas, stage, reducedMotion, onReady }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    stage.classList.add('no-webgl');
    return null;
  }
  const mobile = () => stage.clientWidth < 820;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile() ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

  // ---------- Materialien ----------
  const M = {
    gold: new THREE.MeshStandardMaterial({ color: 0xd6ab52, metalness: 1, roughness: 0.28 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd0d5dc, metalness: 1, roughness: 0.2 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x17181d, roughness: 0.38, metalness: 0.05 }),
    darkWood: clay(0x3a2417, 0.5),
    yellow: clay(0xf2c11a, 0.7),
    marble: new THREE.MeshStandardMaterial({ color: 0xf3f0ea, roughness: 0.15 }),
    felt: clay(0x6e7889, 0.95),
    glow: new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffe2a6, emissiveIntensity: 2.6 }),
    plant: clay(0x3f6b3a, 0.8),
    black: clay(0x121318, 0.5),
  };

  const tex = (w, h, draw, repeat) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
  };

  // Samtvorhang-Wand (wie im Shop)
  const curtain = tex(512, 256, (g, w, h) => {
    for (let x = 0; x < w; x++) {
      const f = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 2 * 10);
      g.fillStyle = `hsl(226, 55%, ${17 + f * 11}%)`;
      g.fillRect(x, 0, 1, h);
    }
  }, [3, 1]);
  const mWall = new THREE.MeshStandardMaterial({ map: curtain, roughness: 0.85 });

  // Eichenparkett
  const wood = tex(512, 512, (g, w, h) => {
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      let x = -((r * 97) % 180);
      while (x < w) {
        const len = 160 + ((r * 31 + x) % 90);
        g.fillStyle = `hsl(28, 42%, ${40 + ((r * 13 + x) % 6)}%)`;
        g.fillRect(x, (r * h) / rows, len, h / rows);
        g.fillStyle = 'rgba(60,35,15,.35)';
        g.fillRect(x, (r * h) / rows, 2, h / rows);
        for (let k = 0; k < 6; k++) {
          g.fillStyle = 'rgba(90,55,25,.08)';
          g.fillRect(x, (r * h) / rows + Math.random() * (h / rows), len, 1);
        }
        x += len;
      }
      g.fillStyle = 'rgba(50,30,12,.4)';
      g.fillRect(0, (r * h) / rows, w, 1.5);
    }
  }, [5, 3.5]);

  // Teppich Navy/Gold
  const rugTex = tex(512, 320, (g, w, h) => {
    g.fillStyle = '#16245f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(226,194,117,.75)'; g.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      let y = Math.random() * h; g.moveTo(0, y);
      for (let x = 0; x <= w; x += 40) { y += (Math.random() - 0.5) * 60; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = '#e2c275'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  });

  // Barber-Pole-Streifen
  const stripes = tex(256, 256, (g, s) => {
    const cols = ['#b3121f', '#f6f1e6', '#1d3a9e', '#f6f1e6'], band = s / 4;
    for (let k = -4; k < 8; k++) {
      g.fillStyle = cols[((k % 4) + 4) % 4];
      g.beginPath(); g.moveTo(k * band, 0); g.lineTo(k * band + band, 0); g.lineTo(k * band + band + s, s); g.lineTo(k * band + s, s); g.fill();
    }
  }, [1, 2]);

  const add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const rbox = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));

  const world = new THREE.Group();
  scene.add(world);
  const pops = []; // Elemente, die beim Start "aufploppen"
  const group = (x, y, z, ry = 0, delay = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z); g.rotation.y = ry;
    world.add(g);
    pops.push({ g, delay });
    return g;
  };

  // ---------- Raum ----------
  const shell = group(0, 0, 0, 0, 0);
  const slab = add(shell, rbox(13.2, 0.5, 9.2, 0.12), M.darkWood, 0, -0.25, 0);
  slab.castShadow = false;
  const floor = add(shell, new THREE.PlaneGeometry(12.9, 8.9), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55 }), 0, 0.002, 0, false);
  floor.rotation.x = -Math.PI / 2;
  add(shell, new THREE.BoxGeometry(13.26, 0.05, 9.26), M.gold, 0, -0.06, 0, false);
  const wallH = 2.9;
  add(shell, new THREE.BoxGeometry(13.2, wallH, 0.22), mWall, 0, wallH / 2, -4.49);
  add(shell, new THREE.BoxGeometry(0.22, wallH, 9.2), mWall, -6.49, wallH / 2, 0);
  add(shell, new THREE.BoxGeometry(13.24, 0.06, 0.26), M.gold, 0, wallH, -4.49);
  add(shell, new THREE.BoxGeometry(0.26, 0.06, 9.24), M.gold, -6.49, wallH, 0);
  add(shell, new THREE.BoxGeometry(13.2, 0.14, 0.05), M.darkWood, 0, 0.07, -4.36);
  add(shell, new THREE.BoxGeometry(0.05, 0.14, 9.2), M.darkWood, -6.36, 0.07, 0);

  // Neon-Schriftzug an der Rückwand
  const sign = tex(1024, 256, (g, w, h) => {
    g.font = 'italic 600 120px "Cormorant Garamond", Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(120,160,255,.95)'; g.shadowBlur = 28;
    g.fillStyle = '#e8eeff';
    g.fillText('Hood Barber 32', w / 2, h / 2);
    g.shadowBlur = 0; g.fillText('Hood Barber 32', w / 2, h / 2);
  });
  add(shell, new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshBasicMaterial({ map: sign, transparent: true, toneMapped: false }), 0.9, 2.25, -4.37, false);

  // Bilderrahmen
  [[-4.6, 1.85, 0.6, 0.8], [-3.7, 1.7, 0.5, 0.6], [3.2, 1.75, 0.7, 0.9]].forEach(([x, y, w, h]) => {
    add(shell, new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.04), M.gold, x, y, -4.36);
    add(shell, new THREE.PlaneGeometry(w, h), clay(0x2a2f45, 0.9), x, y, -4.335, false);
  });

  // ---------- Möbel-Bausteine ----------
  function barberChair(recline = 0) {
    const c = new THREE.Group();
    add(c, new THREE.CylinderGeometry(0.32, 0.36, 0.05, 32), M.chrome, 0, 0.025, 0);
    add(c, new THREE.CylinderGeometry(0.07, 0.09, 0.35, 20), M.chrome, 0, 0.22, 0);
    add(c, rbox(0.62, 0.16, 0.6, 0.07), M.leather, 0, 0.46, 0.02);
    const back = new THREE.Group();
    back.position.set(0, 0.5, -0.26);
    back.rotation.x = -0.12 - recline;
    add(back, rbox(0.58, 0.72, 0.12, 0.06), M.leather, 0, 0.38, 0);
    add(back, rbox(0.32, 0.14, 0.12, 0.05), M.leather, 0, 0.86, 0.02);
    c.add(back);
    [-1, 1].forEach((s) => {
      add(c, rbox(0.09, 0.07, 0.52, 0.03), M.leather, 0.34 * s, 0.68, 0.03);
      add(c, new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), M.chrome, 0.34 * s, 0.6, 0.2);
    });
    add(c, rbox(0.42, 0.04, 0.18, 0.02), M.chrome, 0, 0.14, 0.52).rotation.x = 0.25;
    return c;
  }

  function ringLight(parent, x, y, z, r = 0.55) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    add(g, new THREE.TorusGeometry(r, 0.035, 16, 80), M.gold).rotation.x = Math.PI / 2;
    add(g, new THREE.TorusGeometry(r - 0.045, 0.014, 8, 80), M.glow, 0, -0.01, 0, false).rotation.x = Math.PI / 2;
    add(g, new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), M.gold, 0, 0.25, 0, false);
    parent.add(g);
    return g;
  }

  function mirror(parent, x, z) {
    add(parent, new THREE.BoxGeometry(0.05, 1.25, 0.95), M.gold, x, 1.55, z);
    add(parent, new THREE.PlaneGeometry(0.85, 1.15), new THREE.MeshStandardMaterial({ color: 0x9fb4d4, metalness: 1, roughness: 0.06 }), x + 0.03, 1.55, z, false).rotation.y = Math.PI / 2;
    add(parent, rbox(0.4, 0.08, 1.1, 0.02), M.darkWood, x + 0.2, 0.95, z);
    [0xe2c275, 0x15161b, 0xf5f2ea, 0x1d3a9e].forEach((col, i) => {
      add(parent, new THREE.CylinderGeometry(0.035, 0.035, 0.14 + (i % 2) * 0.05, 12), clay(col, 0.35), x + 0.2, 1.06 + (i % 2) * 0.025, z - 0.3 + i * 0.17);
    });
  }

  // ---------- Stationen ----------
  const people = [];
  const station1 = group(-4.95, 0, -2.4, Math.PI / 2, 0.25);
  station1.add(barberChair());
  mirror(shell, -6.36, -2.4);
  ringLight(shell, -4.95, 2.55, -2.4);
  const station2 = group(-4.95, 0, 0.6, Math.PI / 2, 0.35);
  station2.add(barberChair(0.35));
  mirror(shell, -6.36, 0.6);
  ringLight(shell, -4.95, 2.55, 0.6);

  // Waschplatz an der Rückwand
  const wash = group(-2.4, 0, -3.55, 0, 0.45);
  wash.add(barberChair(0.55));
  add(wash, rbox(0.7, 0.75, 0.5, 0.08), M.black, 0, 0.37, -0.62);
  add(wash, new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.marble, 0, 0.98, -0.6).scale.set(1.1, 0.6, 0.9);
  add(wash, new THREE.CylinderGeometry(0.018, 0.018, 0.3, 10), M.chrome, 0, 1.2, -0.82);
  ringLight(shell, -2.4, 2.55, -3.3, 0.45);

  // Lounge: Chesterfield
  const lounge = group(1.2, 0, -3.6, 0, 0.55);
  add(lounge, new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }), 0, 0.01, 1.05, false).rotation.x = -Math.PI / 2;
  add(lounge, rbox(2.4, 0.42, 0.95, 0.1), M.leather, 0, 0.21, 0);
  add(lounge, rbox(2.4, 0.62, 0.28, 0.12), M.leather, 0, 0.62, -0.36);
  [-1, 1].forEach((s) => add(lounge, rbox(0.28, 0.66, 0.95, 0.12), M.leather, 1.2 * s, 0.33, 0));
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) add(lounge, new THREE.SphereGeometry(0.018, 8, 6), M.black, -0.95 + i * 0.24 + (j % 2) * 0.12, 0.55 + j * 0.18, -0.215, false);
  [[-1.0, -0.2], [0.95, 0.25]].forEach(([x, r]) => {
    add(lounge, rbox(0.44, 0.42, 0.14, 0.06), M.yellow, x, 0.66, -0.12).rotation.set(-0.2, r, r * 0.4);
  });
  add(lounge, new THREE.CylinderGeometry(0.34, 0.34, 0.04, 32), M.marble, 0, 0.42, 1.0);
  add(lounge, new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), M.gold, 0, 0.2, 1.0);
  add(lounge, new THREE.TorusGeometry(0.22, 0.015, 8, 30), M.gold, 0, 0.05, 1.0).rotation.x = Math.PI / 2;
  add(lounge, new THREE.CylinderGeometry(0.012, 0.012, 1.6, 8), M.gold, 1.65, 0.8, -0.25);
  add(lounge, new THREE.CylinderGeometry(0.16, 0.22, 0.3, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xfff6e2, emissive: 0xffe9c0, emissiveIntensity: 0.8, side: THREE.DoubleSide }), 1.65, 1.65, -0.25);

  // Billardtisch
  const pool = group(2.1, 0, 0.55, 0, 0.65);
  add(pool, rbox(2.5, 0.28, 1.45, 0.06), M.darkWood, 0, 0.68, 0);
  add(pool, new THREE.BoxGeometry(2.2, 0.04, 1.15), M.felt, 0, 0.82, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(pool, new THREE.CylinderGeometry(0.07, 0.05, 0.55, 12), M.darkWood, a * 1.05, 0.28, b * 0.55));
  [0xf2c11a, 0x1d3a9e, 0xb3121f, 0x4a1d6b, 0xe86a1a, 0x1f6b3a].forEach((col, i) => {
    const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), k = i - (row * (row + 1)) / 2;
    add(pool, new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.15 }), -0.55 - row * 0.08, 0.885, (k - row / 2) * 0.095);
  });
  const cueBall = add(pool, new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.15 }), 0.45, 0.885, 0);
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.018, 1.35, 10), clay(0xc9a46a, 0.4));
  cue.castShadow = true;
  world.add(cue);

  // Empfang
  const desk = group(4.5, 0, 2.6, 0, 0.75);
  add(desk, rbox(1.7, 1.0, 0.6, 0.06), M.darkWood, 0, 0.5, 0);
  add(desk, new THREE.BoxGeometry(1.74, 0.04, 0.64), M.gold, 0, 1.0, 0);
  add(desk, rbox(0.3, 0.36, 0.28, 0.04), M.black, -0.5, 1.2, -0.05);
  add(desk, new THREE.CylinderGeometry(0.05, 0.04, 0.09, 16), M.marble, 0.35, 1.065, 0.1);
  // Produktregal
  const shelf = group(4.9, 0, -4.15, 0, 0.6);
  for (let i = 0; i < 3; i++) {
    add(shelf, new THREE.BoxGeometry(1.5, 0.04, 0.32), M.darkWood, 0, 0.9 + i * 0.5, 0);
    for (let k = 0; k < 6; k++) add(shelf, new THREE.CylinderGeometry(0.05, 0.05, 0.18, 12), clay([0xe2c275, 0x15161b, 0xf3efe6, 0x1d3a9e][(k + i) % 4], 0.35), -0.6 + k * 0.24, 1.01 + i * 0.5, 0);
  }
  add(shelf, new THREE.BoxGeometry(1.6, 1.8, 0.05), clay(0x0e1530, 0.6), 0, 1.4, -0.17);

  // Barber Pole am Eingang
  const poleG = group(6.15, 0, 3.95, 0, 0.85);
  add(poleG, new THREE.CylinderGeometry(0.13, 0.13, 1.1, 32), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.25 }), 0, 1.0, 0);
  add(poleG, new THREE.CylinderGeometry(0.15, 0.15, 1.12, 32, 1, true), new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0.05, thickness: 0.1, transparent: true }), 0, 1.0, 0, false);
  add(poleG, new THREE.SphereGeometry(0.17, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.gold, 0, 1.56, 0);
  add(poleG, new THREE.CylinderGeometry(0.17, 0.2, 0.12, 24), M.gold, 0, 0.42, 0);
  add(poleG, new THREE.CylinderGeometry(0.04, 0.04, 0.42, 12), M.gold, 0, 0.2, 0);

  // Pflanzen
  [[-5.9, -3.9], [5.9, -0.6], [-0.5, -3.9]].forEach(([x, z], i) => {
    const p = group(x, 0, z, 0, 0.9 + i * 0.05);
    add(p, new THREE.CylinderGeometry(0.2, 0.15, 0.42, 20), M.black, 0, 0.21, 0);
    for (let k = 0; k < 7; k++) add(p, new THREE.SphereGeometry(0.16, 12, 8), M.plant, Math.cos(k) * 0.13, 0.6 + (k % 3) * 0.17, Math.sin(k * 1.7) * 0.13).scale.set(0.8, 1.3, 0.8);
  });

  // ---------- Figuren ----------
  const SKIN = [0xe3b48c, 0xc68a5a, 0x8d5a36, 0xf0c9a5, 0xb07a52];
  const mkSeated = (parent, opts, lean = 0, seatY = 0.6) => {
    const p = makePerson(opts);
    parent.add(p.root);
    p.body.position.set(0, seatY, 0.02);
    p.body.rotation.x = -lean;
    people.push(p);
    return p;
  };
  const standing = (opts, parent = world) => { const p = makePerson(opts); parent.add(p.root); people.push(p); return p; };

  // 01 Haarschnitt
  const c1 = mkSeated(station1, { skin: SKIN[0], hair: 0x2a1b12, hairStyle: 'short', cape: true });
  const b1 = standing({ skin: SKIN[2], top: 0x14151a, bottom: 0x1d2433, hair: 0x0f0b08, beard: 0x0f0b08, hairStyle: 'fade' });
  const clipper = new THREE.Group();
  add(clipper, rbox(0.07, 0.17, 0.05, 0.02), M.black);
  add(clipper, new THREE.BoxGeometry(0.075, 0.02, 0.055), M.gold, 0, 0.095, 0);
  world.add(clipper);

  // 02 Bart
  const c2 = mkSeated(station2, { skin: SKIN[1], hair: 0x1a120d, hairStyle: 'fade', beard: 0x1a120d, cape: true }, 0.35);
  const b2 = standing({ skin: SKIN[3], top: 0x14151a, bottom: 0x2a2f3a, hair: 0x3a2617, beard: 0x3a2617, hairStyle: 'bun' });
  const razor = new THREE.Group();
  add(razor, rbox(0.03, 0.12, 0.02, 0.008), M.black, 0, -0.04, 0);
  add(razor, new THREE.BoxGeometry(0.012, 0.1, 0.035), M.chrome, 0, 0.06, 0.01);
  world.add(razor);
  const foam = new THREE.Group();
  for (let i = 0; i < 6; i++) add(foam, new THREE.SphereGeometry(0.035 + Math.random() * 0.02, 10, 8), M.marble, (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.03, false);
  c2.head.add(foam);
  foam.position.set(-0.13, -0.09, 0.12);

  // 03 Waschen
  const c3 = mkSeated(wash, { skin: SKIN[4], hair: 0x1b1310, hairStyle: 'curly', cape: true }, 0.75, 0.58);
  const b3 = standing({ skin: SKIN[0], top: 0x1d3a9e, bottom: 0x1d2433, hair: 0x1a120d, hairStyle: 'fade', beard: 0x1a120d });

  // 04 Lounge
  const l1 = standing({ skin: SKIN[2], top: 0xf2efe7, bottom: 0x2b3a58, hair: 0x0f0b08, hairStyle: 'curly', shoes: 0xf5f5f5 }, lounge);
  l1.root.position.set(-0.45, 0, 0.05);
  l1.body.position.set(0, 0.52, 0);
  l1.body.rotation.x = -0.12;
  const phone = add(l1.body, rbox(0.08, 0.15, 0.015, 0.01), M.black, 0, 0.3, 0.3, false);
  phone.rotation.x = -0.9;
  const l2 = standing({ skin: SKIN[3], top: 0x6b4a2b, bottom: 0x22262f, hair: 0x5a3b22, hairStyle: 'short', beard: 0x5a3b22 }, lounge);
  l2.root.position.set(0.55, 0, 0.05);
  l2.body.position.set(0, 0.52, 0);
  const cup = add(l2.body, new THREE.CylinderGeometry(0.04, 0.032, 0.08, 14), M.marble, 0.2, 0.42, 0.3, false);

  // 05 Billard-Spieler
  const pl = standing({ skin: SKIN[1], top: 0xf2c11a, bottom: 0x1d2433, hair: 0x120d0a, hairStyle: 'fade' });
  pl.root.position.set(3.35, 0, 1.55);
  pl.root.rotation.y = Math.PI + 0.35;

  // 06 Empfang
  const rc = standing({ skin: SKIN[4], top: 0x14151a, bottom: 0x1d2433, hair: 0x0f0b08, hairStyle: 'fade', beard: 0x0f0b08 }, desk);
  rc.root.position.set(0.1, 0, -0.6);

  // ---------- Partikel: Haare, Dampf, Schaum ----------
  function particlePool(count, color, size, opacity = 1) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3).fill(-99);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false }));
    pts.frustumCulled = false;
    world.add(pts);
    const vel = new Float32Array(count * 3), life = new Float32Array(count);
    let next = 0;
    return {
      emit(p, v, l) {
        const i = next; next = (next + 1) % count;
        pos.set([p.x, p.y, p.z], i * 3); vel.set([v.x, v.y, v.z], i * 3); life[i] = l;
      },
      update(dt, gravity, floorY = 0) {
        for (let i = 0; i < count; i++) {
          if (life[i] <= 0) continue;
          life[i] -= dt;
          vel[i * 3 + 1] += gravity * dt;
          for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k] * dt;
          if (pos[i * 3 + 1] < floorY) { pos[i * 3 + 1] = floorY; vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0; }
          if (life[i] <= 0) pos[i * 3 + 1] = -99;
        }
        geo.attributes.position.needsUpdate = true;
      },
    };
  }
  const hairBits = particlePool(140, 0x24180f, 0.035);
  const steam = particlePool(40, 0xffffff, 0.09, 0.35);
  const bubbles = particlePool(40, 0xffffff, 0.06, 0.8);

  // ---------- Licht ----------
  scene.add(new THREE.HemisphereLight(0xc8d4ff, 0x3a2614, 0.75));
  const sun = new THREE.DirectionalLight(0xffe6c2, 2.3);
  sun.position.set(7, 13, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile() ? 1024 : 2048, mobile() ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  [[-4.95, 2.3, -2.4], [-4.95, 2.3, 0.6], [2.1, 2.0, 0.55], [1.2, 1.8, -3.1]].forEach(([x, y, z]) => {
    const l = new THREE.PointLight(0xffd9a0, 3.2, 4.5, 1.6);
    l.position.set(x, y, z);
    scene.add(l);
  });

  // ---------- Hotspots & Kamera ----------
  const tmp = V(), tmp2 = V(), tmp3 = V();
  const headOf = (p, out) => p.head.getWorldPosition(out);
  const hotspots = [
    { id: 'schnitt', n: '01', at: () => headOf(c1, V()).add(V(0, 0.55, 0)), view: { az: 1.25, polar: 1.1, r: 7 } },
    { id: 'bart', n: '02', at: () => headOf(c2, V()).add(V(0, 0.55, 0)), view: { az: 1.15, polar: 1.08, r: 7 } },
    { id: 'waschen', n: '03', at: () => headOf(c3, V()).add(V(0, 0.6, 0)), view: { az: 0.45, polar: 1.05, r: 7 } },
    { id: 'lounge', n: '04', at: () => V(1.2, 1.75, -3.4), view: { az: 0.2, polar: 1.1, r: 8 } },
    { id: 'billard', n: '05', at: () => V(2.1, 1.45, 0.55), view: { az: 0.75, polar: 1.0, r: 8 } },
    { id: 'empfang', n: '06', at: () => V(4.5, 2.05, 2.6), view: { az: 0.35, polar: 1.1, r: 7.5 } },
  ];
  const overview = () => (mobile() ? { target: V(-1.1, 0.3, -0.4), az: 0.62, polar: 0.9, r: 38 } : { target: V(-0.3, 0.2, -0.5), az: 0.7, polar: 0.98, r: 17.5 });
  const cam = { target: overview().target.clone(), az: -0.4, polar: 0.12, r: 42 }; // Start steil von oben
  let tween = null, currentView = 'overview';
  function flyTo(id, duration = 1.6) {
    let to;
    if (id === 'overview') to = overview();
    else {
      const h = hotspots.find((x) => x.id === id);
      to = Object.assign({}, h.view, { target: h.at().add(V(0, -0.65, 0)) });
      if (mobile()) to.r *= 1.3;
    }
    tween = { from: { target: cam.target.clone(), az: cam.az, polar: cam.polar, r: cam.r }, to, t: 0, d: reducedMotion ? 0.001 : duration };
  }
  flyTo('overview', 2.8);

  // Ziehen zum Drehen (horizontal), vertikales Scrollen bleibt frei
  const drag = { on: false, x: 0, off: 0, vel: 0 };
  const shift = { x: 0, y: 0, tx: 0, ty: 0 }; // verschiebt das Bild, damit das Panel nichts verdeckt
  canvas.addEventListener('pointerdown', (e) => { drag.on = true; drag.x = e.clientX; });
  window.addEventListener('pointerup', () => { drag.on = false; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag.on) return;
    const dx = e.clientX - drag.x; drag.x = e.clientX;
    drag.off = THREE.MathUtils.clamp(drag.off - dx * 0.004, -0.6, 0.6);
  });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = mobile() ? 34 : 30;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', () => { resize(); if (!tween && currentView === 'overview') flyTo('overview', 0.6); });

  // ---------- Animation ----------
  const clock = new THREE.Clock();
  let running = false, visible = true, first = true, elapsed = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) loop(); }).observe(stage);
  const P = { fwd: V(0, 0, 1), down: V(0, -1, 0), out: V(1, 0, 0), knee: V(0, 1, 1).normalize() };

  function animatePeople(t, dt) {
    const m = reducedMotion ? 0.15 : 1;
    people.forEach((p) => blink(p, t));

    // Sitzende Kunden: Beine auf der Fussstütze
    [c1, c2, c3].forEach((c, i) => {
      [-1, 1].forEach((s) => step(c, s, V(0.12 * s, 0.17, 0.56), P.knee));
      c.head.rotation.y = Math.sin(t * 0.4 + i) * 0.12 * m;
    });

    // 01: Barber schneidet mit Clipper und läuft langsam um den Kunden
    {
      const phi = -0.25 + Math.sin(t * 0.32) * 0.75 * m;
      station1.localToWorld(tmp.set(Math.cos(phi) * 0.62, 0, Math.sin(phi) * 0.62 - 0.05));
      b1.root.position.copy(tmp);
      const head = headOf(c1, tmp2);
      b1.root.rotation.y = Math.atan2(head.x - tmp.x, head.z - tmp.z);
      b1.body.rotation.x = 0.18;
      b1.head.rotation.x = 0.35;
      const side = tmp3.subVectors(tmp, head).setY(0).normalize();
      const sweep = Math.sin(t * 2.6) * 0.5 * m;
      const target = head.clone().addScaledVector(side, 0.2).add(V(0, 0.02 + Math.sin(t * 5.2) * 0.07 * m, 0));
      target.addScaledVector(V(-side.z, 0, side.x), sweep * 0.16);
      reach(b1, 1, target, P.down);
      clipper.position.copy(target).addScaledVector(side, 0.02);
      clipper.lookAt(head);
      clipper.rotateX(Math.PI / 2);
      reach(b1, -1, head.clone().add(V(0, 0.2, 0)).addScaledVector(side, 0.06), P.out);
      [-1, 1].forEach((s) => step(b1, s, V(0.12 * s, 0.04, 0.02), P.fwd));
      if (!reducedMotion && Math.random() < 0.7) hairBits.emit(target, V((Math.random() - 0.5) * 0.4, 0.2, (Math.random() - 0.5) * 0.4), 2.2);
    }

    // 02: Rasur mit dem Messer entlang der Wange
    {
      station2.localToWorld(tmp.set(0.55, 0, 0.15));
      b2.root.position.copy(tmp);
      const head = headOf(c2, tmp2);
      b2.root.rotation.y = Math.atan2(head.x - tmp.x, head.z - tmp.z);
      b2.body.rotation.x = 0.32;
      b2.head.rotation.x = 0.4;
      const saw = reducedMotion ? 0.4 : (t * 0.9) % 1;
      const pt = c2.head.localToWorld(V(0.17, 0.02 - saw * 0.16, 0.1));
      reach(b2, 1, pt, P.down);
      razor.position.copy(pt);
      c2.head.getWorldQuaternion(razor.quaternion);
      razor.rotateZ(0.5);
      reach(b2, -1, c2.head.localToWorld(V(-0.05, 0.18, 0.05)), P.out);
      [-1, 1].forEach((s) => step(b2, s, V(0.12 * s, 0.04, 0.02), P.fwd));
      foam.scale.setScalar(0.8 + Math.sin(t * 0.5) * 0.15);
    }

    // 03: Haare waschen, Hände massieren
    {
      wash.localToWorld(tmp.set(0.62, 0, -0.25));
      b3.root.position.copy(tmp);
      const head = headOf(c3, tmp2);
      b3.root.rotation.y = Math.atan2(head.x - tmp.x, head.z - tmp.z);
      b3.body.rotation.x = 0.35;
      b3.head.rotation.x = 0.45;
      [-1, 1].forEach((s) => {
        const a = t * 3 * m + (s > 0 ? Math.PI : 0);
        reach(b3, s, c3.head.localToWorld(V(0.12 * s + Math.cos(a) * 0.03, 0.14 + Math.sin(a) * 0.03, -0.02)), V(s, 0, 0));
        step(b3, s, V(0.12 * s, 0.04, 0.02), P.fwd);
      });
      if (!reducedMotion && Math.random() < 0.15) bubbles.emit(head.clone().add(V((Math.random() - 0.5) * 0.25, 0.15, (Math.random() - 0.5) * 0.2)), V(0, 0.25, 0), 1.6);
    }

    // 04: Lounge – Handy, Bein wippen, Kaffee trinken
    {
      const look = (t % 9) > 7.5 ? -0.35 : 0;
      l1.head.rotation.x = 0.4 + Math.sin(t * 0.25) * 0.08 * m + look;
      reachLocal(l1, -1, V(-0.06, 0.28, 0.3), P.down);
      reachLocal(l1, 1, V(0.06, 0.28 + Math.sin(t * 6) * 0.01 * m, 0.3), P.down);
      step(l1, -1, V(-0.14, 0.05, 0.62), P.knee);
      step(l1, 1, V(-0.02, 0.32 + Math.sin(t * 3) * 0.05 * m, 0.62), P.knee);

      const sip = Math.max(0, Math.sin(t * 0.6)) ** 6;
      const cupPos = V(0.18, 0.4 + sip * 0.36, 0.3 - sip * 0.08);
      cup.position.copy(cupPos);
      reachLocal(l2, 1, cupPos.clone().add(V(0.03, -0.02, 0)), P.down);
      reachLocal(l2, -1, V(-0.2, 0.15, 0.25), V(-1, 0, 0));
      l2.head.rotation.x = -sip * 0.3;
      l2.head.rotation.y = Math.sin(t * 0.3) * 0.3 * m;
      [-1, 1].forEach((s) => step(l2, s, V(0.16 * s, 0.05, 0.6), P.knee));
      if (!reducedMotion && Math.random() < 0.08) { l2.body.localToWorld(tmp.copy(cupPos).add(V(0, 0.06, 0))); steam.emit(tmp, V(0, 0.22, 0), 1.4); }
    }

    // 05: Billard – ausholen und stossen
    {
      const cyc = (t % 4.5) / 4.5;
      let pull;
      if (cyc < 0.6) pull = 0.08 + 0.08 * Math.sin(cyc * Math.PI * 4);
      else if (cyc < 0.66) pull = 0.18;
      else if (cyc < 0.7) pull = THREE.MathUtils.lerp(0.18, -0.06, (cyc - 0.66) / 0.04);
      else pull = -0.06;
      pull *= m;
      pl.body.position.y = 0.84;
      pl.body.rotation.x = 0.85;
      pl.head.rotation.x = -0.65;
      const ball = cueBall.getWorldPosition(tmp2);
      const dir = tmp3.set(ball.x - pl.root.position.x, 0, ball.z - pl.root.position.z).normalize();
      const tip = ball.clone().addScaledVector(dir, -(0.06 + pull));
      tip.y = 0.9;
      const butt = tip.clone().addScaledVector(dir, -1.3).add(V(0, 0.18, 0));
      cue.position.copy(tip).add(butt).multiplyScalar(0.5);
      cue.quaternion.setFromUnitVectors(V(0, 1, 0), tip.clone().sub(butt).normalize());
      reach(pl, -1, tip.clone().addScaledVector(dir, -0.25).add(V(0, -0.02, 0)), P.out);
      reach(pl, 1, tip.clone().addScaledVector(dir, -1.05).add(V(0, 0.13, 0)), P.down);
      [-1, 1].forEach((s) => step(pl, s, V(0.16 * s, 0.04, s > 0 ? -0.15 : 0.12), P.fwd));
      const roll = cyc > 0.7 ? easeInOut(Math.min(1, (cyc - 0.7) / 0.25)) : 0;
      cueBall.position.x = 0.45 - roll * 0.85 * m;
      cueBall.rotation.z = roll * 12;
    }

    // 06: Empfang – winkt ab und zu
    {
      const wave = Math.max(0, Math.sin(t * 0.5)) ** 4;
      rc.body.rotation.y = Math.sin(t * 0.2) * 0.2 * m;
      reachLocal(rc, -1, V(-0.25, 0.12, 0.35), P.down);
      reachLocal(rc, 1, V(0.32 + Math.sin(t * 9) * 0.06 * wave * m, 0.25 + wave * 0.6, 0.15), V(0.3, -1, 0).normalize());
      rc.head.rotation.z = Math.sin(t * 0.5) * 0.08 * m;
      [-1, 1].forEach((s) => step(rc, s, V(0.12 * s, 0.04, 0.02), P.fwd));
      if (!reducedMotion && Math.random() < 0.06) { desk.localToWorld(tmp.set(0.35, 1.13, 0.1)); steam.emit(tmp, V(0, 0.2, 0), 1.5); }
    }

    people.forEach((p, i) => { p.torso.scale.y = 1 + Math.sin(t * 2 + i) * 0.015 * m; }); // Atmen

    hairBits.update(dt, -2.4, 0.01);
    steam.update(dt, 0.15, -99);
    bubbles.update(dt, 0.05, -99);
    stripes.offset.y -= dt * 0.25 * m;
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    const t = elapsed;

    // Möbel ploppen beim Start nacheinander auf
    pops.forEach(({ g, delay }) => {
      const k = reducedMotion ? 1 : THREE.MathUtils.clamp((t - delay) / 0.7, 0, 1);
      g.scale.setScalar(k === 0 ? 0.0001 : easeOutBack(k));
    });
    const showLoose = reducedMotion || t > 0.9;
    [b1.root, b2.root, b3.root, pl.root, cue, clipper, razor].forEach((o) => { o.visible = showLoose; });

    animatePeople(t, dt);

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
    shift.x += (shift.tx - shift.x) * 0.06;
    shift.y += (shift.ty - shift.y) * 0.06;
    const W = stage.clientWidth, H = stage.clientHeight;
    if (Math.abs(shift.x) + Math.abs(shift.y) > 1e-4) camera.setViewOffset(W, H, shift.x * W, shift.y * H, W, H);
    else camera.clearViewOffset();
    const az = cam.az + drag.vel + (reducedMotion || tween ? 0 : Math.sin(t * 0.12) * 0.03);
    camera.position.set(
      cam.target.x + cam.r * Math.sin(cam.polar) * Math.sin(az),
      cam.target.y + cam.r * Math.cos(cam.polar),
      cam.target.z + cam.r * Math.sin(cam.polar) * Math.cos(az)
    );
    camera.lookAt(cam.target);

    renderer.render(scene, camera);
    if (api.onFrame) api.onFrame();
    if (first) { first = false; stage.classList.add('is-ready'); if (onReady) onReady(); }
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

  const proj = V();
  const api = {
    hotspots,
    onFrame: null,
    flyTo(id) { currentView = id; flyTo(id); },
    setShift(x, y) { shift.tx = x; shift.ty = y; },
    project(v) {
      proj.copy(v).project(camera);
      return { x: (proj.x * 0.5 + 0.5) * stage.clientWidth, y: (-proj.y * 0.5 + 0.5) * stage.clientHeight, behind: proj.z > 1 };
    },
    get busy() { return !!tween; },
  };
  loop();
  return api;
}
