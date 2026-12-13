// 唐樓／商廈街景：沿住街一間一間起，遇到地標就留空位。
import { V, at, rng, uvQuad, LOOP, THREE } from './kit.js';
import { box, cyl, ball, tube } from './props.js';

/** o: { zf, dir(+1 faces +z), gaps:[[a,b]], shops, facades:{kind:rect}, plan:[kinds], tints, seed, depth, tiles:[min,max], signs, awn } */
export function row(st, o) {
  const R = rng(o.seed), W = 6.4, n = Math.round(LOOP / W), near = o.dir > 0; let shop = (R() * 20) | 0;
  const inGap = (s0) => { const s = ((s0 % LOOP) + LOOP) % LOOP; return (o.gaps || []).some(([a, b]) => s > a - W * 0.45 && s < b + W * 0.45); };
  for (let i = 0; i < n;) {
    const two = R() < 0.42 && i + 1 < n && !inGap((i + 1.5) * W), k = two ? 2 : 1, s = (i + k / 2) * W; if (inGap((i + 0.5) * W)) { i++; continue; }
    const w = W * k, kind = o.plan[(R() * o.plan.length) | 0], tall = kind === 'glass' || kind === 'ribs', nT = Math.round((tall ? 1 : 0) + o.tiles[0] + R() * (o.tiles[1] - o.tiles[0])), H = 4 + nT * 9, tint = tall ? '#ffffff' : o.tints[(R() * o.tints.length) | 0], f = st.frame(s, 0, o.zf, near ? 0 : Math.PI), d = o.depth || 12;
    f('matte', box(w - 0.04, H, d), new THREE.Color(tint).multiplyScalar(0.82), at(0, H / 2, -d / 2 - 0.03));
    for (let j = 0; j < k; j++) {
      const x = (j - (k - 1) / 2) * W; f('wall', uvQuad(W, 4, o.shops[shop++ % o.shops.length]), '#ffffff', at(x, 2, 0.02)); const r = o.facades[kind]; for (let t = 0; t < nT; t++) f('wall', uvQuad(W, 9, r, (t + j) % 2 > 0), tint, at(x, 8.5 + t * 9, 0));
    }
    f('matte', box(w, 0.22, 0.5), new THREE.Color(tint).multiplyScalar(0.92), at(0, 4.02, 0.22)); f('matte', box(w, 0.7, 0.16), new THREE.Color(tint).multiplyScalar(0.95), at(0, H + 0.3, -0.04));
    for (const e of [-1, 1]) if (inGap((e * (near ? 1 : -1) < 0 ? i - 0.5 : i + k + 0.5) * W)) for (let t = 0; t < nT; t++) f('wall', uvQuad(d, 9, o.facades[tall ? kind : 'grid'], e > 0), tint, at(e * (w / 2 + 0.01), 8.5 + t * 9, -d / 2 - 0.03, 0, e * Math.PI / 2)); // end walls beside an opening
    if (near) {
      if (!tall) for (let t = 0; t < Math.min(nT, 2); t++) for (let b = 0; b < 3; b++) { // balconies and air-conditioners with real depth
        const y = 4 + t * 9 + b * 3; if (R() < 0.5) { const bw = 2.2 + R() * 1.6, x = (R() - 0.5) * (w - bw - 0.5); f('matte', box(bw, 0.12, 0.9), '#e8e0cf', at(x, y + 0.2, 0.45)); for (let q = 0; q <= 8; q++) f('matte', box(0.03, 0.8, 0.03), '#6c7f78', at(x - bw / 2 + q * bw / 8, y + 0.62, 0.88)); f('matte', box(bw, 0.05, 0.05), '#6c7f78', at(x, y + 1.02, 0.88)); if (R() < 0.7) for (let q = 0; q < 4; q++) f('two', new THREE.PlaneGeometry(0.34, 0.5 + R() * 0.25), ['#d9534a', '#f5f1e6', '#5b93be', '#efc14d', '#7fae8a'][(R() * 5) | 0], at(x - bw / 2 + 0.35 + q * 0.5, y + 0.72, 0.95)); else f('matte', ball(0.24, 7, 5), '#5d9350', at(x + 0.5, y + 0.5, 0.6)); }
        else if (R() < 0.8) { const x = (R() - 0.5) * (w - 1.2); f('matte', box(0.8, 0.5, 0.5), '#dfe0da', at(x, y + 0.6, 0.25)); f('matte', cyl(0.17, 0.17, 0.02, 12), '#8f9694', at(x - 0.12, y + 0.6, 0.505, Math.PI / 2)); f('matte', box(0.86, 0.04, 0.6), '#7c8582', at(x, y + 0.33, 0.28)); }
      }
      for (let b = 1; b < (tall ? 2 : Math.min(nT, 3) * 3); b++) f('matte', box(w - 0.02, tall ? 0.3 : 0.14, tall ? 0.36 : 0.26), new THREE.Color(tint).multiplyScalar(b % 3 ? 0.95 : 1.04), at(0, 4 + b * 3 + (b % 3 ? 0 : 0.06), 0.1)); for (const e of [-1, 1]) f('matte', box(0.24, H - 4, 0.2), new THREE.Color(tint).multiplyScalar(0.9), at(e * (w / 2 - 0.13), 4 + (H - 4) / 2, 0.08)); f('matte', box(0.09, H - 3, 0.09), '#8a8f88', at(w / 2 - 0.42, 3 + (H - 3) / 2, 0.16));   // string courses, corner piers, a drainpipe
      if (o.awn && R() < 0.62) { const c = o.awn[(R() * o.awn.length) | 0], aw = w * 0.92, m = 12; for (let q = 0; q < m; q++) { const x = -aw / 2 + (q + 0.5) * aw / m; f('two', new THREE.PlaneGeometry(aw / m, 1.5), q % 2 ? '#f6f0e0' : c, at(x, 3.25, 0.66, -1.1)); f('two', new THREE.PlaneGeometry(aw / m, 0.22), q % 2 ? '#f6f0e0' : c, at(x, 2.8, 1.33)); } }
      if (o.goods && R() < 0.7) o.goods(f, R, w);
      if (o.signs && R() < 0.9) o.signs(f, R, w, H, s);
    } else if (o.signs && R() < 0.7) o.signs(f, R, w, H, s);
    if (R() < 0.6) { f('matte', cyl(0.9, 0.9, 1.3, 12), '#c9cec9', at(-w * 0.2, H + 1.3, -d * 0.4)); for (const x of [-0.5, 0.5]) f('matte', box(0.1, 1, 0.1), '#8d9794', at(-w * 0.2 + x, H + 0.4, -d * 0.4)); }
    i += k;
  }
}
/** A projecting sign box with printed or neon faces. */
export function bladeSign(f, mat, rect, w, h, x, y, out, { thick = 0.18, frame = '#39413f', side = 1 } = {}) {
  f('matte', box(thick, h + 0.12, w + 0.12), frame, at(x, y, out)); for (const s of [1, -1]) f(mat, uvQuad(w, h, rect), '#ffffff', at(x + s * (thick / 2 + 0.012), y, out, 0, s * Math.PI / 2)); for (const q of [0.4, -0.4]) f('matte', box(0.05, 0.05, Math.max(0.1, out - w / 2)), '#4b5553', at(x, y + q * h, (out - w / 2) / 2)); void side;
}
export { V, tube };
