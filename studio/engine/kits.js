// Branchen-Vorlagen ("Kits"): welche Stationen im Laden stehen, wer dort was tut, und welche Infos der Hotspot zeigt.
// Jede Station wird in einen von sechs festen Plätzen (A–F) gestellt. Lokal schaut eine Station nach +z.
import * as THREE from './vendor/three.module.js';
import { makePerson, reach, reachLocal, step, blink } from './chars.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const SKIN = [0xe3b48c, 0xc68a5a, 0x8d5a36, 0xf0c9a5, 0xb07a52];
const HAIR = [0x1a120d, 0x3a2617, 0x0f0b08, 0x5a3b22, 0x2a1b12];
const P_ = { fwd: V(0, 0, 1), down: V(0, -1, 0), out: V(1, 0, 0), knee: V(0, 1, 1).normalize() };

// Feste Plätze im Raum (12 × 8 m). view = Kamera beim Hineinzoomen.
export const SLOTS = {
  A: { pos: [-4.9, 0, -2.4], rot: Math.PI / 2, view: { az: 1.25, polar: 1.1, r: 7 } },
  B: { pos: [-4.9, 0, 0.6], rot: Math.PI / 2, view: { az: 1.15, polar: 1.08, r: 7 } },
  C: { pos: [-2.4, 0, -3.55], rot: 0, view: { az: 0.45, polar: 1.05, r: 7 } },
  D: { pos: [1.2, 0, -3.6], rot: 0, view: { az: 0.2, polar: 1.1, r: 8 } },
  E: { pos: [2.1, 0, 0.55], rot: 0, view: { az: 0.75, polar: 1.0, r: 8 } },
  F: { pos: [4.5, 0, 2.6], rot: 0, view: { az: 0.35, polar: 1.1, r: 7.5 } },
};

// ---------- Figuren-Helfer ----------
function crew(ctx, i, opts = {}) {
  return Object.assign({ skin: SKIN[i % 5], hair: HAIR[i % 5], top: ctx.pal.uniform, bottom: 0x1d2433, hairStyle: ['fade', 'short', 'bun', 'curly'][i % 4], beard: i % 2 ? null : HAIR[i % 5] }, opts);
}
function guest(ctx, i, opts = {}) {
  const tops = [0xf2efe7, 0x6b4a2b, ctx.pal.accent2, 0x2b3a58, 0x8a2f4a, 0x2f6b4a];
  return Object.assign({ skin: SKIN[(i + 2) % 5], hair: HAIR[(i + 1) % 5], top: tops[i % tops.length], bottom: 0x22262f, hairStyle: ['curly', 'short', 'fade', 'bun'][i % 4], beard: i % 3 === 0 ? HAIR[(i + 1) % 5] : null }, opts);
}
function seat(ctx, parent, opts, { x = 0, z = 0, y = 0.6, lean = 0, rot = 0 } = {}) {
  const p = makePerson(opts);
  parent.add(p.root);
  p.root.position.set(x, 0, z); p.root.rotation.y = rot;
  p.body.position.set(0, y, 0.02); p.body.rotation.x = -lean;
  p.seatY = y;
  ctx.people.push(p);
  return p;
}
function stand(ctx, parent, opts, { x = 0, z = 0, rot = 0 } = {}) {
  const p = makePerson(opts);
  parent.add(p.root);
  p.root.position.set(x, 0, z); p.root.rotation.y = rot;
  ctx.people.push(p);
  return p;
}
const seatedLegs = (p, fy = 0.05, fz = 0.6) => [-1, 1].forEach((s) => step(p, s, V(0.13 * s, fy, fz), P_.knee));
const standLegs = (p) => [-1, 1].forEach((s) => step(p, s, V(0.12 * s, 0.04, 0.02), P_.fwd));
function walkLegs(p, ph, amp = 0.22) {
  [-1, 1].forEach((s) => { const a = Math.sin(ph + (s > 0 ? Math.PI : 0)); step(p, s, V(0.12 * s, 0.05 + Math.max(0, a) * 0.12, a * amp), P_.fwd); });
  p.body.position.y = 0.88 + Math.abs(Math.cos(ph)) * 0.03;
}
const face = (p, from, to) => { p.root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); };
const W = (g, x, y, z) => g.localToWorld(V(x, y, z));

// ---------- Aktivitäten (wiederverwendbar über Branchen) ----------
const ACT = {
  // Haarschnitt: Kunde im Barberstuhl, Barber läuft um ihn herum
  haircut(ctx, g) {
    g.add(ctx.P.barberChair());
    const c = seat(ctx, g, guest(ctx, 0, { cape: true, hairStyle: 'short' }));
    const b = stand(ctx, ctx.world, crew(ctx, 2));
    const tool = ctx.P.tool('clipper'); ctx.world.add(tool);
    return {
      anchor: () => c.head.getWorldPosition(V()).add(V(0, 0.55, 0)),
      update(t, dt, m) {
        seatedLegs(c, 0.17, 0.56);
        c.head.rotation.y = Math.sin(t * 0.4) * 0.12 * m;
        const phi = -0.25 + Math.sin(t * 0.32) * 0.75 * m;
        const pos = W(g, Math.cos(phi) * 0.62, 0, Math.sin(phi) * 0.62 - 0.05);
        b.root.position.copy(ctx.world.worldToLocal(pos.clone()));
        const head = c.head.getWorldPosition(V());
        face(b, pos, head);
        b.body.rotation.x = 0.18; b.head.rotation.x = 0.35;
        const side = pos.clone().sub(head).setY(0).normalize();
        const target = head.clone().addScaledVector(side, 0.2).add(V(0, 0.02 + Math.sin(t * 5.2) * 0.07 * m, 0)).addScaledVector(V(-side.z, 0, side.x), Math.sin(t * 2.6) * 0.08 * m);
        reach(b, 1, target, P_.down);
        tool.position.copy(ctx.world.worldToLocal(target.clone().addScaledVector(side, 0.02)));
        tool.lookAt(head); tool.rotateX(Math.PI / 2);
        reach(b, -1, head.clone().add(V(0, 0.2, 0)).addScaledVector(side, 0.06), P_.out);
        standLegs(b);
        if (m > 0.5 && Math.random() < 0.7) ctx.fx.hair.emit(target, V((Math.random() - 0.5) * 0.4, 0.2, (Math.random() - 0.5) * 0.4), 2.2);
      },
    };
  },
  // Rasur mit dem Messer
  shave(ctx, g) {
    g.add(ctx.P.barberChair(0.35));
    const c = seat(ctx, g, guest(ctx, 1, { cape: true, hairStyle: 'fade', beard: 0x1a120d }), { lean: 0.35 });
    const b = stand(ctx, ctx.world, crew(ctx, 3));
    const tool = ctx.P.tool('razor'); ctx.world.add(tool);
    const foam = new THREE.Group();
    for (let i = 0; i < 6; i++) ctx.P.add(foam, new THREE.SphereGeometry(0.035 + (i % 3) * 0.008, 10, 8), ctx.P.M.marble, ((i * 37) % 9 - 4) * 0.01, ((i * 53) % 9 - 4) * 0.01, 0, false);
    c.head.add(foam); foam.position.set(-0.13, -0.09, 0.12);
    return {
      anchor: () => c.head.getWorldPosition(V()).add(V(0, 0.55, 0)),
      update(t, dt, m) {
        seatedLegs(c, 0.17, 0.56);
        const pos = W(g, 0.55, 0, 0.15);
        b.root.position.copy(ctx.world.worldToLocal(pos.clone()));
        face(b, pos, c.head.getWorldPosition(V()));
        b.body.rotation.x = 0.32; b.head.rotation.x = 0.4;
        const saw = m < 0.5 ? 0.4 : (t * 0.9) % 1;
        const pt = c.head.localToWorld(V(0.17, 0.02 - saw * 0.16, 0.1));
        reach(b, 1, pt, P_.down);
        tool.position.copy(ctx.world.worldToLocal(pt.clone()));
        c.head.getWorldQuaternion(tool.quaternion); tool.rotateZ(0.5);
        reach(b, -1, c.head.localToWorld(V(-0.05, 0.18, 0.05)), P_.out);
        standLegs(b);
        foam.scale.setScalar(0.8 + Math.sin(t * 0.5) * 0.15);
      },
    };
  },
  // Haare waschen
  wash(ctx, g) {
    g.add(ctx.P.washBasin());
    const c = seat(ctx, g, guest(ctx, 2, { cape: true, hairStyle: 'curly' }), { lean: 0.75, y: 0.58 });
    const b = stand(ctx, ctx.world, crew(ctx, 0));
    return {
      anchor: () => c.head.getWorldPosition(V()).add(V(0, 0.6, 0)),
      update(t, dt, m) {
        seatedLegs(c, 0.17, 0.56);
        const pos = W(g, 0.62, 0, -0.25);
        b.root.position.copy(ctx.world.worldToLocal(pos.clone()));
        const head = c.head.getWorldPosition(V());
        face(b, pos, head);
        b.body.rotation.x = 0.35; b.head.rotation.x = 0.45;
        [-1, 1].forEach((s) => {
          const a = t * 3 * m + (s > 0 ? Math.PI : 0);
          reach(b, s, c.head.localToWorld(V(0.12 * s + Math.cos(a) * 0.03, 0.14 + Math.sin(a) * 0.03, -0.02)), V(s, 0, 0));
        });
        standLegs(b);
        if (m > 0.5 && Math.random() < 0.15) ctx.fx.bubbles.emit(head.clone().add(V((Math.random() - 0.5) * 0.25, 0.15, 0)), V(0, 0.25, 0), 1.6);
      },
    };
  },
  // Sofa-Lounge: Handy + Kaffee
  lounge(ctx, g) {
    g.add(ctx.P.sofa(2.4));
    const tbl = ctx.P.roundTable(0.34, 0.42); tbl.position.set(0, 0, 1.0); g.add(tbl);
    const a = seat(ctx, g, guest(ctx, 3, { shoes: 0xf5f5f5 }), { x: -0.45, z: 0.05, y: 0.52, lean: 0.12 });
    const b = seat(ctx, g, guest(ctx, 4), { x: 0.55, z: 0.05, y: 0.52 });
    const phone = ctx.P.tool('phone'); a.body.add(phone); phone.position.set(0, 0.3, 0.3); phone.rotation.x = -0.9;
    const cup = ctx.P.cup(); b.body.add(cup);
    return {
      anchor: () => W(g, 0, 1.75, 0.2),
      update(t, dt, m) {
        a.head.rotation.x = 0.4 + Math.sin(t * 0.25) * 0.08 * m + ((t % 9) > 7.5 ? -0.35 : 0);
        reachLocal(a, -1, V(-0.06, 0.28, 0.3), P_.down);
        reachLocal(a, 1, V(0.06, 0.28 + Math.sin(t * 6) * 0.01 * m, 0.3), P_.down);
        step(a, -1, V(-0.14, 0.05, 0.62), P_.knee);
        step(a, 1, V(-0.02, 0.32 + Math.sin(t * 3) * 0.05 * m, 0.62), P_.knee);
        const sip = Math.max(0, Math.sin(t * 0.6)) ** 6;
        const cp = V(0.18, 0.36 + sip * 0.36, 0.3 - sip * 0.08);
        cup.position.copy(cp);
        reachLocal(b, 1, cp.clone().add(V(0.03, 0.02, 0)), P_.down);
        reachLocal(b, -1, V(-0.2, 0.15, 0.25), V(-1, 0, 0));
        b.head.rotation.x = -sip * 0.3; b.head.rotation.y = Math.sin(t * 0.3) * 0.3 * m;
        seatedLegs(b);
        if (m > 0.5 && Math.random() < 0.08) ctx.fx.steam.emit(b.body.localToWorld(cp.clone().add(V(0, 0.1, 0))), V(0, 0.22, 0), 1.4);
      },
    };
  },
  // Billard
  billiard(ctx, g) {
    const tbl = ctx.P.billiard(); g.add(tbl);
    const cue = ctx.P.tool('cue'); ctx.world.add(cue);
    const pl = stand(ctx, g, guest(ctx, 5, { top: ctx.pal.accent2 }), { x: 1.25, z: 1.0, rot: Math.PI + 0.35 });
    return {
      anchor: () => W(g, 0, 1.45, 0),
      update(t, dt, m) {
        const cyc = (t % 4.5) / 4.5;
        let pull = cyc < 0.6 ? 0.08 + 0.08 * Math.sin(cyc * Math.PI * 4) : cyc < 0.66 ? 0.18 : cyc < 0.7 ? 0.18 - 6 * (cyc - 0.66) : -0.06;
        pull *= m;
        pl.body.position.y = 0.84; pl.body.rotation.x = 0.85; pl.head.rotation.x = -0.65;
        const ball = tbl.userData.cueBall.getWorldPosition(V());
        const me = pl.root.getWorldPosition(V());
        const dir = V(ball.x - me.x, 0, ball.z - me.z).normalize();
        const tip = ball.clone().addScaledVector(dir, -(0.06 + pull)); tip.y = ball.y + 0.015;
        const butt = tip.clone().addScaledVector(dir, -1.3).add(V(0, 0.18, 0));
        cue.position.copy(ctx.world.worldToLocal(tip.clone().add(butt).multiplyScalar(0.5)));
        cue.quaternion.setFromUnitVectors(V(0, 1, 0), tip.clone().sub(butt).normalize());
        reach(pl, -1, tip.clone().addScaledVector(dir, -0.25), P_.out);
        reach(pl, 1, tip.clone().addScaledVector(dir, -1.05).add(V(0, 0.13, 0)), P_.down);
        [-1, 1].forEach((s) => step(pl, s, V(0.16 * s, 0.04, s > 0 ? -0.15 : 0.12), P_.fwd));
        const roll = cyc > 0.7 ? Math.min(1, (cyc - 0.7) / 0.25) : 0;
        tbl.userData.cueBall.position.x = 0.45 - roll * 0.85 * m;
      },
    };
  },
  // Empfang: Person hinter der Theke winkt, Kaffee dampft
  reception(ctx, g, { label = 'reception' } = {}) {
    g.add(ctx.P.counter(1.7, 0.6, 1.0));
    const cm = ctx.P.coffeeMachine(); cm.position.set(-0.5, 1.02, -0.05); cm.scale.setScalar(0.7); g.add(cm);
    const cup = ctx.P.cup(); cup.position.set(0.35, 1.02, 0.1); g.add(cup);
    const r = stand(ctx, g, crew(ctx, 4), { x: 0.1, z: -0.6 });
    return {
      anchor: () => W(g, 0, 2.05, 0),
      update(t, dt, m) {
        const wave = Math.max(0, Math.sin(t * 0.5)) ** 4;
        r.body.rotation.y = Math.sin(t * 0.2) * 0.2 * m;
        reachLocal(r, -1, V(-0.25, 0.12, 0.35), P_.down);
        reachLocal(r, 1, V(0.32 + Math.sin(t * 9) * 0.06 * wave * m, 0.25 + wave * 0.6, 0.15), V(0.3, -1, 0).normalize());
        standLegs(r);
        if (m > 0.5 && Math.random() < 0.06) ctx.fx.steam.emit(W(g, 0.35, 1.13, 0.1), V(0, 0.2, 0), 1.5);
      },
    };
  },
  // Barista an der Bar
  barista(ctx, g) {
    g.add(ctx.P.counter(2.2, 0.7, 1.05));
    const cm = ctx.P.coffeeMachine(); cm.position.set(-0.55, 1.07, -0.1); g.add(cm);
    const cups = [0.2, 0.5, 0.8].map((x) => { const c = ctx.P.cup(); c.position.set(x, 1.07, 0.15); g.add(c); return c; });
    const s1 = ctx.P.stool(); s1.position.set(0.3, 0, 0.75); g.add(s1);
    const s2 = ctx.P.stool(); s2.position.set(-0.4, 0, 0.75); g.add(s2);
    const b = stand(ctx, g, crew(ctx, 1), { z: -0.75 });
    const gst = seat(ctx, g, guest(ctx, 2), { x: 0.3, z: 0.95, y: 0.82, rot: Math.PI });
    return {
      anchor: () => W(g, 0, 2.1, 0),
      update(t, dt, m) {
        const u = (Math.sin(t * 0.6) * 0.5 + 0.5);
        b.root.position.x = -0.5 + u * 0.9 * m;
        reachLocal(b, -1, V(-0.15, 0.3, 0.35), P_.down);
        reachLocal(b, 1, V(0.15, 0.3 + Math.max(0, Math.sin(t * 2)) * 0.1 * m, 0.35), P_.down);
        walkLegs(b, t * 4 * Math.abs(Math.cos(t * 0.6)) * m, 0.08);
        [-1, 1].forEach((s) => step(gst, s, V(0.13 * s, 0.32, 0.35), P_.knee));
        reachLocal(gst, 1, V(0.12, 0.35, 0.42), P_.down);
        reachLocal(gst, -1, V(-0.12, 0.3, 0.35), P_.down);
        gst.head.rotation.y = Math.sin(t * 0.4) * 0.3 * m;
        if (m > 0.5 && Math.random() < 0.1) ctx.fx.steam.emit(W(g, -0.55, 1.5, 0.1), V(0, 0.3, 0), 1.2);
        cups.forEach((c, i) => { c.position.y = 1.07 + Math.max(0, Math.sin(t * 1.5 + i * 2)) ** 20 * 0.05; });
      },
    };
  },
  // Tisch mit zwei Gästen beim Essen
  dining(ctx, g, { seed = 0 } = {}) {
    const tbl = ctx.P.rectTable(1.2, 0.8); g.add(tbl);
    const c1 = ctx.P.chair(); c1.position.set(0, 0, 0.75); c1.rotation.y = Math.PI; g.add(c1);
    const c2 = ctx.P.chair(); c2.position.set(0, 0, -0.75); g.add(c2);
    [0.18, -0.18].forEach((z) => { const pl = ctx.P.plate(); pl.position.set(0, 0.78, z * 1.3); g.add(pl); });
    const pend = ctx.P.pendant(); pend.position.set(0, 2.3, 0); g.add(pend);
    const a = seat(ctx, g, guest(ctx, seed), { z: 0.75, y: 0.5, rot: Math.PI });
    const b = seat(ctx, g, guest(ctx, seed + 1), { z: -0.75, y: 0.5 });
    return {
      anchor: () => W(g, 0, 1.9, 0),
      update(t, dt, m) {
        [a, b].forEach((p, i) => {
          seatedLegs(p, 0.05, 0.5);
          const bite = Math.max(0, Math.sin(t * 1.1 + i * 2.5)) ** 3 * m;
          reachLocal(p, 1, V(0.12, 0.3 + bite * 0.42, 0.42 - bite * 0.25), P_.down);
          reachLocal(p, -1, V(-0.14, 0.28, 0.42), P_.down);
          p.head.rotation.x = 0.15 - bite * 0.15;
          p.head.rotation.y = Math.sin(t * 0.5 + i) * 0.25 * m;
        });
      },
    };
  },
  // Kellner läuft mit Tablett zwischen Theke und Tisch
  waiter(ctx, g) {
    const tbl = ctx.P.roundTable(0.45, 0.75); tbl.position.set(0.6, 0, 0); g.add(tbl);
    const ch = ctx.P.chair(); ch.position.set(1.2, 0, 0); ch.rotation.y = -Math.PI / 2; g.add(ch);
    const gst = seat(ctx, g, guest(ctx, 4), { x: 1.2, y: 0.5, rot: -Math.PI / 2 });
    const w = stand(ctx, g, crew(ctx, 3));
    const tray = ctx.P.tray(); w.body.add(tray);
    return {
      anchor: () => W(g, 0, 2.0, 0),
      update(t, dt, m) {
        const u = Math.sin(t * 0.45);
        const x = -1.6 + (u * 0.5 + 0.5) * 1.6 * m;
        const goingRight = Math.cos(t * 0.45) > 0;
        w.root.position.set(x, 0, 0.9);
        w.root.rotation.y = goingRight ? Math.PI / 2 : -Math.PI / 2;
        walkLegs(w, t * 6 * m, 0.22 * Math.abs(Math.cos(t * 0.45)));
        tray.position.set(0.12, 0.62, 0.32);
        reachLocal(w, 1, V(0.12, 0.58, 0.3), P_.down);
        reachLocal(w, -1, V(-0.2, 0.15, 0.05), P_.out.clone().negate());
        seatedLegs(gst, 0.05, 0.5);
        reachLocal(gst, 1, V(0.12, 0.32, 0.42), P_.down); reachLocal(gst, -1, V(-0.14, 0.28, 0.42), P_.down);
        gst.head.rotation.y = Math.sin(t * 0.3) * 0.4 * m;
      },
    };
  },
  // Koch am Herd, Pfanne schwenken
  chef(ctx, g) {
    const st = ctx.P.stove(); st.position.set(0, 0, -0.55); g.add(st);
    const pan = ctx.P.pan(); g.add(pan);
    const c = stand(ctx, g, crew(ctx, 1, { top: 0xf6f3ec }), { z: 0.25 });
    const hat = ctx.P.add(c.head, new THREE.CylinderGeometry(0.16, 0.14, 0.22, 16), ctx.P.M.white, 0, 0.26, 0);
    hat.castShadow = true;
    return {
      anchor: () => W(g, 0, 2.2, 0),
      update(t, dt, m) {
        const flip = Math.max(0, Math.sin(t * 2.2)) ** 3 * m;
        pan.position.set(-0.3, 0.95 + flip * 0.12, -0.45 + flip * 0.05);
        pan.rotation.x = -flip * 0.4;
        reach(c, 1, W(g, -0.05, 0.98 + flip * 0.12, -0.3), P_.down);
        reachLocal(c, -1, V(-0.25, 0.25, 0.35), P_.down);
        c.body.rotation.x = 0.12; c.head.rotation.x = 0.35;
        standLegs(c);
        if (m > 0.5 && Math.random() < 0.3) ctx.fx.steam.emit(W(g, -0.3, 1.05, -0.45), V((Math.random() - 0.5) * 0.1, 0.35, 0), 1.3);
      },
    };
  },
  // Hotelzimmer: Gast sitzt auf dem Bett mit Laptop
  bedroom(ctx, g) {
    const bed = ctx.P.bed(); g.add(bed);
    const lp = ctx.P.laptop(); g.add(lp);
    const lamp = ctx.P.pendant(); lamp.position.set(-1.1, 1.6, -0.9); g.add(lamp);
    const p = seat(ctx, g, guest(ctx, 1, { top: 0xf2efe7 }), { x: 0.4, z: 0.95, y: 0.5, rot: 0 });
    return {
      anchor: () => W(g, 0, 1.8, 0),
      update(t, dt, m) {
        seatedLegs(p, 0.05, 0.55);
        lp.position.set(0.4, 0.94, 1.25);
        reach(p, 1, W(g, 0.5, 0.96 + Math.abs(Math.sin(t * 9)) * 0.02 * m, 1.32), P_.down);
        reach(p, -1, W(g, 0.3, 0.96 + Math.abs(Math.sin(t * 9 + 1.5)) * 0.02 * m, 1.32), P_.down);
        p.head.rotation.x = 0.45; p.head.rotation.y = Math.sin(t * 0.2) * 0.2 * m;
      },
    };
  },
  // Page schiebt den Gepäckwagen
  bellhop(ctx, g) {
    const cart = ctx.P.luggageCart(); g.add(cart);
    const b = stand(ctx, g, crew(ctx, 0));
    const capH = ctx.P.add(b.head, new THREE.CylinderGeometry(0.12, 0.12, 0.12, 16), ctx.P.M.accent, 0, 0.2, 0); capH.castShadow = true;
    return {
      anchor: () => W(g, 0, 2.0, 0),
      update(t, dt, m) {
        const x = Math.sin(t * 0.35) * 1.2 * m;
        const dirR = Math.cos(t * 0.35) > 0 ? 1 : -1;
        cart.position.set(x + dirR * 0.55, 0, 0);
        cart.rotation.y = dirR > 0 ? 0 : Math.PI;
        b.root.position.set(x - dirR * 0.15, 0, 0);
        b.root.rotation.y = dirR * Math.PI / 2;
        walkLegs(b, t * 5 * m, 0.2 * Math.abs(Math.cos(t * 0.35)));
        b.body.rotation.x = 0.15;
        [-1, 1].forEach((s) => reach(b, s, cart.localToWorld(V(s * 0.3, 1.0, -0.25)), P_.down));
      },
    };
  },
  // Schreibtisch mit Person am Laptop
  desk(ctx, g, { seed = 0, monitor = false } = {}) {
    const tbl = ctx.P.rectTable(1.4, 0.75, 0.75); g.add(tbl);
    const dev = monitor ? ctx.P.monitor() : ctx.P.laptop(); dev.position.set(0, 0.78, -0.12); g.add(dev);
    const ch = ctx.P.chair(ctx.P.M.leather); ch.position.set(0, 0, 0.6); ch.rotation.y = Math.PI; g.add(ch);
    const cup = ctx.P.cup(); cup.position.set(0.5, 0.78, 0.1); g.add(cup);
    const p = seat(ctx, g, guest(ctx, seed + 2), { z: 0.6, y: 0.5, rot: Math.PI });
    return {
      anchor: () => W(g, 0, 1.9, 0),
      update(t, dt, m) {
        seatedLegs(p, 0.05, 0.5);
        [-1, 1].forEach((s) => reach(p, s, W(g, 0.1 * s, 0.8 + Math.abs(Math.sin(t * 10 + s)) * 0.025 * m, 0.02), P_.down));
        p.head.rotation.x = 0.2; p.head.rotation.y = Math.sin(t * 0.3 + seed) * 0.15 * m;
        p.body.rotation.y = Math.sin(t * 0.2 + seed) * 0.05 * m;
      },
    };
  },
  // Besprechung: drei Leute am runden Tisch
  meeting(ctx, g) {
    const tbl = ctx.P.roundTable(0.6, 0.75); g.add(tbl);
    const lp = ctx.P.laptop(); lp.position.set(0, 0.79, 0.15); g.add(lp);
    const ppl = [0, 2.1, 4.2].map((a, i) => {
      const x = Math.sin(a) * 1.0, z = Math.cos(a) * 1.0;
      const ch = ctx.P.chair(); ch.position.set(x, 0, z); ch.rotation.y = a + Math.PI; g.add(ch);
      return seat(ctx, g, guest(ctx, i + 1), { x, z, y: 0.5, rot: a + Math.PI });
    });
    return {
      anchor: () => W(g, 0, 2.0, 0),
      update(t, dt, m) {
        const speaker = Math.floor(t / 3) % 3;
        ppl.forEach((p, i) => {
          seatedLegs(p, 0.05, 0.5);
          const talk = i === speaker ? m : 0;
          reachLocal(p, 1, V(0.18 + Math.sin(t * 4) * 0.06 * talk, 0.32 + talk * (0.15 + Math.sin(t * 3) * 0.06), 0.4), P_.down);
          reachLocal(p, -1, V(-0.14, 0.28, 0.42), P_.down);
          p.head.rotation.y = i === speaker ? Math.sin(t * 1.5) * 0.3 * m : (speaker - i) * 0.4 * m;
        });
      },
    };
  },
  // Laufband
  treadmill(ctx, g, { seed = 0 } = {}) {
    const tm = ctx.P.treadmill(); tm.rotation.y = Math.PI; g.add(tm);   // Konsole vor dem Läufer
    const r = stand(ctx, g, guest(ctx, seed, { top: [ctx.pal.accent, ctx.pal.accent2][seed % 2] }));
    return {
      anchor: () => W(g, 0, 2.1, 0),
      update(t, dt, m) {
        const ph = t * 9 * m;
        r.root.position.set(0, 0.2, 0.05);
        [-1, 1].forEach((s) => { const a = Math.sin(ph + (s > 0 ? Math.PI : 0)); step(r, s, V(0.12 * s, 0.05 + Math.max(0, a) * 0.22, a * 0.32), P_.fwd); });
        r.body.position.y = 0.86 + Math.abs(Math.cos(ph)) * 0.05 * m;
        r.body.rotation.x = 0.12;
        [-1, 1].forEach((s) => { const a = Math.sin(ph + (s > 0 ? 0 : Math.PI)); reachLocal(r, s, V(0.25 * s, 0.25, a * 0.25), V(0, -1, -0.5).normalize()); });
      },
    };
  },
  // Bankdrücken
  benchPress(ctx, g) {
    const bench = ctx.P.weightBench(); g.add(bench);
    const bar = ctx.P.barbell(); g.add(bar);
    const p = makePerson(guest(ctx, 3, { top: ctx.pal.accent }));
    g.add(p.root); ctx.people.push(p);
    p.root.position.set(0, 0.62, 0.35);
    p.root.rotation.x = -Math.PI / 2;
    p.body.position.set(0, 0, 0);
    const spot = stand(ctx, g, crew(ctx, 2), { z: -1.0 });
    return {
      anchor: () => W(g, 0, 1.8, 0),
      update(t, dt, m) {
        const up = (Math.sin(t * 1.6) * 0.5 + 0.5) * m;
        bar.position.set(0, 0.95 + up * 0.35, -0.05);
        [-1, 1].forEach((s) => reach(p, s, W(g, 0.3 * s, 0.95 + up * 0.35, -0.05), V(0, 0, 1)));
        [-1, 1].forEach((s) => p.legs[s < 0 ? 0 : 1].update(V(0.1 * s, -0.02, 0), V(0.25 * s, -0.42, -0.6), V(0, 0, 1)));
        spot.body.rotation.x = 0.25; spot.head.rotation.x = 0.5;
        [-1, 1].forEach((s) => reach(spot, s, W(g, 0.22 * s, 1.0 + up * 0.35, -0.05), P_.down));
        standLegs(spot);
      },
    };
  },
  // Kurzhantel-Curls vor dem Spiegel
  curls(ctx, g, { seed = 1 } = {}) {
    const mir = ctx.P.wallMirror(); mir.rotation.y = -Math.PI / 2; mir.position.set(0, 0, -0.6); g.add(mir);
    const p = stand(ctx, g, guest(ctx, seed, { top: ctx.pal.accent2 }), { z: 0.3, rot: Math.PI });
    const d1 = ctx.P.dumbbell(), d2 = ctx.P.dumbbell(); p.body.add(d1, d2);
    return {
      anchor: () => W(g, 0, 2.0, 0),
      update(t, dt, m) {
        [-1, 1].forEach((s, i) => {
          const c = (Math.sin(t * 2 + i * Math.PI) * 0.5 + 0.5) * m;
          const hand = V(0.24 * s, 0.05 + c * 0.42, 0.12 + c * 0.18);
          reachLocal(p, s, hand, V(0, -1, -1).normalize());
          (s < 0 ? d1 : d2).position.copy(hand);
        });
        standLegs(p);
      },
    };
  },
  // Kundin am Regal
  shopper(ctx, g, { seed = 0, staff = false } = {}) {
    const sh = ctx.P.shelf(1.6, 3, [ctx.pal.accent, ctx.pal.accent2, 0xf3efe6, 0x15161b]); sh.position.set(0, 0, -0.35); g.add(sh);
    const p = stand(ctx, g, staff ? crew(ctx, seed) : guest(ctx, seed), { z: 0.55, rot: Math.PI });
    const bag = ctx.P.tool('bag'); if (!staff) p.body.add(bag);
    return {
      anchor: () => W(g, 0, 2.4, 0),
      update(t, dt, m) {
        const look = Math.sin(t * 0.4 + seed);
        p.root.position.x = look * 0.5 * m;
        const grab = Math.max(0, Math.sin(t * 0.9 + seed)) ** 4 * m;
        reach(p, 1, W(g, p.root.position.x + 0.15, 1.1 + grab * 0.15, -0.1 + (1 - grab) * 0.25), V(0, -1, 0));
        reachLocal(p, -1, V(-0.24, 0.1, 0.05), V(-1, 0, 0));
        if (!staff) bag.position.set(-0.3, 0.02, 0.05);
        p.head.rotation.x = -0.1 - grab * 0.15;
        walkLegs(p, t * 3 * Math.abs(Math.cos(t * 0.4 + seed)) * m, 0.08);
      },
    };
  },
  // Präsentationstisch: Produkte, eine Kundin geht drum herum und nimmt etwas in die Hand
  display(ctx, g, { seed = 3 } = {}) {
    const tbl = ctx.P.rectTable(1.6, 0.9, 0.8, ctx.P.M.white); g.add(tbl);
    const items = [];
    for (let i = 0; i < 6; i++) {
      const tall = i % 2 === 0;
      const m = ctx.P.add(g, tall ? new THREE.CylinderGeometry(0.07, 0.07, 0.24, 14) : ctx.P.rbox(0.2, 0.14, 0.16, 0.03), i % 3 ? ctx.P.M.accent : ctx.P.M.accent2, -0.55 + (i % 3) * 0.55, 0.83 + (tall ? 0.12 : 0.07), i < 3 ? -0.2 : 0.2);
      items.push(m);
    }
    const p = stand(ctx, g, guest(ctx, seed), { z: 0.85, rot: Math.PI });
    const bag = ctx.P.tool('bag'); p.body.add(bag); bag.position.set(-0.3, 0.02, 0.05);
    return {
      anchor: () => W(g, 0, 2.0, 0),
      update(t, dt, m) {
        const x = Math.sin(t * 0.35 + seed) * 0.6 * m;
        p.root.position.x = x;
        const grab = Math.max(0, Math.sin(t * 0.9 + seed)) ** 4 * m;
        const it = items[3 + Math.max(0, Math.min(2, Math.round((x + 0.55) / 0.55)))];
        const base = it.position.clone(); base.y = 0.98;
        reach(p, 1, W(g, base.x, 0.9 + grab * 0.25, base.z + 0.05 + grab * 0.25), P_.down);
        reachLocal(p, -1, V(-0.24, 0.1, 0.05), V(-1, 0, 0));
        p.head.rotation.x = 0.35 - grab * 0.25;
        walkLegs(p, t * 3 * Math.abs(Math.cos(t * 0.35 + seed)) * m, 0.08);
      },
    };
  },
  // Kasse: Scannen
  cashier(ctx, g) {
    g.add(ctx.P.counter(1.8, 0.7, 1.0));
    const sc = ctx.P.tool('scanner'); g.add(sc);
    const item = ctx.P.add(g, ctx.P.rbox(0.16, 0.12, 0.12, 0.02), ctx.P.M.accent, 0, 1.06, 0.1);
    const c = stand(ctx, g, crew(ctx, 2), { z: -0.65 });
    const gst = stand(ctx, g, guest(ctx, 1), { z: 0.9, rot: Math.PI });
    const bag = ctx.P.tool('bag'); gst.body.add(bag); bag.position.set(0.3, 0.05, 0.05);
    return {
      anchor: () => W(g, 0, 2.05, 0),
      update(t, dt, m) {
        const u = ((t * 0.5) % 1);
        item.position.x = 0.6 - u * 1.2 * m;
        reach(c, -1, W(g, item.position.x, 1.12, 0.05), P_.down);
        sc.position.set(0.15, 1.25, 0.0); sc.rotation.z = Math.sin(t * 3) * 0.2;
        reach(c, 1, W(g, 0.15, 1.2, 0.0), P_.down);
        standLegs(c);
        reachLocal(gst, -1, V(-0.2, 0.2, 0.15), P_.down);
        reachLocal(gst, 1, V(0.28, 0.08, 0.05), V(1, 0, 0));
        gst.head.rotation.x = 0.2; standLegs(gst);
      },
    };
  },
  // Kniebeugen auf der Matte
  squat(ctx, g) {
    ctx.P.add(g, ctx.P.rbox(1.6, 0.03, 0.9, 0.01), ctx.P.M.accent2, 0, 0.015, 0, false);
    const p = stand(ctx, g, guest(ctx, 2, { top: ctx.pal.accent }), { z: 0, rot: 0 });
    return {
      anchor: () => W(g, 0, 2.0, 0),
      update(t, dt, m) {
        const d = (Math.sin(t * 1.4) * 0.5 + 0.5) * m;
        p.body.position.y = 0.88 - d * 0.38;
        p.body.rotation.x = d * 0.35;
        [-1, 1].forEach((s) => step(p, s, V(0.18 * s, 0.04, 0.05), V(0.3 * s, 0, 1).normalize()));
        [-1, 1].forEach((s) => reachLocal(p, s, V(0.12 * s, 0.5, 0.35 + d * 0.1), P_.down));
      },
    };
  },
};

// ---------- Branchen ----------
// title/text/icon sind Standardtexte; keys = Suchwörter, mit denen echte Leistungen von der Website zugeordnet werden.
export const KITS = {
  barbershop: {
    label: 'Barbershop / Coiffeur',
    stations: [
      { slot: 'A', act: 'haircut', id: 'schnitt', icon: 'clipper', title: 'Haarschnitt', text: 'Fade, Klassik oder Schere – sauber und präzise.', keys: /haar|schnitt|fade|cut|frisur/i },
      { slot: 'B', act: 'shave', id: 'bart', icon: 'razor', title: 'Bart & Rasur', text: 'Konturen, Messer, heisse Tücher.', keys: /bart|rasur|beard|shave|kontur/i },
      { slot: 'C', act: 'wash', id: 'waschen', icon: 'wash', title: 'Waschen & Farbe', text: 'Kopfwäsche, Farbe und Pflege.', keys: /wasch|farb|färb|color|wachs|pflege/i },
      { slot: 'D', act: 'lounge', id: 'lounge', icon: 'coffee', title: 'Lounge', text: 'Warten mit Kaffee – entspannt.', keys: /kaffee|coffee|getränk|wasser/i },
      { slot: 'E', act: 'billiard', id: 'billard', icon: 'cue', title: 'Spiel & Spass', text: 'Eine Runde, bis du dran bist.', keys: /billard|pool/i },
      { slot: 'F', act: 'reception', id: 'empfang', icon: 'walk', title: 'Empfang', text: 'Reinkommen, Hallo sagen, Platz nehmen.', keys: /termin|walk|empfang/i },
    ],
    floor: 'wood', wallStyle: 'curtain',
  },
  restaurant: {
    label: 'Restaurant / Café / Bar',
    stations: [
      { slot: 'A', act: 'chef', id: 'kueche', icon: 'pan', title: 'Küche', text: 'Frisch gekocht, vor deinen Augen.', keys: /küche|kitchen|menu|menü|gericht|speise|pasta|pizza|burger|salat|suppe/i },
      { slot: 'B', act: 'barista', id: 'bar', icon: 'coffee', title: 'Bar & Kaffee', text: 'Espresso, Drinks und mehr.', keys: /kaffee|coffee|espresso|cappuccino|latte|drink|bier|wein|cocktail|tee/i },
      { slot: 'C', act: 'dining', id: 'tisch', icon: 'plate', title: 'Tische', text: 'Platz für zwei oder für alle.', keys: /tisch|platz|reserv|lunch|mittag|abend|dinner/i },
      { slot: 'D', act: 'lounge', id: 'lounge', icon: 'spark', title: 'Lounge', text: 'Gemütlich sitzen und bleiben.', keys: /lounge|dessert|kuchen|cake|süss/i },
      { slot: 'E', act: 'waiter', id: 'service', icon: 'walk', title: 'Service', text: 'Schnell am Tisch, mit Lächeln.', keys: /service|liefer|take|abhol/i },
      { slot: 'F', act: 'reception', id: 'empfang', icon: 'pin', title: 'Empfang', text: 'Willkommen – wir zeigen dir deinen Platz.', keys: /öffnung|reserv|kontakt/i },
    ],
    floor: 'wood', wallStyle: 'panel',
  },
  hotel: {
    label: 'Hotel / Pension',
    stations: [
      { slot: 'A', act: 'reception', id: 'rezeption', icon: 'key', title: 'Rezeption', text: 'Check-in rund um die Uhr, Schlüssel in Sekunden.', keys: /rezeption|check|empfang|reception/i },
      { slot: 'B', act: 'lounge', id: 'lobby', icon: 'coffee', title: 'Lobby', text: 'Ankommen, Kaffee, durchatmen.', keys: /lobby|lounge|frühstück|breakfast/i },
      { slot: 'C', act: 'bedroom', id: 'zimmer', icon: 'bed', title: 'Zimmer', text: 'Ruhige Zimmer mit allem, was du brauchst.', keys: /zimmer|room|suite|einzel|doppel|nacht|übernacht/i },
      { slot: 'D', act: 'barista', id: 'bar', icon: 'spark', title: 'Hotelbar', text: 'Drinks am Abend.', keys: /bar|drink|wein|cocktail/i },
      { slot: 'E', act: 'dining', id: 'restaurant', icon: 'plate', title: 'Restaurant', text: 'Frühstück bis Dinner im Haus.', keys: /restaurant|essen|dinner|lunch|menü|halbpension/i },
      { slot: 'F', act: 'bellhop', id: 'service', icon: 'bag', title: 'Service', text: 'Wir tragen dein Gepäck aufs Zimmer.', keys: /service|parking|park|transfer|wellness|spa/i },
    ],
    floor: 'carpet', wallStyle: 'panel',
  },
  gym: {
    label: 'Fitness / Studio',
    stations: [
      { slot: 'A', act: 'treadmill', id: 'cardio', icon: 'walk', title: 'Cardio', text: 'Laufbänder mit Blick ins Studio.', keys: /cardio|lauf|ausdauer|bike|rad/i, opts: { seed: 0 } },
      { slot: 'B', act: 'treadmill', id: 'cardio2', icon: 'clock', title: 'Ausdauer', text: 'Intervalle, Pace, Puls.', keys: /intervall|hiit|kurs|class/i, opts: { seed: 1 } },
      { slot: 'C', act: 'benchPress', id: 'kraft', icon: 'dumbbell', title: 'Krafttraining', text: 'Freie Gewichte mit Spotter.', keys: /kraft|gewicht|weights|hantel|power/i },
      { slot: 'D', act: 'curls', id: 'hanteln', icon: 'dumbbell', title: 'Hanteln', text: 'Vor dem Spiegel, Technik zuerst.', keys: /personal|coach|trainer|technik/i },
      { slot: 'E', act: 'squat', id: 'functional', icon: 'spark', title: 'Functional', text: 'Matten, Kurse, Mobility.', keys: /functional|yoga|pilates|mobility|kurs/i },
      { slot: 'F', act: 'reception', id: 'empfang', icon: 'key', title: 'Empfang', text: 'Probetraining? Komm vorbei.', keys: /abo|mitglied|preis|probe|monat/i },
    ],
    floor: 'rubber', wallStyle: 'panel',
  },
  retail: {
    label: 'Laden / Boutique / Shop',
    stations: [
      { slot: 'A', act: 'shopper', id: 'sortiment', icon: 'bag', title: 'Sortiment', text: 'Ausgewählte Produkte, gut sortiert.', keys: /produkt|sortiment|kollektion|neu/i, opts: { seed: 0 } },
      { slot: 'B', act: 'shopper', id: 'neuheiten', icon: 'spark', title: 'Neuheiten', text: 'Was gerade neu reinkam.', keys: /neu|new|trend|saison/i, opts: { seed: 2 } },
      { slot: 'C', act: 'shopper', id: 'beratung', icon: 'walk', title: 'Beratung', text: 'Wir helfen dir, das Richtige zu finden.', keys: /beratung|service|hilfe/i, opts: { seed: 1, staff: true } },
      { slot: 'D', act: 'lounge', id: 'lounge', icon: 'coffee', title: 'Ruhezone', text: 'Kurz sitzen, Kaffee, weiter stöbern.', keys: /kaffee|lounge/i },
      { slot: 'E', act: 'display', id: 'highlights', icon: 'spark', title: 'Highlights', text: 'Unsere Lieblinge auf einen Blick.', keys: /angebot|sale|aktion|rabatt/i, opts: { seed: 3 } },
      { slot: 'F', act: 'cashier', id: 'kasse', icon: 'bag', title: 'Kasse', text: 'Schnell bezahlt, schön verpackt.', keys: /bezahl|kasse|twint|karte|geschenk/i },
    ],
    floor: 'tile', wallStyle: 'panel',
  },
  office: {
    label: 'Büro / Agentur / Dienstleistung (allgemein)',
    stations: [
      { slot: 'A', act: 'desk', id: 'team', icon: 'spark', title: 'Unser Team', text: 'Menschen, die sich um dein Anliegen kümmern.', keys: /team|über uns|about|mitarbeit/i, opts: { seed: 0 } },
      { slot: 'B', act: 'desk', id: 'leistung', icon: 'clock', title: 'Leistungen', text: 'Was wir für dich tun.', keys: /leistung|service|angebot|beratung|projekt/i, opts: { seed: 1, monitor: true } },
      { slot: 'C', act: 'meeting', id: 'beratung', icon: 'walk', title: 'Beratung', text: 'Erstgespräch – unverbindlich.', keys: /beratung|gespräch|termin|consult/i },
      { slot: 'D', act: 'lounge', id: 'lounge', icon: 'coffee', title: 'Warten & Kaffee', text: 'Kurz Platz nehmen.', keys: /kaffee|lounge/i },
      { slot: 'E', act: 'desk', id: 'arbeit', icon: 'spark', title: 'So arbeiten wir', text: 'Klar, schnell, persönlich.', keys: /prozess|ablauf|arbeit|qualität/i, opts: { seed: 2, monitor: true } },
      { slot: 'F', act: 'reception', id: 'empfang', icon: 'pin', title: 'Empfang', text: 'Hier findest du uns.', keys: /kontakt|adresse|anfahrt/i },
    ],
    floor: 'wood', wallStyle: 'panel',
  },
};

export function buildKit(ctx, kitName, zones) {
  const kit = KITS[kitName] || KITS.office;
  const out = [];
  kit.stations.forEach((st) => {
    const slot = SLOTS[st.slot];
    const g = new THREE.Group();
    g.position.set(...slot.pos); g.rotation.y = slot.rot;
    ctx.world.add(g);
    ctx.pops.push({ g, delay: 0.25 + out.length * 0.1 });
    const act = ACT[st.act](ctx, g, st.opts || {});
    const zone = (zones || []).find((z) => z.id === st.id) || {};
    out.push({ id: st.id, n: String(out.length + 1).padStart(2, '0'), view: slot.view, at: act.anchor, update: act.update, group: g, title: zone.title || st.title });
  });
  return { stations: out, kit };
}

export function animateKit(ctx, stations, t, dt, m) {
  ctx.people.forEach((p) => blink(p, t));
  stations.forEach((s) => s.update(t, dt, m));
  ctx.people.forEach((p, i) => { p.torso.scale.y = 1 + Math.sin(t * 2 + i) * 0.015 * m; });
}
