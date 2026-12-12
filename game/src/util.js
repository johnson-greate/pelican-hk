import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Monotone cubic (Fritsch–Carlson) curve through [x, y] keys: smooth, with no overshoot or stair-steps. */
export function keys(list) {
  const n = list.length, x = list.map((k) => k[0]), y = list.map((k) => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return (v) => {
    if (v <= x[0]) return y[0];
    if (v >= x[n - 1]) return y[n - 1];
    let i = 0; while (v > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (v - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/** Parametric surface. f(u, v, outVec3), optional color(u, v, outColor). */
export function surface(f, nu, nv, { wrap = false, color = null, flip = false } = {}) {
  const cols = wrap ? nv : nv + 1;
  const pos = new Float32Array((nu + 1) * cols * 3);
  const col = new Float32Array((nu + 1) * cols * 3), uv = new Float32Array((nu + 1) * cols * 2);
  const p = V(), c = new THREE.Color();
  for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j < cols; j++, k += 3) {
    f(i / nu, j / nv, p); uv[k / 3 * 2] = j / nv; uv[k / 3 * 2 + 1] = i / nu;
    pos[k] = p.x; pos[k + 1] = p.y; pos[k + 2] = p.z;
    c.setRGB(1, 1, 1);
    if (color) color(i / nu, j / nv, c, p);
    col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
  }
  const idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const j1 = wrap ? (j + 1) % nv : j + 1;
    const a = i * cols + j, b = i * cols + j1, d = (i + 1) * cols + j, e = (i + 1) * cols + j1;
    if (flip) idx.push(a, b, d, b, e, d); else idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Collects coloured parts and merges them into one draw call. */
export class Parts {
  constructor(uv = false) { this.list = []; this.uv = uv; }
  add(geo, color, matrix) {
    const g = geo.clone();
    if (matrix) {
      g.applyMatrix4(matrix);
      if (matrix.determinant() < 0 && g.index) {
        const a = g.index.array;
        for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; }
      }
    }
    const n = g.attributes.position.count;
    if (color !== undefined && color !== null) {
      const c = new THREE.Color(color), old = g.attributes.color, arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        arr[i * 3] = c.r * (old ? old.getX(i) : 1);
        arr[i * 3 + 1] = c.g * (old ? old.getY(i) : 1);
        arr[i * 3 + 2] = c.b * (old ? old.getZ(i) : 1);
      }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    } else if (!g.attributes.color) {
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k) && !(this.uv && k === 'uv')) g.deleteAttribute(k);
    if (this.uv && !g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!g.index) g.setIndex([...Array(n).keys()]);
    this.list.push(g);
    return this;
  }
  geometry() { return mergeGeometries(this.list); }
  get empty() { return !this.list.length; }
  mesh(mat, shadow = true) {
    const m = new THREE.Mesh(this.geometry(), mat);
    m.castShadow = shadow; m.receiveShadow = shadow;
    return m;
  }
}

const UP = V(0, 1, 0);
export function at(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(V(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
}
/** Cylinder between two points. */
export function rod(a, b, r0, r1 = r0, seg = 10) {
  const d = b.clone().sub(a), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1);
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().addScaledVector(d, 0.5),
    new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1)));
  return g;
}
export const tube = (pts, r, seg = 24, rad = 8, closed = false) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, rad, closed);

/** Tube whose radius varies: r(t). */
export function taperTube(pts, r, seg = 20, rad = 8) {
  const c = new THREE.CatmullRomCurve3(pts), fr = c.computeFrenetFrames(seg), g = new THREE.BufferGeometry();
  const pos = [], idx = [], p = V();
  for (let i = 0; i <= seg; i++) {
    c.getPointAt(i / seg, p);
    for (let j = 0; j < rad; j++) {
      const a = j / rad * Math.PI * 2, R = r(i / seg), n = fr.normals[i], b = fr.binormals[i];
      pos.push(p.x + R * (Math.cos(a) * n.x + Math.sin(a) * b.x), p.y + R * (Math.cos(a) * n.y + Math.sin(a) * b.y), p.z + R * (Math.cos(a) * n.z + Math.sin(a) * b.z));
      if (i < seg) {
        const k = i * rad + j, k1 = i * rad + (j + 1) % rad;
        idx.push(k, k1, k + rad, k1, k1 + rad, k + rad);
      }
    }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function canvasTex(w, h, draw, { srgb = true, repeat = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

let glowT;
export function glow(color, size, opacity = 0.5) {
  glowT ??= canvasTex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.42)');
    r.addColorStop(0.6, 'rgba(255,255,255,.09)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.setScalar(size);
  return s;
}

/** Frees every geometry, texture and material below an object. Shared resources are tagged userData.keep. */
export function dispose(root) {
  root.traverse((o) => {
    if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) if (!m.userData.keep) {
      for (const k of ['map', 'emissiveMap', 'alphaMap']) if (m[k] && m[k] !== glowT && !m[k].userData.keep) m[k].dispose();
      m.dispose();
    }
    if (o.isInstancedMesh) o.dispose();
  });
  root.removeFromParent();
}
export const glowTexture = () => { if (!glowT) glow('#fff', 1); return glowT; };
export const wrap = (v, L) => ((v + L / 2) % L + L) % L - L / 2;
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (r0, r1, h, seg = 12) => new THREE.CylinderGeometry(r1, r0, h, seg);
export const FONT = '"PingFang HK","Noto Sans HK","Noto Sans TC","Microsoft JhengHei",sans-serif';
export const SERIF = '"Songti TC","Noto Serif HK","Noto Serif TC","PMingLiU",serif';
export const ID = new THREE.Matrix4();
