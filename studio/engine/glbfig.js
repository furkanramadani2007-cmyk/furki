// Realistische Figuren: lädt rigged Menschen-Modelle (.glb, Mixamo-Skelett) und gibt dieselbe Schnittstelle wie makePerson() in chars.js.
// Die Stationen in kits.js bleiben unverändert: sie setzen body/head und rufen reach()/step() auf – hier steuern diese Aufrufe die Knochen.
import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { clone } from './vendor/SkeletonUtils.js';

const HIPS_Y = 0.88;            // gleiche Beckenhöhe wie die gezeichneten Figuren, damit Stühle, Bänke und Geräte passen
const templates = [];
let counter = 0;

export const hasFigureModels = () => templates.length > 0;

// "mixamorig:LeftArm" / "mixamorigLeftArm" / "LeftArm" → "leftarm"
const norm = (n) => n.replace(/[^a-z0-9]/gi, '').replace(/^mixamorig/i, '').toLowerCase();
function bonesOf(obj) { const m = {}; obj.traverse((o) => { if (o.isBone) m[norm(o.name)] = o; }); return m; }
const NEED = ['hips', 'head', 'headtopend', 'leftarm', 'leftforearm', 'lefthand', 'rightarm', 'rightforearm', 'righthand', 'leftupleg', 'leftleg', 'leftfoot', 'rightupleg', 'rightleg', 'rightfoot'];

export async function loadFigureModels(urls) {
  const loader = new GLTFLoader();
  for (const u of urls) {
    try {
      const gltf = await loader.loadAsync(u);
      gltf.scene.updateMatrixWorld(true);
      const b = bonesOf(gltf.scene);
      const missing = NEED.filter((k) => !b[k]);
      if (missing.length) { console.warn(`Figur ${u}: Mixamo-Skelett erwartet, es fehlen ${missing.join(', ')}`); continue; }
      templates.push({ scene: gltf.scene, scale: HIPS_Y / b.hips.getWorldPosition(new THREE.Vector3()).y });
    } catch (e) { console.warn(`Figur ${u} nicht geladen: ${e.message}`); }
  }
  return templates.length;
}

const V3 = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _s = V3(), _m = V3(), _e = V3(), _qa = Q(), _qb = Q(), _qc = Q();

// Dreht `bone` so, dass die Richtung Knochen→child in die Welt-Richtung `want` zeigt
function aim(bone, child, want) {
  bone.getWorldPosition(_a); child.getWorldPosition(_b);
  _c.subVectors(_b, _a).normalize();
  _qa.setFromUnitVectors(_c, want.clone().normalize());
  bone.getWorldQuaternion(_qb).premultiply(_qa);
  bone.parent.getWorldQuaternion(_qc).invert();
  bone.quaternion.copy(_qc.multiply(_qb));
  bone.updateMatrixWorld(true);
}

// Zwei-Knochen-IK in Weltkoordinaten (gleiche Mathematik wie Limb.update in chars.js)
function twoBone(ch, targetW, poleW) {
  ch.u.quaternion.copy(ch.restU); ch.m.quaternion.copy(ch.restM);
  ch.u.updateMatrixWorld(true);
  ch.u.getWorldPosition(_s); ch.m.getWorldPosition(_m); ch.e.getWorldPosition(_e);
  const L1 = _s.distanceTo(_m), L2 = _m.distanceTo(_e);
  const dir = new THREE.Vector3().subVectors(targetW, _s);
  const d = THREE.MathUtils.clamp(dir.length(), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
  dir.normalize();
  const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const c = poleW.clone().addScaledVector(dir, -poleW.dot(dir));
  if (c.lengthSq() < 1e-6) c.set(0, 1, 0).addScaledVector(dir, -dir.y);
  c.normalize();
  const joint = _s.clone().addScaledVector(dir, Math.cos(a) * L1).addScaledVector(c, Math.sin(a) * L1);
  const end = _s.clone().addScaledVector(dir, d);
  aim(ch.u, ch.m, joint.clone().sub(_s));
  ch.m.getWorldPosition(_m);
  aim(ch.m, ch.e, end.clone().sub(_m));
}

export function makeGlbPerson(opts = {}) {
  const t = templates[counter++ % templates.length];
  const model = clone(t.scene);
  model.scale.setScalar(t.scale);
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });

  const root = new THREE.Group(); root.add(model);
  const body = new THREE.Group(); body.position.y = HIPS_Y; root.add(body);
  const head = new THREE.Group(); body.add(head);
  const torso = new THREE.Object3D();           // Platzhalter: kits.js lässt ihn "atmen"
  root.updateMatrixWorld(true);

  const B = bonesOf(model);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const toRoot = (o, v = new THREE.Vector3()) => o.getWorldPosition(v).applyMatrix4(rootInv);
  // Kopf-Mitte (zwischen Schädelbasis und Scheitel) als Ort der Kopf-Gruppe; verkleinert, weil echte Köpfe kleiner sind als die Cartoon-Köpfe
  head.position.copy(toRoot(B.head).add(toRoot(B.headtopend)).multiplyScalar(0.5)).sub(body.position);
  head.scale.setScalar(0.55);

  const restRel = (bone) => { const w = bone.getWorldQuaternion(Q()); return Q().copy(root.getWorldQuaternion(Q())).invert().multiply(w); };
  const rest = { hips: restRel(B.hips), head: restRel(B.head), footL: restRel(B.leftfoot), footR: restRel(B.rightfoot) };
  const chain = (u, m, e) => ({ u: B[u], m: B[m], e: B[e], restU: B[u].quaternion.clone(), restM: B[m].quaternion.clone() });
  const arms = [chain('leftarm', 'leftforearm', 'lefthand'), chain('rightarm', 'rightforearm', 'righthand')];
  const legs = [chain('leftupleg', 'leftleg', 'leftfoot'), chain('rightupleg', 'rightleg', 'rightfoot')];
  // Index 0 = Figur-links (x < 0), 1 = Figur-rechts (x > 0), wie bei den Cartoon-Figuren – egal wie das Modell ausgerichtet ist
  const byX = (pair) => (toRoot(pair[0].u).x <= toRoot(pair[1].u).x ? pair : [pair[1], pair[0]]);
  const A = byX(arms), L = byX(legs);

  const setRel = (bone, qRel) => {
    root.getWorldQuaternion(_qa);
    _qb.copy(_qa).multiply(qRel);
    bone.parent.getWorldQuaternion(_qc).invert();
    bone.quaternion.copy(_qc.multiply(_qb));
    bone.updateMatrixWorld(true);
  };
  const dirToWorld = (frame, v) => frame.localToWorld(v.clone()).sub(frame.getWorldPosition(_d));

  const p = { root, body, head, torso, eyes: [], beard: null, arms: [true, true], legs: [true, true], blinkAt: 0, glb: null };

  // Kopf-/Becken-Haltung aus den Gruppen body/head auf die Knochen übertragen (idempotent, billig)
  function sync() {
    root.updateMatrixWorld(true);
    B.hips.position.copy(B.hips.parent.worldToLocal(root.localToWorld(body.position.clone())));
    setRel(B.hips, new THREE.Quaternion().copy(body.quaternion).multiply(rest.hips));
    setRel(B.head, new THREE.Quaternion().copy(body.quaternion).multiply(head.quaternion).multiply(rest.head));
  }
  p.glb = {
    sync,
    reach(s, worldTarget, pole) { sync(); twoBone(A[s < 0 ? 0 : 1], worldTarget, dirToWorld(body, pole)); },
    reachLocal(s, localTarget, pole) { sync(); twoBone(A[s < 0 ? 0 : 1], body.localToWorld(localTarget.clone()), dirToWorld(body, pole)); },
    step(s, localFoot, pole) {
      sync();
      const i = s < 0 ? 0 : 1, ch = L[i];
      twoBone(ch, root.localToWorld(localFoot.clone()), dirToWorld(root, pole));
      setRel(ch.e, i === 0 ? rest.footL : rest.footR);   // Fuss bleibt flach am Boden
    },
  };

  // Umhang (Kunden beim Haarschneiden): deckt Schultern und Arme ab
  // kits.js steuert bei liegenden Figuren die Beine direkt: legs[i].update(startImBody, zielImBody, pol) – Ziel und Pol in Body-Koordinaten
  p.legs = [0, 1].map((i) => ({ update(_start, target, pole) { sync(); twoBone(L[i], body.localToWorld(target.clone()), dirToWorld(body, pole)); } }));

  // Masse dieses Modells (Schulterbreite, Halshöhe, Armlänge) – Modelle sind verschieden gross und proportioniert
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const shoulderL = toRoot(A[0].u).sub(body.position), shoulderR = toRoot(A[1].u).sub(body.position);
  const halfW = Math.abs(shoulderR.x - shoulderL.x) / 2;
  const neckY = toRoot(B.neck || B.head).y - body.position.y;
  const armLen = (ch) => ch.u.getWorldPosition(_s).distanceTo(ch.m.getWorldPosition(_m)) + _s.copy(_m).distanceTo(ch.e.getWorldPosition(_e));

  // Umhang (Kunden beim Haarschneiden): reicht vom Hals über die Schultern bis zu den Knien
  if (opts.cape) {
    const top = halfW + 0.07, h = neckY + 0.4;
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(top, top + 0.34, h * 0.85, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f2128, roughness: 0.75, side: THREE.DoubleSide }));
    cape.position.set(0, neckY - h * 0.85 / 2 + 0.02, 0.05); cape.castShadow = true;
    body.add(cape);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(top - 0.01, 0.02, 8, 24), new THREE.MeshStandardMaterial({ color: 0xe2c275, roughness: 0.4 }));
    collar.rotation.x = Math.PI / 2; collar.position.y = neckY + 0.02; body.add(collar);
  }

  // Ruhehaltung: Arme locker an der Seite, Beine stehend – Stationen überschreiben das pro Bild
  [-1, 1].forEach((s) => {
    const sh = s < 0 ? shoulderL : shoulderR;
    p.glb.reachLocal(s, V(sh.x + 0.03 * s, sh.y - armLen(A[s < 0 ? 0 : 1]) * 0.96, 0.03), V(0, -0.3, -1));
    p.glb.step(s, V(0.12 * s, 0.04, 0.02), V(0, 0, 1));
  });
  return p;
}
