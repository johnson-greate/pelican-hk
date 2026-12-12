// 塘鵝身體：一個按角色參數變形嘅 signed distance field。身、S 頸、頭係同一塊皮，
// 羽毛、頸巾、相機帶全部用同一個 SDF 貼住身體，所以換體型唔會穿模。
// Space: metres before the rider's overall scale; +x forward, +y up, +z the rider's right.
import * as THREE from 'three';
import { V, smooth, keys } from '../util.js';

export const PIVOT = V(-0.2, 0.83, 0);                  // where the belly rests on the saddle
export const THIGH = 0.365, SHIN = 0.395, ANKLE = V(-0.06, 0.03, 0);
const NECK_BASE = V(-0.06, 1.24);
const NECK_PTS = [[-0.06, 1.24], [0.045, 1.32], [0.125, 1.42], [0.148, 1.535], [0.075, 1.645], [-0.028, 1.74], [-0.052, 1.86], [0.02, 1.965]];

const ell = (x, y, z, c, r, rot = 0) => {
  let dx = x - c[0], dy = y - c[1]; const dz = z - c[2];
  if (rot) { const s = Math.sin(rot), k = Math.cos(rot), t = dx * k + dy * s; dy = -dx * s + dy * k; dx = t; }
  const k0 = Math.hypot(dx / r[0], dy / r[1], dz / r[2]);
  const k1 = Math.hypot(dx / (r[0] * r[0]), dy / (r[1] * r[1]), dz / (r[2] * r[2]));
  return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
};
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

export class Anatomy {
  constructor(shape) {
    const { girth: [gx, gy, gz], chest: ch, neck: [nw, nh, nt], head: hd } = this.shape = shape;
    const warp = (x, y) => V(NECK_BASE.x + (x - NECK_BASE.x) * nw, NECK_BASE.y + (y - NECK_BASE.y) * nh);
    this.HEAD = warp(0.06, 1.985); this.HR = V(0.153, 0.131, 0.122).multiplyScalar(hd);
    this.neck = new THREE.CatmullRomCurve3(NECK_PTS.map(([x, y]) => warp(x, y)));
    const r0 = keys([[0, 0.16], [0.2, 0.118], [0.4, 0.084], [0.65, 0.068], [0.85, 0.07], [1, 0.085]]);
    this.neckR = (t) => r0(t) * (t < 0.2 ? 1 + (nt - 1) * t / 0.2 : nt);
    const NS = this.NS = 48; this.neckS = Array.from({ length: NS + 1 }, (_, i) => { const p = this.neck.getPoint(i / NS); return [p.x, p.y, this.neckR(i / NS)]; });
    const bry = 0.25 * gy, by = 0.745 + bry;             // a bigger belly grows up and out, never down through the saddle
    this.belly = [[-0.135, by, 0], [0.272 * gx, bry, 0.268 * gz]];
    this.chest = [[-0.075, 1.2, 0], [0.18 * ch, 0.19, 0.18 * ch]];
    this.rump = [[-0.23 - 0.135 * gx, 0.985, 0], [0.11, 0.085, 0.115 * gz]];
    this.sh = [[-0.07, 1.235, 0.135 * ch], [0.1, 0.1, 0.075]];
    this.hipC = [[-0.12, 0.91, 0.145 * gz], [0.14 * Math.sqrt(gx), 0.12, 0.105 * gz]];
    this.hip = V(-0.15, 0.93, 0.135 * gz);
    this.headArr = this.HEAD.toArray(); this.hrArr = this.HR.toArray();
    this.cheek = [[this.HEAD.x + 0.055 * hd, this.HEAD.y - 0.045 * hd, 0.055 * hd], [0.075 * hd, 0.06 * hd, 0.05 * hd]];
    this.sdf = this.sdf.bind(this); this.grad = this.grad.bind(this);
    const z = this.surface(V(-0.06, 1.2, 0.5), V(0, 0, -1)).z; this.shoulder = V(-0.05, 1.215, z - 0.012);
    this.lo = [-0.66, 0.7, -0.36]; this.hi = [Math.max(0.28, this.HEAD.x + this.HR.x + 0.05), this.HEAD.y + this.HR.y + 0.04, 0.36];
  }
  sdf(x, y, z) {
    const az = Math.abs(z);
    let d = ell(x, y, z, ...this.belly, 0.1);
    d = smin(d, ell(x, y, z, ...this.chest, 0.3), 0.17);
    d = smin(d, ell(x, y, z, ...this.rump, -0.15), 0.1);
    d = smin(d, ell(x, y, az, ...this.sh), 0.1);
    d = smin(d, ell(x, y, az, ...this.hipC), 0.1);
    if (y > 1.05) {
      let n = 9;
      for (const s of this.neckS) n = Math.min(n, Math.hypot(x - s[0], y - s[1], z) - s[2]);
      d = smin(d, n, 0.09);
      if (y > this.HEAD.y - 0.385) {
        d = smin(d, ell(x, y, z, this.headArr, this.hrArr), 0.05);
        d = smin(d, ell(x, y, az, ...this.cheek), 0.05);
      }
    }
    return d;
  }
  grad(x, y, z, o) {
    const e = 0.003, f = this.sdf;
    return o.set(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).divideScalar(2 * e);
  }
  /** Marches from p along dir until it meets the skin. */
  surface(p, dir) { const q = p.clone(); for (let i = 0; i < 60; i++) q.addScaledVector(dir, this.sdf(q.x, q.y, q.z) * 0.8); return q; }
  /** Moves p onto the skin plus an offset, along the local normal. */
  drape(p, off = 0, n = V()) {
    for (let i = 0; i < 5; i++) { const d = this.sdf(p.x, p.y, p.z) - off; this.grad(p.x, p.y, p.z, n).normalize(); p.addScaledVector(n, -d); }
    return p;
  }
}

/** Naive surface nets: turns the field into one smooth mesh. */
export function surfaceNets(sdf, lo, hi, h) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = n;
  const val = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1);
  const I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[I(i, j, k)] = sdf(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const pos = [], idx = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0;
    const edge = (a, b, c0, d, e, f) => {
      const p = val[I(i + a, j + b, k + c0)], q = val[I(i + d, j + e, k + f)];
      if (p < 0 === q < 0) return;
      const t = p / (p - q); sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c0 + (f - c0) * t; c++;
    };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { edge(0, a, b, 1, a, b); edge(a, 0, b, a, 1, b); edge(a, b, 0, a, b, 1); }
    if (c) { id[I(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + sx / c) * h, lo[1] + (j + sy / c) * h, lo[2] + (k + sz / c) * h); }
  }
  const quad = (a, b, c, d, f) => { if (f) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = val[I(i, j, k)] < 0;
    if (v !== val[I(i + 1, j, k)] < 0) quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], v);
    if (v !== val[I(i, j + 1, k)] < 0) quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], v);
    if (v !== val[I(i, j, k + 1)] < 0) quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], v);
  }
  return { pos, idx };
}
export { smooth };
