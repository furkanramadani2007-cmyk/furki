// Möbel- und Requisiten-Bausteine für alle Branchen. Jede Funktion gibt eine Gruppe zurück (Ursprung am Boden).
import * as THREE from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { clay } from './chars.js';

export function makeKit(pal) {
  const M = {
    gold: new THREE.MeshStandardMaterial({ color: pal.metal, metalness: 1, roughness: 0.28 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd0d5dc, metalness: 1, roughness: 0.2 }),
    leather: new THREE.MeshStandardMaterial({ color: pal.furniture, roughness: 0.38, metalness: 0.05 }),
    wood: clay(0x5a3a22, 0.5),
    darkWood: clay(0x3a2417, 0.5),
    accent: clay(pal.accent, 0.65),
    accent2: clay(pal.accent2, 0.65),
    marble: new THREE.MeshStandardMaterial({ color: 0xf3f0ea, roughness: 0.15 }),
    white: clay(0xf6f3ec, 0.6),
    glow: new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffe2a6, emissiveIntensity: 2.4 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x9fc4ff, emissive: 0x6aa0ff, emissiveIntensity: 0.9 }),
    plant: clay(0x3f6b3a, 0.8),
    black: clay(0x15161b, 0.5),
    felt: clay(0x5b7a6a, 0.95),
    linen: clay(0xf1ece2, 0.9),
  };
  const rbox = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true;
    parent.add(m); return m;
  };
  const G = () => new THREE.Group();

  const P = {
    M, rbox, add, G,
    barberChair(recline = 0) {
      const c = G();
      add(c, new THREE.CylinderGeometry(0.32, 0.36, 0.05, 32), M.chrome, 0, 0.025, 0);
      add(c, new THREE.CylinderGeometry(0.07, 0.09, 0.35, 20), M.chrome, 0, 0.22, 0);
      add(c, rbox(0.62, 0.16, 0.6, 0.07), M.leather, 0, 0.46, 0.02);
      const back = G(); back.position.set(0, 0.5, -0.26); back.rotation.x = -0.12 - recline;
      add(back, rbox(0.58, 0.72, 0.12, 0.06), M.leather, 0, 0.38, 0);
      add(back, rbox(0.32, 0.14, 0.12, 0.05), M.leather, 0, 0.86, 0.02);
      c.add(back);
      [-1, 1].forEach((s) => add(c, rbox(0.09, 0.07, 0.52, 0.03), M.leather, 0.34 * s, 0.68, 0.03));
      add(c, rbox(0.42, 0.04, 0.18, 0.02), M.chrome, 0, 0.14, 0.52).rotation.x = 0.25;
      return c;
    },
    chair(mat = M.wood) {
      const c = G();
      add(c, rbox(0.46, 0.06, 0.46, 0.02), mat, 0, 0.46, 0);
      add(c, rbox(0.46, 0.5, 0.05, 0.02), mat, 0, 0.74, -0.21);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(c, new THREE.CylinderGeometry(0.02, 0.02, 0.46, 6), M.black, a * 0.19, 0.23, b * 0.19));
      return c;
    },
    stool() {
      const c = G();
      add(c, new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), M.leather, 0, 0.75, 0);
      add(c, new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), M.gold, 0, 0.375, 0);
      add(c, new THREE.TorusGeometry(0.15, 0.012, 6, 20), M.gold, 0, 0.3, 0).rotation.x = Math.PI / 2;
      return c;
    },
    sofa(w = 2.4, cushions = true) {
      const c = G();
      add(c, rbox(w, 0.42, 0.95, 0.1), M.leather, 0, 0.21, 0);
      add(c, rbox(w, 0.62, 0.28, 0.12), M.leather, 0, 0.62, -0.36);
      [-1, 1].forEach((s) => add(c, rbox(0.28, 0.66, 0.95, 0.12), M.leather, (w / 2) * s, 0.33, 0));
      if (cushions) [[-w * 0.36, -0.2], [w * 0.36, 0.25]].forEach(([x, r]) => add(c, rbox(0.44, 0.42, 0.14, 0.06), M.accent2, x, 0.66, -0.12).rotation.set(-0.2, r, r * 0.4));
      return c;
    },
    roundTable(r = 0.4, h = 0.75) {
      const c = G();
      add(c, new THREE.CylinderGeometry(r, r, 0.04, 28), M.marble, 0, h, 0);
      add(c, new THREE.CylinderGeometry(0.03, 0.03, h, 8), M.gold, 0, h / 2, 0);
      add(c, new THREE.CylinderGeometry(r * 0.5, r * 0.55, 0.03, 20), M.gold, 0, 0.015, 0);
      return c;
    },
    rectTable(w = 1.4, d = 0.8, h = 0.75, mat = M.wood) {
      const c = G();
      add(c, rbox(w, 0.05, d, 0.02), mat, 0, h, 0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(c, new THREE.CylinderGeometry(0.03, 0.03, h, 8), M.black, a * (w / 2 - 0.08), h / 2, b * (d / 2 - 0.08)));
      return c;
    },
    counter(w = 2.2, d = 0.7, h = 1.05) {
      const c = G();
      add(c, rbox(w, h, d, 0.05), M.darkWood, 0, h / 2, 0);
      add(c, new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.06), M.gold, 0, h, 0);
      add(c, new THREE.BoxGeometry(w * 0.9, 0.08, 0.02), M.accent, 0, h * 0.55, d / 2 + 0.01);
      return c;
    },
    shelf(w = 1.6, rows = 3, colors = [0xe2c275, 0x15161b, 0xf3efe6, 0x1d3a9e]) {
      const c = G();
      add(c, new THREE.BoxGeometry(w + 0.1, 1.9, 0.05), M.darkWood, 0, 1.15, -0.17);
      for (let i = 0; i < rows; i++) {
        add(c, new THREE.BoxGeometry(w, 0.04, 0.32), M.darkWood, 0, 0.6 + i * 0.5, 0);
        for (let k = 0; k < 6; k++) {
          const tall = (k + i) % 3 === 0;
          add(c, tall ? new THREE.CylinderGeometry(0.05, 0.05, 0.22, 12) : new THREE.BoxGeometry(0.14, 0.18, 0.12), clay(colors[(k + i) % colors.length], 0.35), -w / 2 + 0.15 + k * (w - 0.3) / 5, 0.72 + i * 0.5, 0);
        }
      }
      return c;
    },
    plant(scale = 1) {
      const c = G();
      add(c, new THREE.CylinderGeometry(0.2, 0.15, 0.42, 20), M.black, 0, 0.21, 0);
      for (let k = 0; k < 7; k++) add(c, new THREE.SphereGeometry(0.16, 12, 8), M.plant, Math.cos(k) * 0.13, 0.6 + (k % 3) * 0.17, Math.sin(k * 1.7) * 0.13).scale.set(0.8, 1.3, 0.8);
      c.scale.setScalar(scale);
      return c;
    },
    ringLight(r = 0.55) {
      const g = G();
      add(g, new THREE.TorusGeometry(r, 0.035, 16, 80), M.gold).rotation.x = Math.PI / 2;
      add(g, new THREE.TorusGeometry(r - 0.045, 0.014, 8, 80), M.glow, 0, -0.01, 0, false).rotation.x = Math.PI / 2;
      add(g, new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), M.gold, 0, 0.25, 0, false);
      return g;
    },
    pendant() {
      const g = G();
      add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.8, 4), M.black, 0, 0.4, 0, false);
      add(g, new THREE.ConeGeometry(0.22, 0.22, 20, 1, true), M.gold, 0, 0, 0);
      add(g, new THREE.SphereGeometry(0.07, 10, 8), M.glow, 0, -0.08, 0, false);
      return g;
    },
    wallMirror() {
      const g = G();
      add(g, new THREE.BoxGeometry(0.05, 1.25, 0.95), M.gold, 0, 1.55, 0);
      add(g, new THREE.PlaneGeometry(0.85, 1.15), new THREE.MeshStandardMaterial({ color: 0x9fb4d4, metalness: 1, roughness: 0.06 }), 0.03, 1.55, 0, false).rotation.y = Math.PI / 2;
      add(g, rbox(0.4, 0.08, 1.1, 0.02), M.darkWood, 0.2, 0.95, 0);
      return g;
    },
    laptop() {
      const g = G();
      add(g, rbox(0.34, 0.015, 0.24, 0.01), M.chrome, 0, 0, 0);
      const lid = add(g, rbox(0.34, 0.24, 0.012, 0.01), M.chrome, 0, 0.12, -0.12);
      lid.rotation.x = -0.25;
      add(g, new THREE.PlaneGeometry(0.3, 0.2), M.screen, 0, 0.12, -0.112, false).rotation.x = -0.25;
      return g;
    },
    monitor() {
      const g = G();
      add(g, rbox(0.6, 0.36, 0.03, 0.01), M.black, 0, 0.36, 0);
      add(g, new THREE.PlaneGeometry(0.55, 0.31), M.screen, 0, 0.36, 0.017, false);
      add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), M.black, 0, 0.1, -0.02);
      return g;
    },
    bed() {
      const g = G();
      add(g, rbox(1.7, 0.4, 2.1, 0.06), M.darkWood, 0, 0.2, 0);
      add(g, rbox(1.62, 0.2, 2.0, 0.08), M.linen, 0, 0.48, 0.02);
      add(g, rbox(1.66, 0.08, 1.3, 0.04), M.accent, 0, 0.6, 0.35);
      [-0.42, 0.42].forEach((x) => add(g, rbox(0.62, 0.16, 0.36, 0.07), M.white, x, 0.66, -0.75));
      add(g, rbox(1.8, 1.1, 0.12, 0.04), M.leather, 0, 0.55, -1.08);
      return g;
    },
    luggageCart() {
      const g = G();
      add(g, rbox(0.9, 0.05, 0.55, 0.02), M.gold, 0, 0.2, 0);
      [-1, 1].forEach((s) => add(g, new THREE.CylinderGeometry(0.015, 0.015, 1.3, 6), M.gold, s * 0.42, 0.85, -0.25));
      add(g, new THREE.TorusGeometry(0.42, 0.015, 6, 20, Math.PI), M.gold, 0, 1.5, -0.25);
      add(g, rbox(0.5, 0.42, 0.3, 0.04), M.accent, -0.15, 0.43, 0.05);
      add(g, rbox(0.34, 0.3, 0.24, 0.04), M.accent2, 0.25, 0.37, 0.02);
      return g;
    },
    treadmill() {
      const g = G();
      add(g, rbox(0.8, 0.18, 1.8, 0.05), M.black, 0, 0.09, 0);
      add(g, new THREE.BoxGeometry(0.62, 0.02, 1.6), clay(0x2a2c33, 0.9), 0, 0.19, 0);
      [-1, 1].forEach((s) => add(g, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), M.chrome, s * 0.36, 0.7, -0.75));
      add(g, rbox(0.8, 0.3, 0.1, 0.04), M.black, 0, 1.25, -0.78);
      return g;
    },
    weightBench() {
      const g = G();
      add(g, rbox(0.4, 0.12, 1.3, 0.04), M.leather, 0, 0.45, 0);
      add(g, new THREE.BoxGeometry(0.08, 0.45, 0.08), M.chrome, 0, 0.22, 0.45);
      add(g, new THREE.BoxGeometry(0.08, 0.45, 0.08), M.chrome, 0, 0.22, -0.45);
      [-1, 1].forEach((s) => add(g, new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), M.chrome, s * 0.45, 0.6, -0.55));
      return g;
    },
    barbell() {
      const g = G();
      add(g, new THREE.CylinderGeometry(0.02, 0.02, 1.6, 8), M.chrome, 0, 0, 0).rotation.z = Math.PI / 2;
      [-1, 1].forEach((s) => { add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.07, 20), M.black, s * 0.62, 0, 0).rotation.z = Math.PI / 2; });
      return g;
    },
    dumbbell() {
      const g = G();
      add(g, new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), M.chrome, 0, 0, 0).rotation.z = Math.PI / 2;
      [-1, 1].forEach((s) => { add(g, new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12), M.black, s * 0.13, 0, 0).rotation.z = Math.PI / 2; });
      return g;
    },
    coffeeMachine() {
      const g = G();
      add(g, rbox(0.5, 0.45, 0.4, 0.05), M.chrome, 0, 0.225, 0);
      add(g, rbox(0.5, 0.06, 0.42, 0.02), M.accent, 0, 0.47, 0);
      add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.08, 8), M.black, -0.1, 0.12, 0.22);
      return g;
    },
    cup() { const g = G(); add(g, new THREE.CylinderGeometry(0.04, 0.032, 0.08, 14), M.marble, 0, 0.04, 0, false); return g; },
    plate() { const g = G(); add(g, new THREE.CylinderGeometry(0.12, 0.1, 0.02, 18), M.white, 0, 0.01, 0, false); add(g, new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.accent2, 0, 0.02, 0, false); return g; },
    tray() { const g = G(); add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), M.gold, 0, 0, 0, false); add(g, new THREE.CylinderGeometry(0.04, 0.032, 0.08, 12), M.marble, 0.06, 0.05, 0, false); add(g, new THREE.CylinderGeometry(0.035, 0.03, 0.14, 12), clay(0xb3121f, 0.3), -0.07, 0.08, 0.03, false); return g; },
    pan() { const g = G(); add(g, new THREE.CylinderGeometry(0.14, 0.12, 0.05, 18), M.black, 0, 0, 0); add(g, new THREE.CylinderGeometry(0.015, 0.015, 0.3, 6), M.black, 0.27, 0.01, 0).rotation.z = Math.PI / 2; return g; },
    stove() {
      const g = G();
      add(g, rbox(1.4, 0.9, 0.7, 0.04), M.chrome, 0, 0.45, 0);
      [-0.35, 0.35].forEach((x) => add(g, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 18), M.black, x, 0.91, 0));
      add(g, rbox(1.4, 0.5, 0.5, 0.04), M.chrome, 0, 2.0, -0.1);
      return g;
    },
    billiard() {
      const g = G();
      add(g, rbox(2.5, 0.28, 1.45, 0.06), M.darkWood, 0, 0.68, 0);
      add(g, new THREE.BoxGeometry(2.2, 0.04, 1.15), M.felt, 0, 0.82, 0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(g, new THREE.CylinderGeometry(0.07, 0.05, 0.55, 12), M.darkWood, a * 1.05, 0.28, b * 0.55));
      [0xf2c11a, 0x1d3a9e, 0xb3121f, 0x4a1d6b, 0xe86a1a, 0x1f6b3a].forEach((col, i) => {
        const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), k = i - (row * (row + 1)) / 2;
        add(g, new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.15 }), -0.55 - row * 0.08, 0.885, (k - row / 2) * 0.095);
      });
      g.userData.cueBall = add(g, new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.15 }), 0.45, 0.885, 0);
      return g;
    },
    washBasin() {
      const g = P.barberChair(0.55);
      add(g, rbox(0.7, 0.75, 0.5, 0.08), M.black, 0, 0.37, -0.62);
      add(g, new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.marble, 0, 0.98, -0.6).scale.set(1.1, 0.6, 0.9);
      return g;
    },
    tool(kind) {
      const g = G();
      if (kind === 'clipper') { add(g, rbox(0.07, 0.17, 0.05, 0.02), M.black); add(g, new THREE.BoxGeometry(0.075, 0.02, 0.055), M.gold, 0, 0.095, 0); }
      if (kind === 'razor') { add(g, rbox(0.03, 0.12, 0.02, 0.008), M.black, 0, -0.04, 0); add(g, new THREE.BoxGeometry(0.012, 0.1, 0.035), M.chrome, 0, 0.06, 0.01); }
      if (kind === 'phone') add(g, rbox(0.08, 0.15, 0.015, 0.01), M.black);
      if (kind === 'cue') add(g, new THREE.CylinderGeometry(0.009, 0.018, 1.35, 10), clay(0xc9a46a, 0.4));
      if (kind === 'scanner') add(g, rbox(0.06, 0.16, 0.05, 0.02), M.black);
      if (kind === 'bag') { add(g, rbox(0.3, 0.34, 0.14, 0.03), M.accent); add(g, new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), M.black, 0, 0.17, 0); }
      return g;
    },
  };
  return P;
}
