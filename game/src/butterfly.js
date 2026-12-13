// The blue butterfly from the previous episode. It flutters round the pelican and, now and then, hitches a ride.
import * as THREE from 'three';
import { V, Parts, at, tube, canvasTex, lerp, smooth, clamp } from './util.js';

function wingTex() {
  return canvasTex(256, 256, (g) => {
    const path = (k) => { // upper + lower wing; root at (18,140)
      g.beginPath(); g.moveTo(18, 138);
      g.bezierCurveTo(50, 60 + k, 130, 8 + k, 214 - k, 14 + k); g.bezierCurveTo(252 - k, 20 + k, 244 - k, 78, 206 - k, 116); g.bezierCurveTo(190 - k, 132, 170, 138, 150, 142);
      g.bezierCurveTo(196 - k, 146, 206 - k, 178, 188 - k, 208 - k); g.bezierCurveTo(168, 246 - k, 120, 248 - k, 92, 214 - k); g.bezierCurveTo(66, 184, 40, 164, 18, 144); g.closePath();
    };
    path(0); g.fillStyle = '#10243f'; g.fill();
    g.save(); path(0); g.clip(); path(13);
    const r = g.createRadialGradient(30, 138, 6, 60, 130, 190); r.addColorStop(0, '#0d4fa0'); r.addColorStop(0.35, '#1d86e0'); r.addColorStop(0.75, '#48b8f5'); r.addColorStop(1, '#1b64b8');
    g.fillStyle = r; g.fill();
    g.strokeStyle = 'rgba(12,34,66,.6)'; g.lineWidth = 2.6;
    for (const [x, y] of [[214, 30], [226, 66], [204, 104], [160, 24], [186, 170], [172, 208], [126, 230]]) { g.beginPath(); g.moveTo(22, 140); g.quadraticCurveTo(80, (y + 140) / 2, x, y); g.stroke(); }
    g.fillStyle = '#f4f8ff'; for (const [x, y, q] of [[226, 34, 4.5], [234, 54, 4], [230, 76, 3.6], [194, 186, 3.6], [180, 212, 3.6], [150, 232, 3.2]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
    g.restore();
  });
}

export class Butterfly {
  constructor() {
    const g = this.root = new THREE.Group(), b = new Parts();
    b.add(new THREE.SphereGeometry(1, 10, 8), '#1b2432', at(0, 0, 0, 0, 0, 0, 0.034, 0.0075, 0.0075)); b.add(new THREE.SphereGeometry(0.0085, 10, 8), '#1b2432', at(0.036, 0.003, 0));
    for (const s of [-1, 1]) { b.add(tube([V(0.04, 0.006, s * 0.003), V(0.062, 0.022, s * 0.012), V(0.078, 0.03, s * 0.021)], 0.0011, 8, 4), '#1b2432'); b.add(new THREE.SphereGeometry(0.003, 6, 5), '#1b2432', at(0.078, 0.03, s * 0.021)); }
    g.add(b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })));
    const m = new THREE.MeshStandardMaterial({ map: wingTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45, emissive: '#1a6fd0', emissiveIntensity: 0.22, envMapIntensity: 0.8 });
    this.w = [1, -1].map((s) => {
      const geo = new THREE.PlaneGeometry(0.17, 0.17, 4, 4); geo.translate(0.085 - 0.012, 0.0075, 0); // x = span, y = fore-aft
      const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 * Math.sin(p.getX(i) / 0.17 * 3));
      const o = new THREE.Mesh(geo, m); o.castShadow = true; const h = new THREE.Group(); o.matrixAutoUpdate = false;
      // map span to +/-z and the wing's leading edge to +x
      o.matrix.makeBasis(V(0, 0, s), V(1, 0, 0), V(0, 1, 0)); h.add(o); g.add(h); return { h, s };
    });
    g.scale.setScalar(1.35);
    this.p = V(-0.8, 1.7, -0.1); this.v = V(); this.k = 0; this.flap = 0; this.yaw = 0;
  }
  /** perch: where it lands, the top of the rider's hat. */
  update(dt, time, speed, perch) {
    const T = 26, t = time % T, land = smooth(15, 17.5, t) * (1 - smooth(23, 24.5, t)); this.k = land;
    const a = time * 0.62, tgt = V(-0.82 + 0.2 * Math.sin(a) + 0.07 * Math.sin(a * 2.7), 1.74 + 0.12 * Math.sin(a * 1.7 + 1) + 0.05 * Math.sin(time * 5.1), -0.1 + 0.24 * Math.cos(a * 1.13));   // above the tail: well away from bars, wings and feet
    tgt.lerp(perch, land);
    const old = this.p.clone(); this.p.lerp(tgt, 1 - Math.exp(-(land > 0.98 ? 30 : 5) * dt));
    if (dt > 0) this.v.lerp(this.p.clone().sub(old).divideScalar(dt), 1 - Math.exp(-4 * dt));
    this.root.position.copy(this.p);
    const want = land > 0.6 ? 0.35 : Math.atan2(-this.v.z, 1.1 + this.v.x); this.yaw = lerp(this.yaw, want, 1 - Math.exp(-5 * dt));
    this.root.rotation.set(lerp(0.95, 0.5, land), this.yaw, lerp(0.35 + clamp(this.v.y, -0.5, 0.5) * 0.5, 0.12, land), 'YXZ');   // tilted so its blue upper side shows
    this.flap += dt * lerp(27, 3.2, land);
    const f = lerp(0.42 + 0.62 * Math.sin(this.flap), 0.62 + 0.3 * Math.sin(this.flap), land);
    this.w.forEach(({ h, s }) => { h.rotation.x = -s * f; });
    if (land > 0.9) this.root.position.y += 0.004;
  }
}
