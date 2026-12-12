// 六種車架、四種前叉、五種車把。每個 function 只管畫自己嗰件；所有接駁點由 bike.js 俾。
import * as THREE from 'three';
import { V, Parts, at, rod, tube, taperTube, lerp, surface } from '../util.js';

const ST = '#cfd5d8', DK = '#2b2f33';
const L = (a, b, t) => a.clone().lerp(b, t), off = (p, x = 0, y = 0, z = 0) => p.clone().add(V(x, y, z));
const ring = (p, dir, r, h, seg = 16) => rod(p.clone().addScaledVector(dir, -h / 2), p.clone().addScaledVector(dir, h / 2), r, r, seg);

/** b: { P, AXIS, BB, REAR, seat(y) -> point on the seat line, seatTop, S, paint, metal, matte } */
export const FRAMES = {
  diamond(b) {
    const { paint: f, metal: m, matte: k, BB, REAR, S, HT, HB } = b, c = S.color, sc = b.seat(Math.min(0.715, b.saddleY - 0.085)), tt = off(HT, -0.005, -0.028);
    f.add(rod(BB, off(sc, 0, 0.012), 0.0155), c); f.add(rod(tt, sc, 0.0145), c); f.add(rod(off(HB, 0, 0.02), BB, 0.0185), c); f.add(ring(sc, V(0, 1, 0), 0.0185, 0.022), S.accent);
    for (const s of [-1, 1]) { f.add(tube([off(BB, -0.015, 0, s * 0.02), V(-0.17, lerp(BB.y, REAR.y, 0.36), s * 0.034), off(REAR, 0, 0, s * 0.042)], 0.0088, 16, 8), c); f.add(tube([off(sc, -0.004, -0.02, s * 0.012), V(lerp(sc.x, REAR.x, 0.4), lerp(sc.y, REAR.y, 0.4), s * 0.03), off(REAR, 0, 0, s * 0.042)], 0.0072, 16, 8), c); }
    const d = BB.clone().sub(HB).normalize();                        // bottle on the down tube, cream band on the paint
    const p0 = L(HB, BB, 0.42), p1 = L(HB, BB, 0.74), n = V(-d.y, d.x, 0).multiplyScalar(d.x < 0 ? -1 : 1).multiplyScalar(0.052); if (n.y < 0) n.negate();
    k.add(rod(p0.clone().add(n), p1.clone().add(n), 0.03, 0.03, 18), '#f6ead2'); k.add(rod(L(p0, p1, -0.16).add(n), p0.clone().add(n), 0.013, 0.024, 14), '#c9252b'); k.add(rod(L(p0, p1, 0.35).add(n), L(p0, p1, 0.6).add(n), 0.0306, 0.0306, 18), '#c9252b');
    for (const t of [0.1, 0.8]) m.add(ring(L(p0, p1, t).add(n), d, 0.0318, 0.004), ST);
    f.add(rod(L(HB, BB, 0.12), L(HB, BB, 0.2), 0.0191), S.accent);
    b.caliper(off(REAR, 0.11, S.R + 0.012 - 0.02), 0.03);
  },
  mtb(b) {
    const { paint: f, matte: k, BB, REAR, S, HT, HB } = b, c = S.color, sc = b.seat(Math.min(0.6, b.saddleY - 0.13));
    f.add(taperTube([off(HB, 0.004, 0.012), V(0.3, 0.6, 0), V(0.14, 0.41, 0), BB], (t) => 0.031 - 0.004 * t, 30, 14), c); f.add(taperTube([off(HT, -0.004, -0.02), V(0.2, lerp(HT.y, sc.y, 0.58), 0), sc], (t) => lerp(0.026, 0.0175, t), 24, 14), c);
    f.add(rod(BB, off(sc, -0.008, 0.03), 0.0185), c); f.add(ring(off(sc, -0.008, 0.032), V(-0.3, 1, 0).normalize(), 0.0225, 0.02), S.accent);
    const g = new THREE.Shape(); g.moveTo(HT.x - 0.01, HT.y - 0.03); g.lineTo(HB.x - 0.02, HB.y + 0.01); g.lineTo(HB.x - 0.1, HB.y - 0.055); g.lineTo(HT.x - 0.12, HT.y - 0.075); f.add(new THREE.ExtrudeGeometry(g, { depth: 0.02, bevelEnabled: false }), c, at(0, 0, -0.01));
    for (const s of [-1, 1]) { f.add(tube([off(BB, -0.02, 0.004, s * 0.026), V(-0.16, BB.y + 0.02, s * 0.052), off(REAR, 0, 0, s * 0.056)], 0.013, 18, 10), c); f.add(tube([off(sc, 0, -0.03, s * 0.016), V(lerp(sc.x, REAR.x, 0.42), lerp(sc.y, REAR.y, 0.36), s * 0.05), off(REAR, 0, 0, s * 0.056)], 0.0105, 18, 10), S.accent); }
    k.add(taperTube([off(HB, -0.06, -0.09), V(0.23, 0.485, 0), V(0.15, 0.39, 0)], () => 0.0335, 10, 14), S.accent);      // down-tube guard
    b.disc(REAR, -1, off(REAR, 0.045, 0.085));
  },
  lowstep(b) {
    const { paint: f, metal: m, matte: k, BB, REAR, S, HT, HB } = b, c = S.color, sc = b.seat(0.56), j = b.seat(0.44);
    const beam = [off(L(HB, HT, 0.45), 0.004), V(0.34, 0.535, 0), V(0.12, 0.465, 0), j]; f.add(taperTube(beam, (t) => lerp(0.033, 0.03, t), 30, 18), c);
    f.add(rod(off(BB, 0.004, -0.02), sc, 0.0205), c); f.add(ring(sc, V(-0.32, 1, 0).normalize(), 0.0245, 0.028), S.accent); m.add(rod(off(sc, 0.02, 0, 0), off(sc, 0.055, 0.012, 0.03), 0.005), ST);
    f.add(rod(V(0.3, 0.515, 0), off(BB, 0.02, 0.02), 0.011), c);      // slim lower brace keeps the step-through low
    const h = V(0.2, 0.491, 0), d = V(1, 0.3, 0).normalize(); for (const q of [-0.018, 0.018]) f.add(ring(h.clone().addScaledVector(d, q), d, 0.041, 0.016, 20), S.accent); m.add(rod(off(h, 0, -0.035, -0.04), off(h, 0, 0.035, -0.04), 0.008), ST); m.add(rod(off(h, 0.004, 0.004, 0.036), off(h, 0.075, 0.018, 0.047), 0.007, 0.005), ST);
    for (const s of [-1, 1]) { f.add(tube([off(BB, -0.015, 0, s * 0.024), off(REAR, 0.06, 0.01, s * 0.044), off(REAR, 0, 0, s * 0.045)], 0.0105, 14, 8), c); f.add(tube([off(j, -0.01, 0.015, s * 0.016), off(L(j, REAR, 0.5), 0, 0.012, s * 0.04), off(REAR, 0, 0, s * 0.045)], 0.009, 14, 8), c); }
    // Little rear carrier.
    const y = REAR.y + S.R + 0.052; for (const z of [-0.05, 0, 0.05]) m.add(tube([V(REAR.x + 0.12, y - 0.004, z), V(REAR.x - 0.14, y, z)], 0.0045, 6, 6), ST); for (const x of [0.1, 0, -0.12]) m.add(rod(V(REAR.x + x, y - 0.002, -0.05), V(REAR.x + x, y - 0.002, 0.05), 0.004), ST);
    for (const s of [-1, 1]) m.add(rod(V(REAR.x - 0.05, y, s * 0.05), off(REAR, 0, 0, s * 0.05), 0.004), ST); m.add(rod(V(REAR.x + 0.12, y - 0.004, 0), b.seat(0.5), 0.005), ST); void k;
  },
  arch(b) {
    const { paint: f, metal: m, matte: k, BB, REAR, S, HT, HB } = b, c = S.color, sc = b.seat(0.585), j = b.seat(0.345);
    // The signature: one long tube that rises out of the head tube and bows over before diving to the seat tube.
    f.add(taperTube([off(L(HB, HT, 0.5), 0.006, 0), V(0.405, 0.585, 0), V(0.28, 0.605, 0), V(0.14, 0.555, 0), V(0.02, 0.45, 0), j], () => 0.0225, 44, 16), c);
    f.add(rod(off(BB, 0.004, -0.012), sc, 0.0195), c); f.add(ring(sc, V(-0.32, 1, 0).normalize(), 0.023, 0.02), S.accent); m.add(rod(off(sc, -0.02, 0.004, 0), off(sc, -0.05, -0.012, 0.028), 0.005), ST);
    const h = V(0.21, 0.588, 0), d = V(1, 0.24, 0).normalize(); for (const q of [-0.014, 0.014]) f.add(ring(h.clone().addScaledVector(d, q), d, 0.03, 0.012, 20), S.accent); k.add(rod(off(h, 0, 0, 0.026), off(h, 0, 0.002, 0.05), 0.0055), DK); k.add(new THREE.BoxGeometry(0.014, 0.05, 0.01), DK, at(h.x, h.y + 0.002, 0.052));
    // Rear triangle hinges under the bottom bracket; a rubber block takes the knocks behind the seat tube.
    const sb = off(b.seat(0.47), -0.028, 0), pv = off(BB, -0.028, -0.018);
    for (const s of [-1, 1]) { f.add(tube([off(pv, 0, 0, s * 0.026), off(REAR, 0.07, 0.004, s * 0.042), off(REAR, 0, 0, s * 0.043)], 0.0098, 14, 8), c); f.add(tube([off(sb, -0.034, 0.004, s * 0.012), off(L(sb, REAR, 0.5), -0.012, 0.022, s * 0.036), off(REAR, 0, 0, s * 0.043)], 0.0085, 14, 8), c); }
    m.add(rod(off(pv, 0, 0, -0.034), off(pv, 0, 0, 0.034), 0.0135), ST); k.add(new THREE.SphereGeometry(0.024, 16, 12), '#e8b23a', at(sb.x - 0.016, sb.y + 0.002, 0, 0, 0, 0, 0.95, 1.05, 1.05)); m.add(ring(off(sb, -0.038, 0.004), V(1, 0, 0), 0.017, 0.008), ST);
    // Rack with the tiny rollers the folded bike is pushed along on.
    const y = REAR.y + S.R + 0.046; for (const z of [-0.045, 0.045]) m.add(tube([V(REAR.x + 0.1, y, z), V(REAR.x - 0.15, y + 0.006, z)], 0.0045, 6, 6), ST); for (const x of [0.1, -0.02, -0.15]) m.add(rod(V(REAR.x + x, y + 0.003, -0.045), V(REAR.x + x, y + 0.003, 0.045), 0.004), ST); for (const s of [-1, 1]) { m.add(rod(V(REAR.x - 0.04, y, s * 0.045), off(REAR, 0, 0, s * 0.05), 0.0035), ST); for (const x of [0.1, -0.15]) k.add(new THREE.CylinderGeometry(0.0205, 0.0205, 0.014, 18), DK, at(REAR.x + x, y + 0.004, s * 0.062, Math.PI / 2)); }
  },
  monocoque(b) {
    const { paint: f, metal: m, matte: k, BB, REAR, S, HT, HB } = b, c = S.color, sc = b.seat(0.6), s0 = new THREE.Shape(), w = 0.03;
    // One pressed beam: deep at the head, waisted in the middle, with a long triangular window.
    s0.moveTo(HT.x + 0.012, HT.y - 0.005); s0.lineTo(HB.x + 0.012, HB.y + 0.008); s0.quadraticCurveTo(0.27, 0.43, BB.x + 0.05, BB.y - 0.03); s0.quadraticCurveTo(BB.x, BB.y - 0.052, BB.x - 0.05, BB.y - 0.01); s0.lineTo(sc.x - 0.024, sc.y - 0.02); s0.lineTo(sc.x + 0.028, sc.y - 0.012); s0.quadraticCurveTo(0.0, 0.49, 0.1, 0.505); s0.quadraticCurveTo(0.27, 0.56, HT.x + 0.012, HT.y - 0.005);
    const hole = new THREE.Path(); hole.moveTo(0.355, 0.565); hole.quadraticCurveTo(0.2, 0.49, 0.085, 0.45); hole.quadraticCurveTo(0.03, 0.44, 0.045, 0.385); hole.quadraticCurveTo(0.06, 0.345, 0.12, 0.385); hole.quadraticCurveTo(0.25, 0.47, 0.355, 0.565); s0.holes.push(hole);
    f.add(new THREE.ExtrudeGeometry(s0, { depth: w, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.006, bevelSegments: 3, curveSegments: 18 }).translate(0, 0, -w / 2), c);
    f.add(rod(b.seat(0.4), sc, 0.0215), c); f.add(ring(sc, V(-0.32, 1, 0).normalize(), 0.0255, 0.024), S.accent);
    // Swing arm and elastomer: the rear suspension.
    const pv = off(BB, -0.046, 0.012), el = V(-0.165, 0.44, 0);
    for (const s of [-1, 1]) { f.add(tube([off(pv, 0, 0, s * 0.03), V(-0.2, BB.y + 0.012, s * 0.045), off(REAR, 0, 0, s * 0.046)], 0.0125, 16, 8), c); f.add(tube([off(el, -0.035, -0.012, s * 0.014), V(-0.3, 0.375, s * 0.042), off(REAR, 0, 0, s * 0.046)], 0.0095, 16, 8), c); }
    m.add(rod(off(pv, 0, 0, -0.042), off(pv, 0, 0, 0.042), 0.015), ST); const ea = off(b.seat(0.455), -0.018, 0), eb = off(el, -0.04, -0.014); k.add(rod(ea, eb, 0.0215, 0.0215, 16), S.accent); for (const t of [0.02, 0.5, 0.98]) m.add(ring(L(ea, eb, t), eb.clone().sub(ea).normalize(), 0.024, 0.005), ST);
    b.caliper(off(REAR, 0.08, S.R + 0.0), 0.03);
  },
  truss(b) {
    const { paint: f, metal: m, matte: k, BB, REAR, S, HT, HB } = b, c = S.color, r = 0.0062, top = b.seat(Math.min(0.64, b.saddleY - 0.12)), low = b.seat(0.36);
    f.add(rod(off(BB, 0.002, -0.01), off(top, 0, 0.03), 0.0165), c); f.add(ring(off(top, -0.004, 0.034), V(-0.32, 1, 0).normalize(), 0.0205, 0.022), S.accent);
    // Space frame: four thin longerons, laced on all sides.
    const zH = 0.026, zS = 0.03, A = (s) => off(HT, -0.012, -0.02, s * zH), B = (s) => off(HB, -0.012, 0.012, s * zH), Cc = (s) => off(top, 0.01, -0.01, s * zS), D = (s) => off(low, 0.012, 0, s * zS), n = 5;
    for (const s of [-1, 1]) {
      f.add(rod(A(s), Cc(s), r), c); f.add(rod(B(s), D(s), r), c);
      for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 0.5) / n, t2 = (i + 1) / n; f.add(rod(L(B(s), D(s), t0), L(A(s), Cc(s), t1), 0.0044, 0.0044, 8), c); f.add(rod(L(A(s), Cc(s), t1), L(B(s), D(s), t2), 0.0044, 0.0044, 8), c); }
      // Rear truss, a slim pyramid to the axle.
      const e = off(REAR, 0.012, 0, s * 0.044), T = off(top, -0.014, -0.04, s * 0.02), U = off(low, -0.016, 0.0, s * 0.026); f.add(rod(T, e, r), c); f.add(rod(U, e, r), c); for (let i = 0; i < 3; i++) { const p = L(U, e, i / 3.6), q = L(T, e, (i + 0.5) / 3.6), w = L(U, e, (i + 1) / 3.6); f.add(rod(p, q, 0.004, 0.004, 8), c); f.add(rod(q, w, 0.004, 0.004, 8), c); }
    }
    for (let i = 0; i <= n; i++) { f.add(rod(L(A(-1), Cc(-1), i / n), L(A(1), Cc(1), i / n), 0.0036, 0.0036, 6), c); f.add(rod(L(B(-1), D(-1), i / n), L(B(1), D(1), i / n), 0.0036, 0.0036, 6), c); if (i < n) f.add(rod(L(A(-1), Cc(-1), i / n), L(A(1), Cc(1), (i + 1) / n), 0.0032, 0.0032, 6), c); }
    for (const p of [HT, HB]) for (const s of [-1, 1]) f.add(rod(off(p, 0, p === HT ? -0.02 : 0.012), off(p, -0.014, p === HT ? -0.02 : 0.012, s * zH), 0.0075), c);
    k.add(rod(off(top, -0.03, -0.05), off(L(top, REAR, 0.2), 0.0, 0.0), 0.017, 0.017, 14), '#33383b');           // rear rubber cone
    // Leather tool roll under the saddle: a mechanic never rides without it.
    const q = off(b.seat(b.saddleY - 0.055), -0.1, 0); k.add(new THREE.CylinderGeometry(0.03, 0.03, 0.15, 18), '#7a4a2b', at(q.x, q.y, 0, Math.PI / 2)); for (const z of [-0.045, 0.045]) k.add(new THREE.TorusGeometry(0.0305, 0.0035, 6, 20), '#4a2c19', at(q.x, q.y, z)); m.add(rod(off(q, 0, 0.02, 0), b.seat(b.saddleY - 0.03), 0.004), ST);
    for (const z of [-0.085, 0.084]) m.add(rod(V(q.x + 0.004, q.y + 0.004, z * 0.86), V(q.x + 0.004, q.y + 0.004, z * 1.12), 0.006), ST);
  },
};

/** f: { P, AXIS, FRONT, S, k (paint), km (metal), kb (matte) } – everything that turns with the bars. */
export const FORKS = {
  rigid({ P, FRONT: F, S, k, km }) {
    const c = P(S.crown), g = S.tyre + 0.017; k.add(rod(P(S.crown - 0.012), P(S.headTube[0] + 0.005), 0.0215, 0.0205, 14), S.color);
    for (const s of [-1, 1]) k.add(taperTube([off(c, 0, 0.004, 0), off(c, 0.006, -0.012, s * g), off(L(c, F, 0.5), -0.008, 0, s * (g + 0.006)), off(F, 0, 0, s * 0.042)], (t) => lerp(0.0125, 0.0085, t), 26, 10), S.color); void km;
  },
  susp({ P, AXIS, FRONT: F, S, k, km, kb, disc }) {
    const c = P(S.crown), n = V(AXIS.y, -AXIS.x, 0), fwd = F.clone().sub(P(0)).dot(n), leg = (s, t) => P(t).addScaledVector(n, 0.018).add(V(0, 0, s * 0.062)), top = S.crown;
    k.add(rod(P(top - 0.008), P(S.headTube[0] + 0.004), 0.025, 0.023, 14), DK); for (const s of [-1, 1]) {
      k.add(rod(c, leg(s, top + 0.004), 0.02, 0.0225, 12), DK); k.add(ring(leg(s, top), AXIS, 0.0245, 0.04), DK); km.add(rod(leg(s, top - 0.01), leg(s, top - 0.2), 0.0165, 0.0165, 16), '#e3c27a');     // gold stanchions
      kb.add(ring(leg(s, top - 0.155), AXIS, 0.0235, 0.014), '#1b1e20'); k.add(rod(leg(s, top - 0.16), leg(s, 0.03), 0.024, 0.021, 16), S.color); k.add(rod(leg(s, 0.045), off(F, 0, 0, s * 0.056), 0.0165, 0.015, 12), S.color);
    } kb.add(tube([leg(-1, top - 0.185), P(top - 0.135).addScaledVector(n, 0.045), leg(1, top - 0.185)], 0.0125, 18, 10), S.color); disc(F, -1, leg(-1, 0.09)); void fwd;
  },
  link({ P, AXIS, FRONT: F, S, k, km, kb }) { // leading link with a coil spring
    const c = P(S.crown), g = 0.047, pv = off(F, -0.075, 0.03); k.add(rod(P(S.crown - 0.01), P(S.headTube[0] + 0.004), 0.0235, 0.0215, 14), S.color);
    for (const s of [-1, 1]) { const q = off(pv, 0, 0, s * g); k.add(taperTube([c, off(c, 0.002, -0.014, s * 0.034), off(L(c, pv, 0.55), -0.006, 0, s * g), q], (t) => lerp(0.014, 0.011, t), 22, 10), S.color); k.add(rod(q, off(F, 0, 0, s * g), 0.012, 0.01, 10), S.accent); km.add(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 14), ST, at(pv.x, pv.y, s * (g + 0.006), Math.PI / 2)); k.add(rod(off(F, 0.0, 0.0, s * g), off(F, 0.006, S.R + 0.026, s * 0.034), 0.0065), S.color); }
    k.add(rod(off(F, 0.006, S.R + 0.026, -0.036), off(F, 0.006, S.R + 0.026, 0.036), 0.0075), S.color);
    const a = off(F, 0.006, S.R + 0.03), d = P(S.headTube[1] - 0.03).sub(a), len = d.length(); d.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), pts = []; for (let i = 0; i <= 96; i++) { const t = i / 96, an = t * Math.PI * 2 * 7; pts.push(V(Math.cos(an) * 0.0165, 0.012 + t * (len - 0.05), Math.sin(an) * 0.0165).applyQuaternion(q).add(a)); } kb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.0036, 6), S.accent); km.add(rod(a, a.clone().addScaledVector(d, len - 0.022), 0.0075), ST); void AXIS;
  },
  leading({ P, FRONT: F, S, k, km, kb }) { // slim twin-tube fork with a polished link
    const c = P(S.crown), g = 0.04, up = off(F, -0.05, 0.028); k.add(rod(P(S.crown - 0.012), P(S.headTube[0] + 0.004), 0.0195, 0.0185, 14), S.color);
    for (const s of [-1, 1]) { const q = off(up, 0, 0, s * g); k.add(tube([off(c, 0.012, 0, s * 0.014), off(c, 0.013, -0.012, s * 0.032), q], 0.0062, 16, 8), S.color); k.add(tube([off(c, -0.014, 0, s * 0.014), off(c, -0.012, -0.012, s * 0.032), off(q, -0.02, 0.016)], 0.0062, 16, 8), S.color); km.add(rod(off(q, -0.02, 0.016), off(F, 0, 0, s * g), 0.0085), ST); km.add(rod(off(F, 0, 0, s * g), off(L(F, c, 0.62), 0.016, 0, s * 0.037), 0.004), ST); }
    kb.add(rod(P(S.headTube[1] + 0.012), P(S.headTube[1] + 0.05), 0.0225, 0.0225, 16), '#33383b');
  },
};

/** Returns the two grips (right, left): centre c, unit axis along the bar, and kind. */
export const BARS = {
  drop(H, { km, kb, S }) {
    const g = []; for (const s of [1, -1]) {
      const z = 0.205, p = [H, off(H, 0, 0, s * 0.14), off(H, 0.018, 0, s * 0.195), off(H, 0.085, 0.002, s * z), off(H, 0.128, -0.045, s * (z + 0.003)), off(H, 0.112, -0.112, s * (z + 0.008)), off(H, 0.05, -0.136, s * (z + 0.01)), off(H, -0.03, -0.138, s * (z + 0.012))];
      kb.add(tube(p, 0.0132, 60, 10), S.accent); kb.add(new THREE.SphereGeometry(0.0142, 10, 8), '#33383b', new THREE.Matrix4().setPosition(p[7]));
      kb.add(taperTube([off(H, 0.05, 0.008, s * z), off(H, 0.1, 0.018, s * z), off(H, 0.142, 0.03, s * z), off(H, 0.158, 0.056, s * z)], (t) => lerp(0.0155, 0.0135, t), 22, 12), '#3a3f43'); kb.add(new THREE.SphereGeometry(0.0145, 12, 8), '#3a3f43', new THREE.Matrix4().setPosition(off(H, 0.158, 0.058, s * z)));
      km.add(taperTube([off(H, 0.152, 0.03, s * z), off(H, 0.166, -0.01, s * z), off(H, 0.158, -0.06, s * z), off(H, 0.172, -0.1, s * z)], () => 0.0062, 18, 8), ST); g.push({ c: off(H, 0.1, 0.0185, s * z), rear: V(-1, -0.17, 0) });
    } return { kind: 'along', grips: g, perch: off(H, 0.0, 0.03, 0) };
  },
  straight(H, { km, kb, S }, hw, rise, sweep, gl) {
    const g = []; for (const s of [1, -1]) { const tip = off(H, -hw * sweep, rise, s * hw), k = off(H, 0, rise * 0.9, s * Math.min(0.12, hw * 0.4)); km.add(tube(rise > 0.005 ? [H, off(H, 0, 0, s * 0.03), k, tip] : [H, L(H, tip, 0.2), tip], 0.0112, 30, 10), S.id === 'mtb' ? DK : ST); const ax = tip.clone().sub(k).normalize(), a = tip.clone().addScaledVector(ax, -gl); kb.add(rod(a, tip, 0.0165, 0.0165, 14), '#33383b'); for (const q of [a, tip]) kb.add(ring(q, ax, 0.0195, 0.006), S.id === 'mtb' ? S.color : DK); const c = tip.clone().addScaledVector(ax, -gl * 0.52); g.push({ c, out: ax }); const b = a.clone().addScaledVector(ax, -0.02); km.add(rod(off(b, 0.01), off(b, 0.045, -0.012, 0), 0.007), DK); km.add(tube([off(b, 0.045, -0.012, 0), off(L(b, tip, 0.3), 0.062, -0.018), off(L(b, tip, 0.85), 0.055, -0.02)], 0.0045, 14, 6), ST); }
    return { kind: 'across', grips: g, perch: off(H, 0.0, rise + 0.02, 0) };
  },
  wide: (H, p) => BARS.straight(H, p, 0.345, 0.022, 0.1, 0.125), flat: (H, p) => BARS.straight(H, p, 0.28, 0.0, 0.07, 0.12), riser: (H, p) => BARS.straight(H, p, 0.285, 0.03, 0.06, 0.12),
  m(H, { km, kb }) {
    const g = []; for (const s of [1, -1]) { const p = [H, off(H, 0, 0, s * 0.055), off(H, 0.0, 0.022, s * 0.1), off(H, -0.002, 0.085, s * 0.138), off(H, -0.006, 0.126, s * 0.168), off(H, -0.014, 0.132, s * 0.205), off(H, -0.028, 0.133, s * 0.295)]; km.add(tube(p, 0.0115, 56, 10), ST); const ax = p[6].clone().sub(p[5]).normalize(), a = p[6].clone().addScaledVector(ax, -0.115); kb.add(rod(a, p[6], 0.0165, 0.0165, 14), '#33383b'); for (const q of [a, p[6]]) kb.add(ring(q, ax, 0.0188, 0.006), '#1f2326'); g.push({ c: p[6].clone().addScaledVector(ax, -0.06), out: ax }); km.add(tube([off(a, 0.012, -0.006, -s * 0.02), off(a, 0.05, -0.02, 0), off(L(a, p[6], 0.8), 0.052, -0.026)], 0.0045, 14, 6), ST); }
    return { kind: 'across', grips: g, perch: off(H, 0.004, 0.024, 0) };
  },
  swept(H, { km, kb }) {
    const g = []; for (const s of [1, -1]) { const q = (x, y, z) => off(H, x, y, s * z), p = [H, q(0.02, 0.006, 0.07), q(0.022, 0.03, 0.15), q(-0.02, 0.05, 0.23), q(-0.135, 0.05, 0.282)]; km.add(tube(p, 0.0105, 40, 10), ST); const A = q(-0.04, 0.0505, 0.2425), B = q(-0.148, 0.05, 0.288); kb.add(rod(A, B, 0.0165, 0.0165, 14), '#7a4a2b'); kb.add(new THREE.SphereGeometry(0.0168, 12, 8), '#7a4a2b', new THREE.Matrix4().setPosition(B)); g.push({ c: L(A, B, 0.42), rear: B.clone().sub(A).normalize() }); km.add(tube([q(0.005, 0.03, 0.2), q(-0.03, 0.02, 0.235), q(-0.1, 0.01, 0.262)], 0.0045, 12, 6), ST); }
    km.add(new THREE.SphereGeometry(0.02, 16, 10, 0, 6.2832, 0, 1.6), '#e0b45a', at(H.x + 0.022, H.y + 0.03, 0.1)); return { kind: 'along', grips: g, perch: off(H, 0.01, 0.026, 0) };
  },
};
export { surface, L as mixP, off, ring };
