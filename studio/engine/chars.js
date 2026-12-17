// Cartoon-Figuren aus einfachen Formen, mit Zwei-Knochen-IK für Arme und Beine.
// Alle Koordinaten sind lokal zur Figur (root). +z ist vorne.
import * as THREE from './vendor/three.module.js';

const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();

export const clay = (color, rough = 0.62) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });

function capsule(r, len, mat) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(len, 0.001), 6, 14), mat);
  m.castShadow = true;
  return m;
}

function orient(mesh, from, to) {
  _a.subVectors(to, from);
  mesh.position.copy(from).addScaledVector(_a, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, _a.normalize());
}

// Zwei-Knochen-Glied: start -> Gelenk -> Ende, Gelenk zeigt Richtung pole
class Limb {
  constructor(parent, { r1, r2, L1, L2, mat1, mat2, endMesh }) {
    this.L1 = L1; this.L2 = L2;
    this.upper = capsule(r1, L1 - r1 * 0.6, mat1);
    this.lower = capsule(r2, L2 - r2 * 0.6, mat2);
    parent.add(this.upper, this.lower);
    this.end = endMesh || null;
    if (this.end) parent.add(this.end);
    this.joint = new THREE.Vector3();
  }
  update(start, target, pole) {
    const { L1, L2 } = this;
    _b.subVectors(target, start);
    let d = _b.length();
    d = THREE.MathUtils.clamp(d, Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
    const dir = _b.normalize();
    const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    _c.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
    this.joint.copy(start).addScaledVector(dir, Math.cos(a) * L1).addScaledVector(_c, Math.sin(a) * L1);
    const end = _d.copy(start).addScaledVector(dir, d);
    orient(this.upper, start, this.joint);
    orient(this.lower, this.joint, end);
    if (this.end) this.end.position.copy(end);
  }
}

/**
 * opts: skin, top, bottom, hair, beard (Farbe oder null), hairStyle ('fade'|'curly'|'bun'|'short'|'bald'), cape (bool), shoes
 */
// Weiche: setzt app.js eine Fabrik (realistische .glb-Figuren, glbfig.js), entstehen damit alle Figuren; sonst die Cartoon-Figuren unten
export const figures = { factory: null };

export function makePerson(opts) {
  if (figures.factory) return figures.factory(opts);
  const o =Object.assign({ skin: 0xd9a27a, top: 0x1b1c22, bottom: 0x2b2f3a, hair: 0x1a120d, beard: null, hairStyle: 'fade', shoes: 0x111111, cape: false }, opts);
  const root = new THREE.Group();
  const body = new THREE.Group(); // Becken; wird für Sitzen/Lehnen bewegt
  body.position.y = 0.88;
  root.add(body);
  const mSkin = clay(o.skin, 0.55), mTop = clay(o.top), mBottom = clay(o.bottom), mHair = clay(o.hair, 0.8), mShoe = clay(o.shoes, 0.4);

  const torso = capsule(0.19, 0.32, o.cape ? clay(0x24262e, 0.7) : mTop);
  torso.position.y = 0.3;
  torso.scale.set(1.08, 1, 0.82);
  body.add(torso);
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), mBottom);
  hips.scale.set(1.15, 0.7, 0.9);
  hips.castShadow = true;
  body.add(hips);

  if (o.cape) {
    const cape = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.8, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f2128, roughness: 0.75, side: THREE.DoubleSide }));
    cape.position.set(0, 0.2, 0.06);
    cape.castShadow = true;
    body.add(cape);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 20), clay(0xe2c275, 0.4));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.6;
    body.add(collar);
  }

  const neck = capsule(0.06, 0.08, mSkin);
  neck.position.y = 0.62;
  body.add(neck);
  const head = new THREE.Group();
  head.position.y = 0.8;
  body.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), mSkin);
  skull.scale.set(0.95, 1.05, 1);
  skull.castShadow = true;
  head.add(skull);
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mSkin);
    ear.position.set(0.19 * s, -0.01, 0);
    ear.scale.set(0.6, 1, 0.8);
    head.add(ear);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), mSkin);
  nose.position.set(0, -0.02, 0.2);
  head.add(nose);
  const eyeMat = clay(0x15110f, 0.3);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), eyeMat);
    e.position.set(0.075 * s, 0.04, 0.178);
    head.add(e);
    const brow = capsule(0.012, 0.06, mHair);
    brow.rotation.z = Math.PI / 2 + s * 0.12;
    brow.position.set(0.075 * s, 0.1, 0.176);
    head.add(brow);
    return e;
  });

  if (o.hairStyle !== 'bald') {
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.212, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), mHair);
    top.position.y = 0.02;
    top.rotation.x = -0.18;
    top.castShadow = true;
    head.add(top);
    if (o.hairStyle === 'fade') {
      const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), mHair);
      quiff.position.set(0, 0.17, 0.05);
      quiff.scale.set(1.1, 0.55, 1.1);
      head.add(quiff);
    } else if (o.hairStyle === 'curly') {
      for (let i = 0; i < 9; i++) {
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mHair);
        const a = (i / 9) * Math.PI * 2;
        c.position.set(Math.cos(a) * 0.12, 0.17, Math.sin(a) * 0.11);
        head.add(c);
      }
    } else if (o.hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), mHair);
      bun.position.set(0, 0.2, -0.12);
      head.add(bun);
    }
  }
  let beard = null;
  if (o.beard) {
    const mBeard = clay(o.beard, 0.85);
    beard = new THREE.Group();
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16, Math.PI * 0.05, Math.PI * 0.9, Math.PI * 0.45, Math.PI * 0.55), mBeard);
    chin.rotation.y = 0;
    chin.position.set(0, 0, 0.035);
    chin.scale.set(1.05, 1.1, 1.05);
    beard.add(chin);
    const stache = capsule(0.022, 0.09, mBeard);
    stache.rotation.z = Math.PI / 2;
    stache.position.set(0, -0.075, 0.19);
    beard.add(stache);
    head.add(beard);
  }

  const hand = () => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), mSkin); h.castShadow = true; return h; };
  const foot = () => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), mShoe); f.scale.set(0.9, 0.6, 1.6); f.castShadow = true; return f; };
  const arms = o.cape ? null : [0, 1].map(() => new Limb(body, { r1: 0.06, r2: 0.05, L1: 0.27, L2: 0.26, mat1: mTop, mat2: mSkin, endMesh: hand() }));
  const legs = [0, 1].map(() => new Limb(root, { r1: 0.075, r2: 0.065, L1: 0.42, L2: 0.42, mat1: mBottom, mat2: mBottom, endMesh: foot() }));

  return { root, body, head, torso, eyes, beard, arms, legs, blinkAt: Math.random() * 4 };
}

const tmpS = new THREE.Vector3(), tmpT = new THREE.Vector3(), tmpH = new THREE.Vector3();

// Arm s (-1 links, +1 rechts) zu einem Weltpunkt führen
export function reach(p, s, worldTarget, pole) {
  if (p.glb) return p.glb.reach(s, worldTarget, pole);
  if (!p.arms) return;
  p.root.updateMatrixWorld(true);
  tmpS.set(0.21 * s, 0.5, 0);
  tmpT.copy(worldTarget);
  p.body.worldToLocal(tmpT);
  p.arms[s < 0 ? 0 : 1].update(tmpS, tmpT, pole);
}
// Arm zu einem Punkt in Body-Koordinaten führen
export function reachLocal(p, s, localTarget, pole) {
  if (p.glb) return p.glb.reachLocal(s, localTarget, pole);
  if (!p.arms) return;
  tmpS.set(0.21 * s, 0.5, 0);
  p.arms[s < 0 ? 0 : 1].update(tmpS, localTarget, pole);
}
// Bein s zu einem Fusspunkt in Root-Koordinaten führen; Hüfte folgt dem Becken
export function step(p, s, localFoot, pole) {
  if (p.glb) return p.glb.step(s, localFoot, pole);
  p.body.updateMatrix();
  tmpH.set(0.1 * s, -0.02, 0).applyMatrix4(p.body.matrix);
  p.legs[s < 0 ? 0 : 1].update(tmpH, localFoot, pole);
}

export function blink(p, t) {
  if (p.glb) return;
  const phase = (t + p.blinkAt) % 4.2;
  const sy = phase < 0.12 ? 0.15 : 1;
  p.eyes.forEach((e) => { e.scale.y = sy; });
}
