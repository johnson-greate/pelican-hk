// 中西區：晴朗朝早，電車路。石板街、半山扶手電梯、國金式高樓、中環摩天輪。
import { ID, Street, Atlas, Ground, baseMats, uvQuad, shopPainter, facadePainter, text, THREE, V, at, rng, lerp, SERIF_ } from './deps.js';
import { row, bladeSign } from './row.js';
import * as P from './props.js';
const { box, cyl, ball, tube, rod, taperTube, surface } = P;

const SHOPS = [
  { name: '塘記冰室', sub: '奶茶', kind: 'cafe', sign: '#1f6b4f', ink: '#f9eccb', wall: '#d9d2bf', goods: ['#3f8a6c', '#b3382e'] }, { name: '鵝仔海味', kind: 'bins', sign: '#b3261f', ink: '#ffe08a', wall: '#c9bda0', goods: ['#c98f4a', '#e0c083', '#8a5a34', '#d8a860'], serif: 1 },
  { name: '順風茶莊', sub: '茗茶', kind: 'shelf', sign: '#5a3520', ink: '#f2d790', wall: '#b9a27a', goods: ['#b3382e', '#d9a23c', '#3f6b4f', '#7a4a2b'], serif: 1 }, { name: '大嘴餅店', sub: '蛋撻', kind: 'window', sign: '#e8a92c', ink: '#5a2a12', wall: '#efe3c4', goods: ['#e8b55a', '#d98f3c', '#f3d58c', '#b8692c'] },
  { name: '白羽洋服', sub: 'TAILOR', kind: 'hang', sign: '#23364a', ink: '#efe6cf', wall: '#cfc9ba', goods: ['#2c3e52', '#6b7c86', '#8a6a4a', '#c9c2ae'] }, { name: '浪花花店', kind: 'window', sign: '#f3efe2', ink: '#b04a6a', wall: '#dfe4d6', goods: ['#e2708a', '#f5c34d', '#f6f1ea', '#8b6fc0', '#e8843c'] },
  { name: '石板印章', sub: '刻字', kind: 'shelf', sign: '#8a1f1c', ink: '#fbeed2', wall: '#cbbd9f', goods: ['#d9c9a0', '#b9825a', '#eee3c8', '#7f9a86'], serif: 1 }, { name: '海鷗影樓', sub: 'PHOTO', kind: 'window', sign: '#2f6f9a', ink: '#ffffff', wall: '#d5dcde', goods: ['#33383b', '#c9cdd0', '#b98a5a'] },
  { name: '老友單車', sub: '修理', kind: 'hang', sign: '#d8572a', ink: '#fff4dc', wall: '#d2cbb9', goods: ['#c9252b', '#2f9a6b', '#86bde2', '#33383b'] }, { name: '翼記文具', kind: 'shelf', sign: '#f0c53a', ink: '#23364a', wall: '#e2dcc8', goods: ['#c8463c', '#3f7fb0', '#f3c94c', '#5fa06c', '#f3eee0'] },
];
const SIGNS = [['塘記', '冰室'], ['鵝仔', '海味'], ['順風茶莊'], ['大嘴餅店'], ['白羽', '洋服'], ['印章', '刻字'], ['海鷗影樓'], ['老友單車'], ['跌打', '良翼'], ['翼記']];

export function buildCentral() {
  const A = new Atlas(2048), shops = SHOPS.map((d, i) => A.add(504, 316, shopPainter(d, i + 3))), facades = { tong: A.add(504, 560, facadePainter('tong', 5)), grid: A.add(504, 560, facadePainter('grid', 8)), glass: A.add(504, 560, facadePainter('glass', 2)), ribs: A.add(504, 560, facadePainter('ribs', 4)) };
  const B = new Atlas(1024, false, 2048), C = ['#1f6b4f', '#b3261f', '#f0c53a', '#23364a', '#f3efe2', '#d8572a'], K = ['#f9eccb', '#ffe08a', '#23364a', '#f3efe2', '#b3261f', '#fff4dc'];
  const blades = SIGNS.map((w, i) => B.add(120, 330, (g, W, H) => { g.fillStyle = C[i % 6]; g.fillRect(0, 0, W, H); g.strokeStyle = K[i % 6]; g.lineWidth = 5; g.strokeRect(8, 8, W - 16, H - 16); const t = w.join(''); text(g, t, W / 2, H / 2 - (t.length - 1) * 36, 68, K[i % 6], { vertical: true, gap: 1.06, font: i % 2 ? SERIF_ : undefined, weight: i % 2 ? 900 : 600 }); }));
  const plate = (zh, en) => B.add(400, 118, (g, w, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b1b1b'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); text(g, en, w / 2, 34, 30, '#1b1b1b', { weight: 600 }); text(g, [...zh].join(' '), w / 2, 78, 46, '#1b1b1b', { weight: 600 }); });
  const plates = [plate('砵典乍街', 'POTTINGER STREET'), plate('電車大道', 'TRAMWAY AVENUE'), plate('半山扶梯', 'ESCALATOR LINK'), plate('海濱長廊', 'HARBOURFRONT')], road = B.add(220, 300, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, '慢', w / 2, 90, 140, '#f3efe2'); text(g, 'SLOW', w / 2, 230, 74, '#f3efe2'); });
  const stop = B.add(130, 220, (g, w, h) => { g.fillStyle = '#1f6b4f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf3df'; g.fillRect(8, 60, w - 16, h - 70); text(g, '電車站', w / 2, 32, 34, '#fbf3df'); g.fillStyle = '#1f6b4f'; g.fillRect(38, 84, 54, 70); g.fillStyle = '#fbf3df'; g.fillRect(45, 92, 40, 20); g.fillRect(45, 118, 40, 20); text(g, 'TRAM', w / 2, 184, 28, '#1f6b4f'); });
  const mats = baseMats({ wall: new THREE.MeshStandardMaterial({ map: A.map, vertexColors: true, roughness: 0.66, envMapIntensity: 0.8 }), sign: new THREE.MeshStandardMaterial({ map: B.map, vertexColors: true, roughness: 0.6, alphaTest: 0.4, side: THREE.DoubleSide }) });
  const st = new Street(mats), zf = -11.2;
  const goods = (f, R, w) => { const n = 3 + (R() * 3) | 0; for (let i = 0; i < n; i++) { const x = -w * 0.42 + i * 0.75; f('matte', box(0.62, 0.42, 0.55), ['#a87c4a', '#c79a5f', '#6f8fa6'][(R() * 3) | 0], at(x, 0.22, 0.75)); for (let q = 0; q < 5; q++) f('matte', ball(0.1, 6, 5), ['#e07b2e', '#d8b23c', '#6da04e', '#b3382e', '#e9d9a8'][(i + (q > 3)) % 5], at(x - 0.2 + (q % 3) * 0.2, 0.46 + (q > 2 ? 0.08 : 0), 0.66 + (q > 2 ? 0.14 : 0.02))); } };
  const signs = (f, R, w, H) => { const r = blades[(R() * blades.length) | 0], h = 2.6 + R() * 0.9; bladeSign(f, 'sign', r, h * 0.36, h, (R() - 0.5) * (w - 1.2), 5 + h / 2 + R() * 1.4, 1.15); if (H > 13 && R() < 0.4) bladeSign(f, 'sign', blades[(R() * blades.length) | 0], 1.5, 4.1, (R() - 0.5) * (w - 1.2), 12, 1.2); };
  const tints = ['#f2ddc2', '#f1c9b6', '#cfe0cf', '#f4e6b8', '#d5e2ea', '#efe9dc', '#e6c7a8', '#d9e6d2'];
  row(st, { zf, dir: 1, gaps: [[55.5, 70], [165, 180], [282, 322], [388, 438]], shops, facades, plan: ['tong', 'tong', 'grid', 'tong', 'ribs', 'glass'], tints, seed: 41, tiles: [1, 3], goods, signs, awn: ['#2f7a5c', '#c8463c', '#3f7fb0', '#d9a23c'] });
  row(st, { zf: 10.2, dir: -1, gaps: [[164, 180]], shops, facades, plan: ['glass', 'ribs', 'tong', 'grid', 'glass'], tints, seed: 97, tiles: [2, 4], signs });

  /* street furniture */
  const R = rng(6), gap = (s) => [[56, 69], [166, 179], [284, 320], [390, 436]].some(([a, b]) => s > a && s < b);
  for (let s = 8; s < 480; s += 16) { P.lampPost(st.frame(s, 0, -8.5, 0), { h: 6.4, color: '#7d8986' }); if (!gap(s + 8)) P.railing(st.frame(s + 8, 0, -8.35), 11, { color: '#c6cecb' }); P.lampPost(st.frame(s + 6, 0, 7.4, Math.PI), { h: 6.4, color: '#7d8986' }); }
  for (let i = 0; i < 40; i++) { const s = i * 12 + 3 + R() * 5, k = R(); if (gap(s)) continue; const f = st.frame(s, 0, -9.0 - R() * 0.4, 0); if (k < 0.24) P.bin(f); else if (k < 0.38) P.postbox(f); else if (k < 0.52) P.hydrant(f); else if (k < 0.66) P.bench(st.frame(s, 0, -9.3, Math.PI)); else P.tree(st.frame(s, 0, -9.3), i, { h: 3.8, r: 1.15 }); }
  for (let i = 0; i < 54; i++) { const s = i * 8.9 + R() * 5, z = -9.2 - R() * 1.5; P.folk(st.frame(s, 0, z, R() * 6.28), P.FOLK[(R() * 6) | 0]); if (i % 2) P.folk(st.frame(s + 4, 0, 8 + R() * 1.2, R() * 6.28), P.FOLK[(R() * 6) | 0]); }
  P.nameplate(st.frame(53.5, 0, -8.9), plates[0]); P.nameplate(st.frame(120, 0, -8.9), plates[1]); P.nameplate(st.frame(162.5, 0, -8.9), plates[2]); P.nameplate(st.frame(385, 0, -8.9), plates[3]);
  for (const s of [24, 144, 264, 360]) st.frame(s, 0.012, -0.0)('sign', uvQuad(1.5, 3.0, road).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), '#ffffff');
  for (const s of [104, 240, 350]) { // tram shelter on the kerb
    const f = st.frame(s, 0, -8.75); f('matte', box(5, 0.12, 1.5), '#1f6b4f', at(0, 2.7, -0.1)); f('matte', box(5.1, 0.1, 1.6), '#fbf3df', at(0, 2.8, -0.1)); for (const x of [-2.2, 0, 2.2]) f('matte', cyl(0.05, 0.05, 2.7, 8), '#1f6b4f', at(x, 1.35, -0.6)); f('sign', uvQuad(0.7, 1.2, stop), '#fff', at(2.75, 2.2, 0.3)); f('matte', cyl(0.035, 0.035, 2.8, 8), '#1f6b4f', at(2.75, 1.4, 0.27)); for (const x of [-1.4, -0.4, 0.8]) P.folk(f, P.FOLK[(R() * 6) | 0], at(x, 0, -0.2, 0, -1.2)); }

  slabStreet(st, shops, facades, blades); escalator(st, facades); tower(st, facades, plates); const wheel = bigWheel(st);
  { // mid-distance city and the Peak behind it
    const R2 = rng(19); for (let i = 0; i < 46; i++) { const s = i * 10.4 + R2() * 4, k = ['glass', 'ribs', 'grid', 'tong'][(R2() * 4) | 0], n = 3 + (R2() * 4) | 0, z = -44 - R2() * 26, w = 8 + R2() * 4; if ((s > 268 && s < 334) || (s > 372 && s < 452)) continue; const f = st.frame(s, 0, z), c = '#e8eef0'; f('matte', box(w, n * 9 + 4, w), '#b9c4c6', at(0, n * 4.5 + 2, -w / 2 - 0.05)); for (let t = 0; t < n; t++) f('wall', uvQuad(w, 9, facades[k]), c, at(0, 8.5 + t * 9, 0)); } }
  const back = new THREE.Group(); ridge(back, { z: -190, h: [38, 78], c: '#7396a0', seed: 3 }); ridge(back, { z: -150, h: [16, 36], c: '#57806a', seed: 9 }); st.root.add(back);
  st.finish();
  /* riders on the escalator glide uphill */
  const night = false, L = (o) => P.tram(o, night), G = { body: '#1f6b4f', top: '#1a5a43', frame: '#f1e7cd', trim: '#f1e7cd', ink2: '#f1e7cd' };
  const traffic = new P.Traffic(st.root, [
    { z: -3.6, v: 7.2, gap: 58, cars: [L({ ...G, ad: '#f3ead0', ink: '#b3261f', text: '塘記冰室・凍檸茶', no: '88' }), P.taxi(night), L({ ...G, body: '#b3382e', top: '#8f2a22', ad: '#f5d98a', ink: '#5a2a12', text: '大嘴餅店 新鮮出爐', no: '12' }), P.minibus('#1f7a4f', '中環 ▸ 半山', night)] },
    { z: -6.2, v: 9.6, gap: 64, cars: [P.taxi(night), L({ ...G, body: '#2f6f9a', top: '#235777', ad: '#eef4f4', ink: '#23364a', text: '海鷗影樓・影靚啲', no: '36' }), P.taxi(night), P.bus({ body: '#f0e6cc', sweep: '#c8352c', text: '塘鵝巴士 環遊香港', ink: '#8a1f1c' }, night)] },
  ]);
  const ground = new Ground({ zMin: -60, zMax: 26, paint: /* glsl */`
    float z = g.y, n1 = gn(g*38.), n2 = gn(g*vec2(.35,1.1)), road = smoothstep(-8.02,-7.98,z)*(1.-smoothstep(2.28,2.32,z));
    vec3 asp = mix(vec3(.17,.178,.185), vec3(.215,.22,.22), n2) * (.86+.24*n1*far);
    float tr = min(abs(z+3.6), abs(z+6.2)), bed = 1.-smoothstep(.98,1.,tr);
    vec3 conc = vec3(.36,.35,.325)*(.88+.16*n1*far+.14*gn(g*vec2(1.1,3.))); conc *= 1.-.3*ln(rep(g.x,2.4),.014)*far; asp = mix(asp, conc, bed*.9);
    float d = abs(tr-.5335); asp = mix(asp, vec3(.12), ln(d,.085)); asp = mix(asp, vec3(.72,.75,.76), ln(d,.036)); asp = mix(asp, vec3(.1), ln(d-.02,.009)*far);
    float lane = 1.-smoothstep(1.28,1.31,abs(z)); asp = mix(asp, vec3(.13,.27,.23)*(.86+.22*n1*far+.12*n2), lane*.82);                       // painted cycle lane
    float mark = ln(abs(z)-1.3,.045)*step(.32,fract(g.x/2.4)); float cx = rep(g.x,24.); mark = max(mark, ln(cx+abs(z)*1.15,.085)*step(abs(z),.52)*step(.05,abs(z))); mark *= .84+.16*n1;
    asp = mix(asp, vec3(.83,.83,.79), mark*.86); float yl = max(ln(z-2.06,.045), ln(z-1.88,.045)); yl = max(yl, max(ln(z+7.76,.045), ln(z+7.58,.045))); asp = mix(asp, vec3(.86,.63,.12), yl*.9);
    vec2 ts = vec2(.8,.4); vec2 tc = vec2(floor(g.x/ts.x+.5*mod(floor(z/ts.y),2.)), floor(z/ts.y)); float jt = max(ln(rep(g.x+.5*ts.x*mod(floor(z/ts.y),2.)+.5*ts.x,ts.x),.012), ln(rep(z+.5*ts.y,ts.y),.012));
    vec3 pav = mix(vec3(.46,.42,.38), vec3(.56,.50,.45), gh(tc)*far); pav = mix(pav, vec3(.52,.36,.30), step(.82,gh(tc+7.))*far*.5); pav *= 1.-.28*jt*far; pav *= .92+.12*n1*far;
    float tact = smoothstep(.02,.0,abs(abs(z+8.95)-.0)-.2); pav = mix(pav, vec3(.78,.62,.2)*(.85+.3*ln(rep(g.x,.1),.02)*far), tact*.9);
    float kerb = max(ln(z+8.1,.1), ln(z-2.42,.1)); pav = mix(pav, vec3(.62,.61,.57), kerb); col = mix(pav, asp, road);` });
  return { id: 'central', root: st.root, street: st, ground, traffic, wheel, mirror: null, hide: [],
    look: { sky: { c: ['#e4ece6', '#b9dbe6', '#79b6dc', '#3d82c0'], sunC: '#ffe2ae', cloud: ['#ffffff', '#d6e4ea', 0.85] }, sun: V(0.42, 0.66, 0.6), sunC: '#fff0d2', sunI: 3.1, hemi: ['#cfe6f2', '#b8a88c', 0.95], fog: ['#c3dae3', 0.0036], env: 0.75, bounce: '#8d8674', exposure: 1.0 },
    cam: { y: 1.0 },
    update(dt, t, dist, speed, riderZ) { st.update(dist); back.position.x = -(dist * 0.35 % 480); traffic.update(dt, speed, this.hush); ground.update(t, dist, riderZ); wheel.update(t); } };
}

/** A chain of hills that tiles every 480 m. */
export function ridge(group, { z, h: [a, b], c, seed, d = 60, snow }) {
  const R = rng(seed), ph = Array.from({ length: 5 }, () => R() * 6.28), am = [0.42, 0.3, 0.16, 0.08, 0.04], fr = [1, 2, 4, 7, 13], H = (u) => { let s = 0; for (let i = 0; i < 5; i++) s += am[i] * Math.sin(u * 6.28318 * fr[i] + ph[i]); return lerp(a, b, 0.5 + s * 0.75); };
  const C = new THREE.Color(c), g = surface((u, v, p) => { const k = Math.sin(v * Math.PI * 0.5); p.set((u - 0.5) * 480, H(u) * k * (0.94 + 0.06 * Math.sin(u * 190 + v * 9)), (0.5 - v) * d); }, 96, 8, { color: (u, v, k) => k.copy(C).multiplyScalar(0.82 + 0.26 * v + 0.07 * Math.sin(u * 151) * Math.sin(v * 13 + u * 60)) });
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0.5 }); for (const k of [-1, 0, 1, 2]) { const o = new THREE.Mesh(g, m); o.position.set(k * 480, 0, z); group.add(o); } void snow; return H;
}

/* ---------- 石板街 ---------- */
function slabStreet(st, shops, facades, blades) {
  const s0 = 62.8, z0 = -10.6, W = 8.2, f = st.frame(s0, 0, z0), R = rng(62), N = 44, run = 0.62, rise = 0.185;
  for (let i = 0; i < N; i++) for (let j = 0; j < 7; j++) { // uneven granite setts: alternate slabs sit proud so feet grip and rain runs off
    const w = W / 7, up = (i + j) % 2 ? 0.035 : 0; f('matte', box(w - 0.035, 0.5 + up, run + 0.12), new THREE.Color(['#a9a497', '#bdb6a6', '#989386', '#c9c1af'][(R() * 4) | 0]).multiplyScalar(0.95 + R() * 0.1), at(-W / 2 + (j + 0.5) * w, i * rise - 0.25 + up / 2 + rise, -i * run - run / 2)); }
  for (const x of [0]) { for (let i = 0; i < 9; i++) f('metal', cyl(0.03, 0.03, 0.95, 8), '#c3cac8', at(x, i * rise * 5 + 0.65, -i * run * 5 - 0.5)); const a = V(x, 1.12, -0.5), b = V(x, 8 * rise * 5 + 1.12, -8 * run * 5 - 0.5); f('metal', rod(a, b, 0.032, 0.032, 8), '#c3cac8'); }
  const toys = ['#d8463c', '#f0c53a', '#3f7fb0', '#e2708a', '#6aa05a', '#f6f1e2', '#8b6fc0'];
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { // green iron hawker booths on little landings
    const k = i * 7 + 2 + (sd > 0 ? 2 : 0), y = k * rise + rise, z = -k * run - 1.1, x = sd * (W / 2 - 0.95), P0 = (m, g, c, q) => f(m, g, c, at(x, y, z).multiply(q || ID)); P0('matte', box(1.5, 1.4, 1.9), '#8f8a7c', at(0, -0.62, 0)); P0('matte', box(1.55, 0.9, 1.75), '#23694c', at(0, 0.5, 0)); P0('matte', box(0.08, 2.3, 1.75), '#2c7a59', at(sd * 0.74, 1.15, 0)); P0('matte', box(1.5, 2.2, 0.07), '#2c7a59', at(0, 1.15, -0.85)); P0('matte', box(2.0, 0.08, 2.1), '#2f8562', at(-sd * 0.2, 2.34, 0, 0, 0, sd * 0.1));
    for (let q = 0; q < 14; q++) { const c = toys[(R() * 7) | 0], yy = q < 8 ? 1.0 : 1.5 + R() * 0.5, xx = q < 8 ? -0.55 + R() * 1.1 : sd * 0.6 - sd * R() * 0.6, zz = q < 8 ? -0.6 + (q % 4) * 0.4 : -0.74; P0('matte', R() < 0.5 ? ball(0.1 + R() * 0.07, 8, 6) : box(0.2, 0.2 + R() * 0.2, 0.16), c, at(xx, yy + 0.08, zz)); }
    for (let q = 0; q < 4; q++) P0('two', new THREE.PlaneGeometry(0.34, 0.5), toys[(q + i) % 7], at(-sd * 0.95, 1.95, -0.7 + q * 0.45, 0, Math.PI / 2)); if (i % 2 === 0) P.folk(f, P.FOLK[(i + (sd > 0 ? 2 : 0)) % 6], at(x - sd * 1.5, y + 0.04, z + 0.2, 0, sd > 0 ? 0 : Math.PI)); }
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const z = -2 - i * 10, y = -z / run * rise, x = sd * (W / 2 + 0.05), c = ['#f1c9b6', '#f4e6b8', '#cfe0cf', '#d5e2ea', '#efe9dc', '#f2ddc2'][(i * 2 + (sd > 0 ? 1 : 0))]; f('matte', box(2.4, 20, 10), new THREE.Color(c).multiplyScalar(0.95), at(x + sd * 1.2, y + 8, z - 4.4)); f('wall', uvQuad(10, 4, shops[(i * 3 + (sd > 0 ? 5 : 0)) % shops.length]), '#fff', at(x - sd * 0.02, y + 2, z - 4.4, 0, -sd * Math.PI / 2)); for (let t = 0; t < 2; t++) f('wall', uvQuad(10, 9, facades.tong), c, at(x - sd * 0.02, y + 8.5 + t * 9, z - 4.4, 0, -sd * Math.PI / 2));
    const r = blades[(i * 2 + (sd > 0 ? 3 : 0)) % blades.length]; f('matte', box(1.0, 2.5, 0.16), '#39413f', at(x - sd * 0.8, y + 5.6, z - 1)); f('sign', uvQuad(0.9, 2.4, r), '#fff', at(x - sd * 0.8, y + 5.6, z - 0.9)); }
  for (const [sd, c, a, b] of [[-1, '#cfe0cf', 2, 1], [1, '#f1c9b6', 7, 4]]) { const w = 6.9, x = sd * (W / 2 + 0.1 + w / 2), z = -0.6; f('matte', box(w, 21.6, 3), new THREE.Color(c).multiplyScalar(0.85), at(x, 10.8, z - 1.54)); f('wall', uvQuad(w, 4, shops[a]), '#fff', at(x, 2, z + 0.02)); for (let t = 0; t < 2; t++) f('wall', uvQuad(w, 9, facades.tong, t > 0), c, at(x, 8.5 + t * 9, z)); f('matte', box(w, 0.22, 0.6), '#efe6d4', at(x, 4.02, z + 0.25)); for (let k = 0; k < 3; k++) { const y = 7 + k * 3; f('matte', box(2.6, 0.12, 0.9), '#e8e0cf', at(x + sd * 0.9, y + 0.2, z + 0.45)); for (let q = 0; q <= 8; q++) f('matte', box(0.03, 0.8, 0.03), '#6c7f78', at(x + sd * 0.9 - 1.3 + q * 0.325, y + 0.62, z + 0.88)); f('matte', box(2.6, 0.05, 0.05), '#6c7f78', at(x + sd * 0.9, y + 1.02, z + 0.88)); } bladeSign((m, g, k, q) => f(m, g, k, at(x, 0, z).multiply(q || ID)), 'sign', blades[b], 1.1, 3.0, -sd * 2.9, 6.6, 1.1); }
  f('matte', box(24, 30, 4), '#e6d3b4', at(0, 14, -32)); for (const x of [-4, 4]) for (let t = 0; t < 2; t++) f('wall', uvQuad(8, 9, facades.tong), '#f4dfc0', at(x, 12.5 + t * 9, -29.95));
  for (let i = 0; i < 5; i++) { const z = -3 - i * 5, y = -z / run * rise + 6.4; f('matte', tube([V(-W / 2, y, z), V(0, y - 0.5, z), V(W / 2, y, z)], 0.018, 12, 5), '#4a4a44'); for (let q = 0; q < 11; q++) { const u = (q + 0.5) / 11, x = -W / 2 + u * W; f('two', new THREE.ConeGeometry(0.17, 0.36, 3), toys[q % 7], at(x, y - 2 * u * (1 - u) - 0.2, z, Math.PI)); } }
}

/* ---------- 半山扶手電梯 ---------- */
function escalator(st, facades) {
  const f = st.frame(172.8, 0, -11), G = '#e9ece6', S = '#7f8d8c';
  const gallery = (a, b, w) => { // covered walkway between two points: floor, glass sides, barrel roof
    const d = b.clone().sub(a), len = Math.hypot(d.x, d.z), yaw = Math.atan2(d.x, d.z), pitch = -Math.atan2(d.y, len), L = d.length(), m = at(0, 0, 0).compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ')), V(1, 1, 1)), p = (mat, g, c, q) => f(mat, g, c, m.clone().multiply(q || ID));
    p('matte', box(w, 0.36, L), G, at(0, -0.18, 0)); for (const s of [-1, 1]) { p('matte', box(0.1, 0.5, L), '#c8352c', at(s * w / 2, 0.18, 0)); p('gloss', box(0.04, 0.6, L), '#a9c9cc', at(s * w / 2, 0.74, 0)); p('matte', box(0.08, 0.07, L), S, at(s * w / 2, 1.1, 0)); }
    const n = Math.round(L / 2.2); for (let i = 0; i <= n; i++) { const z = -L / 2 + i * L / n; for (const s of [-1, 1]) p('matte', box(0.1, 2.5, 0.1), G, at(s * w / 2, 1.2, z)); p('matte', tube([V(-w / 2, 2.4, z), V(-w * 0.32, 2.95, z), V(0, 3.15, z), V(w * 0.32, 2.95, z), V(w / 2, 2.4, z)], 0.05, 14, 6), G); }
    p('gloss2', surface((u, v, q) => { const a2 = v * Math.PI; q.set(-Math.cos(a2) * (w / 2 + 0.2), 2.4 + Math.sin(a2) * 0.8, (u - 0.5) * L); }, 1, 14), '#bfe0dc'); return p; };
  st.mats.gloss2 ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.62, side: THREE.DoubleSide });
  // Two flights zigzag up a terraced hillside, seen side-on from the street, each with birds riding up.
  const ride = (a, b, w) => { const p = gallery(a, b, w), L = a.distanceTo(b); for (let i = 0; i < L / 0.42; i++) p('matte', box(1.15, 0.12, 0.22), i % 2 ? '#4a5354' : '#7b8586', at(0.35, 0.06, -L / 2 + i * 0.42)); for (const x of [-0.3, 1.0]) { p('matte', box(0.12, 0.8, L), '#b9c1c0', at(x, 0.4, 0)); p('matte', box(0.15, 0.07, L), '#1d2022', at(x, 0.84, 0)); } for (let i = 0; i < L / 1.9; i++) P.folk(p, P.FOLK[(i * 5 + 1) % 6], at(i % 2 ? 0.35 : -0.8, 0.12, -L / 2 + 1.1 + i * 1.9, 0, -Math.PI / 2)); };
  const T1 = 5.6, T2 = 12.4, post = (x, y, z, y0 = 0) => f('matte', cyl(0.24, 0.2, y - y0, 14), '#d9dcd5', at(x, (y + y0) / 2, z)); ride(V(-9.8, 0.5, -2.6), V(6.2, T1 + 0.5, -2.6), 2.6); gallery(V(6.2, T1 + 0.5, -2.6), V(9.6, T1 + 0.5, -2.6), 2.6); gallery(V(8.4, T1 + 0.5, -3.6), V(8.4, T1 + 0.5, -8.6), 2.4); ride(V(8.0, T1 + 0.5, -9.6), V(-7.6, T2 + 0.4, -9.6), 2.6); gallery(V(-7.6, T2 + 0.4, -9.6), V(-11, T2 + 0.4, -9.6), 2.6);
  for (const [x, y] of [[-5, 2.2], [0.4, 4.1], [5.6, 5.9], [9, 5.9]]) post(x, y, -2.6); for (const [x, y] of [[4, 7.8], [-1.4, 10], [-6.6, 12.2]]) post(x, y, -9.6, T1);
  // Stone retaining walls with a banyan gripping the masonry, plus the old steps alongside.
  const wall = (y0, y1, z, c) => { f('matte', box(25.4, y1 - y0, 1.2), '#7f7a6e', at(0, (y0 + y1) / 2, z - 0.6)); const R = rng(y1 * 9 | 0); for (let r = 0; r < (y1 - y0) / 0.62; r++) for (let k = 0; k < 19; k++) f('matte', box(1.28, 0.56, 0.12), new THREE.Color(c[(R() * c.length) | 0]).multiplyScalar(0.92 + R() * 0.14), at(-12.2 + k * 1.34 + (r % 2) * 0.6, y0 + 0.32 + r * 0.62, z + 0.04 + R() * 0.05)); }, ST = ['#a59f90', '#b5af9f', '#98927f', '#bfb8a6']; wall(0, T1, -5.2, ST); wall(T1, T2, -13.4, ST); f('matte', box(25.4, 0.3, 8.4), '#b9b3a4', at(0, T1 - 0.15, -9.4)); f('matte', box(25.4, 0.3, 10), '#b9b3a4', at(0, T2 - 0.15, -18.6));
  for (const [y, z] of [[T1, -5.4], [T2, -13.6]]) P.railing((m, g, c, q) => f(m, g, c, at(0, y, z).multiply(q || ID)), 25, { color: '#5f8473' });
  for (const [x, y, z, r, i] of [[-8.6, T1, -6.2, 2.6, 4], [1.6, T2, -14.6, 3.0, 9]]) { P.tree((m, g, c, q) => f(m, g, c, at(x, y, z).multiply(q || ID)), i + 60, { h: 5.4, r, grate: false, leaf: ['#4b8443', '#5f9a4f', '#3f7439'] }); for (let k = 0; k < 9; k++) { const dx = (k - 4) * 0.34, l = 2.2 + (k * 7 % 5) * 0.5; f('matte', tube([V(x + dx * 0.3, y + 0.3, z + 0.5), V(x + dx * 0.8, y - 0.1, z + 1.05), V(x + dx * 1.3 + 0.1 * Math.sin(k * 3), y - l * 0.6, z + 1.02), V(x + dx * 1.7, y - l, z + 1.0)], 0.055, 14, 5), '#8a735a'); } }
  for (let i = 0; i < 18; i++) f('matte', box(2.4, 0.34, 0.5), i % 2 ? '#c2bcac' : '#b2ac9c', at(11.2, 0.14 + i * 0.31, -0.6 - i * 0.28)); for (let i = 0; i < 7; i++) P.bush((m, g, c, q) => f(m, g, c, at(-10 + i * 2.6, 0, -4.5).multiply(q || ID)), i, 2);
  const TI = ['#f4e6b8', '#f1c9b6', '#d5e2ea', '#cfe0cf', '#efe9dc']; for (let i = 0; i < 4; i++) { const x = -9.6 + i * 6.4, h = 27 - (i % 2) * 9; f('matte', box(6.3, h, 6), new THREE.Color(TI[i]).multiplyScalar(0.88), at(x, T2 + h / 2, -22.04)); for (let t = 0; t < h / 9; t++) f('wall', uvQuad(6.3, 9, facades[i % 2 ? 'grid' : 'tong'], i > 1), TI[i], at(x, T2 + 4.5 + t * 9, -19)); }
  for (const sd of [-1, 1]) for (let t = 0; t < 3; t++) f('wall', uvQuad(11.6, 9, facades.tong, sd > 0), sd > 0 ? TI[1] : TI[2], at(sd * 12.74, 4.5 + t * 9, -5.9, 0, -sd * Math.PI / 2)); for (const [x, i] of [[-11.4, 3]]) P.tree(st.frame(172.8 + x, 0, -9.7), i, { h: 4.2, r: 1.15 }); for (let i = 0; i < 6; i++) P.folk(st.frame(163 + i * 3.7, 0, -10.2 - (i % 2) * 0.7, i * 1.9), P.FOLK[(i * 5 + 3) % 6]);
}
/* ---------- 國金式高樓 ---------- */
function tower(st, facades) {
  const f = st.frame(302, 0, -112, 0, 0.94), c = '#f4fafa', tier = (w, y0, y1) => { const h = y1 - y0, n = Math.max(1, Math.round(h / 9)); f('matte', box(w - 0.1, h, w - 0.1), '#9fb9bf', at(0, y0 + h / 2, 0)); for (let q = 0; q < 4; q++) for (let t = 0; t < n; t++) for (const k of [-0.5, 0.5]) f('wall', uvQuad(w / 2, h / n, facades.glass), c, at(0, 0, 0, 0, q * Math.PI / 2).multiply(at(k * w / 2, y0 + (t + 0.5) * h / n, w / 2 + 0.01))); for (let q = 0; q < 4; q++) for (const x of [-w / 2, -w / 4, 0, w / 4, w / 2]) f('matte', box(0.22, h, 0.22), '#e8f0ee', at(0, 0, 0, 0, q * Math.PI / 2).multiply(at(x, y0 + h / 2, w / 2 + 0.06))); };
  tier(13.5, 0, 18); tier(12.4, 18, 33); tier(11.2, 33, 43); tier(9.8, 43, 49); // tapering shaft with set-backs
  for (let q = 0; q < 4; q++) for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * 9.4, h = 5.4 - Math.abs(i - 3) * 0.75; f('matte', taperTube([V(x, 48.4, 5.0), V(x * 0.98, 50.5, 5.15), V(x * 0.86, 48.8 + h, 4.1)], (t) => lerp(0.34, 0.12, t), 10, 6), '#f3f8f6', at(0, 0, 0, 0, q * Math.PI / 2)); } // the crown of claws
  f('matte', box(7.4, 3, 7.4), '#c3d6d8', at(0, 50, 0));
  const g = st.frame(283, 0, -92), w = 10; for (let t = 0; t < 3; t++) for (let q = 0; q < 4; q++) g('wall', uvQuad(w, 9, facades.glass), '#eef6f4', at(0, 4.5 + t * 9, 0, 0, q * Math.PI / 2).multiply(at(0, 0, w / 2))); g('matte', box(w - 0.1, 28.5, w - 0.1), '#9fb9bf', at(0, 14.2, 0));
  // Podium and plaza.
  const p = st.frame(302, 0, -40); p('matte', box(38, 5.5, 14), '#dfe5e1', at(0, 2.75, -6)); for (let i = 0; i < 12; i++) { p('gloss', box(2.5, 3.8, 0.1), '#7fa3ad', at(-16.5 + i * 3, 2.3, 1.06)); } p('matte', box(39, 0.5, 15), '#f3f5f0', at(0, 5.6, -6)); for (let i = 0; i < 9; i++) P.bush(p, i, 3, ['#5d9350', '#79ab58']), void 0; for (let i = 0; i < 8; i++) P.tree(st.frame(284.5 + i * 5, 0, i % 2 ? -22 : -30), i + 50, { h: 4.6, r: 1.6 }); for (let i = 0; i < 5; i++) P.palm(st.frame(286 + i * 8, 0, -14), i, 5.2); for (let i = 0; i < 4; i++) P.bench(st.frame(288 + i * 9, 0, -12.6, Math.PI)); for (let i = 0; i < 9; i++) P.folk(st.frame(285 + i * 4.1, 0, -15 - (i * 7) % 11, i * 2.1), P.FOLK[i % 6]);
  const q = st.frame(318, 0, -15); q('matte', cyl(2.6, 2.4, 0.5, 24), '#d5d9d2', at(0, 0.25, 0)); q('gloss', cyl(2.2, 2.2, 0.1, 24), '#7fb6c4', at(0, 0.5, 0)); q('metal', new THREE.TorusGeometry(0.9, 0.16, 10, 32), '#d9b25a', at(0, 1.7, 0, 0, 0.5)); q('metal', cyl(0.1, 0.1, 0.6, 10), '#d9b25a', at(0, 0.7, 0));
}

/* ---------- 中環摩天輪 ---------- */
function bigWheel(st) {
  const s0 = 413, z0 = -42, RAD = 11.2, CY = 13.6, f = st.frame(s0, 0, z0), W = '#f6f8f6';
  f('matte', box(13, 0.7, 7), '#dfe4e0', at(0, 0.35, 0)); f('matte', box(8, 2.6, 3.4), '#f3f5f2', at(0, 1.9, 4.6)); f('matte', box(9, 0.25, 4.4), '#2f6f9a', at(0, 3.3, 4.7)); for (const z of [-2.1, 2.1]) for (const s of [-1, 1]) f('matte', taperTube([V(s * 7.2, 0.5, z * 1.45), V(s * 0.3, CY, z * 0.72)], (t) => lerp(0.42, 0.26, t), 4, 10), W); f('matte', cyl(0.6, 0.6, 4.4, 20), '#c9d2d0', at(0, CY, 0, Math.PI / 2));
  for (let i = 0; i < 10; i++) P.palm(st.frame(392 + i * 4.8, 0, -13.2 - (i % 2) * 2), i + 20, 4.6 + (i % 3) * 0.5); for (let i = 0; i < 14; i++) P.folk(st.frame(391 + i * 3.4, 0, -15 - (i * 5) % 12, i * 1.7), P.FOLK[(i * 5) % 6]); for (let i = 0; i < 5; i++) P.railing(st.frame(393 + i * 10, 0, -24), 9.4, { color: '#dfe6e4' });
  const w = st.frame(413, 0, -60); w('gloss', box(62, 0.06, 66), '#6fa8b5', at(0, 0.03, 0)); for (let i = 0; i < 9; i++) { const R = rng(i + 5), h = 7 + R() * 13; w('matte', box(4 + R() * 2, h, 4), ['#b9cdd2', '#c9d6d4', '#a9c0c8'][i % 3], at(-28 + i * 7, h / 2, -40)); } // harbour and far shore
  const boat = st.frame(396, 0.3, -54); boat('matte', box(6.5, 1.1, 2.2), '#f3f0e4', at(0, 0.4, 0)); boat('matte', box(6.6, 0.45, 2.3), '#1f6b4f', at(0, 0.0, 0)); boat('matte', box(5, 0.9, 1.9), '#f3f0e4', at(0, 1.5, 0)); for (let i = 0; i < 6; i++) boat('gloss', box(0.55, 0.45, 2.0), '#3d5a60', at(-1.9 + i * 0.76, 1.55, 0)); boat('matte', cyl(0.3, 0.3, 1.2, 12), '#1f6b4f', at(0.6, 2.5, 0));
  const g = new THREE.Group(), spin = new THREE.Group(), p = new P_Parts(); spin.position.y = CY; g.position.z = z0; g.add(spin); const n = 28;
  for (const z of [-0.85, 0.85]) { p.add(new THREE.TorusGeometry(RAD, 0.16, 8, 84), W, at(0, 0, z)); p.add(new THREE.TorusGeometry(RAD - 1.3, 0.1, 6, 84), W, at(0, 0, z)); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, a2 = (i + 0.5) / n * 6.2832; p.add(rod(V(0, 0, z * 1.6), V(Math.cos(a) * RAD, Math.sin(a) * RAD, z), 0.035, 0.035, 5), '#dfe8e8'); p.add(rod(V(Math.cos(a) * RAD, Math.sin(a) * RAD, z), V(Math.cos(a2) * (RAD - 1.3), Math.sin(a2) * (RAD - 1.3), z), 0.05, 0.05, 5), W); p.add(rod(V(Math.cos(a2) * (RAD - 1.3), Math.sin(a2) * (RAD - 1.3), z), V(Math.cos(a + 6.2832 / n) * RAD, Math.sin(a + 6.2832 / n) * RAD, z), 0.05, 0.05, 5), W); } }
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832; p.add(rod(V(Math.cos(a) * RAD, Math.sin(a) * RAD, -0.9), V(Math.cos(a) * RAD, Math.sin(a) * RAD, 0.9), 0.06, 0.06, 6), W); } p.add(cyl(1.1, 1.1, 3.2, 24), '#2f6f9a', at(0, 0, 0, Math.PI / 2)); spin.add(p.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 })));
  const c = new P_Parts(); c.add(ball(0.72, 14, 10), '#ffffff', at(0, 0, 0, 0, 0, 0, 1, 1.05, 1)); c.add(cyl(0.745, 0.745, 0.62, 16), '#4f7f94', at(0, 0.08, 0)); c.add(cyl(0.3, 0.3, 0.16, 12), '#e8eeee', at(0, 0.8, 0)); const pods = new THREE.InstancedMesh(c.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 }), n); pods.frustumCulled = false; g.add(pods); const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) pods.setColorAt(i, new THREE.Color(i % 7 === 0 ? '#ffd24d' : '#ffffff')); st.place(g, s0);
  return { g, update(t) { const a0 = t * 0.07; spin.rotation.z = a0; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832; m.makeTranslation(Math.cos(a) * RAD, CY + Math.sin(a) * RAD - 0.5, 0); pods.setMatrixAt(i, m); } pods.instanceMatrix.needsUpdate = true; } };
}
import { Parts as P_Parts } from '../util.js';
