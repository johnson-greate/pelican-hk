// 由成品 index.html 影相，全部用最高畫質。改咗造型或者場景之後：npm run build && npm run shots
import { mkdirSync, rmSync } from 'node:fs';
import { launch, root } from './browser.mjs';
const dir = root + 'screenshots/', only = process.argv[2]; if (!only) rmSync(dir, { recursive: true, force: true }); for (const d of ['districts', 'landmarks', 'bikes', 'characters', 'ui']) mkdirSync(dir + d, { recursive: true });
const b = await launch(); let n = 0;
async function open(w, h, scale = 1) { const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale })).newPage(); p.on('pageerror', (e) => console.error(e.message)); await p.goto(`file://${root}index.html#quality=3`); await p.waitForFunction(() => window.PELICAN); await p.evaluate(() => { PELICAN.manual(); }); return p; }
async function shoot(p, file, o) { if (only && !file.includes(only)) return;
  await p.evaluate((o) => { const G = PELICAN; document.body.classList.toggle('nohud', !o.hud && !o.menu); G.setMenu(!!o.menu); G.set({ district: o.d, rider: o.r, bike: o.b }); G.at(o.s - (o.back ?? 3)); (G.W.traffic?.lanes || []).forEach((l, i) => { l.off = (o.off ?? 34) + i * 10; }); if (o.friends) G.W.friends?.forEach((f, i) => { f.x = o.friends[i]; }); if (o.k != null) G.W.duskLock = o.k; G.run((o.back ?? 3) / G.S.speed); if (o.turn) for (let i = 0; i < 400 && Math.abs(((G.S.wheel * G.bike.gear) % 6.2832) - o.turn) > 0.08; i++) G.run(1 / 60); G.bird.nextBlink = 9; G.bird.blink = 0; G.run(1 / 60); G.shot(o.v || 'side', o.cam || null); }, o); await p.waitForTimeout(900);
  await p.screenshot({ path: dir + file + '.jpg', type: 'jpeg', quality: 90 }); n++; }
const p = await open(1600, 900);
/* 每區一張（連介面） */
await shoot(p, 'districts/01-central', { d: 'central', r: 'tong', b: 'road', s: 408, hud: 1, back: 8 });
await shoot(p, 'districts/02-yau-tsim-mong', { d: 'ytm', r: 'ou', b: 'brompton', s: 68, hud: 1, back: 30 });
await shoot(p, 'districts/03-sha-tin', { d: 'shatin', r: 'mui', b: 'mtb', s: 68, hud: 1, back: 8 });
/* 每款單車一張：六款都由阿塘踩，同一角度，方便對比 */
for (const [i, id] of ['road', 'mtb', 'dahon', 'brompton', 'birdy', 'moulton'].entries()) await shoot(p, `bikes/0${i + 1}-${id}`, { d: ['central', 'shatin', 'central', 'shatin', 'central', 'shatin'][i], r: 'tong', b: id, s: [120, 132, 222, 250, 250, 150][i], turn: 1.2, cam: { p: [0.5, 1.0, 4.6], t: [0.1, 0.98, 0], f: 30 }, friends: [40, 43, -40, -30] });
/* 每個角色一張：專屬單車 */
for (const [i, [id, bk, d, s, y]] of [['tong', 'road', 'central', 66, 1.18], ['ou', 'brompton', 'central', 112, 1.1], ['mui', 'mtb', 'shatin', 128, 1.0], ['suk', 'moulton', 'shatin', 154, 1.18]].entries()) await shoot(p, `characters/0${i + 1}-${id}`, { d, r: id, b: bk, s, turn: 0.9, cam: { p: [3.0, 1.4, 2.65], t: [0.16, y - 0.1, 0], f: 35 }, friends: [40, 43, -40, -30] });
/* 三鏡頭 */
for (const v of ['side', 'rear', 'front']) await shoot(p, `ui/camera-${v}`, { d: 'shatin', r: 'tong', b: 'road', s: 150, v, hud: 1, friends: [9, 6.4, 22, 34] });
await shoot(p, 'ui/start-desktop', { d: 'central', r: 'tong', b: 'road', s: 24, menu: 1 }); await shoot(p, 'ui/night', { d: 'ytm', r: 'suk', b: 'moulton', s: 40, v: 'front', hud: 1, k: 1 });
const q = await open(1600, 900); /* 十二個地標 */
for (const [d, r, k, L] of [['central', 'tong', 'road', { slab: 62, escalator: 172, tower: 300, wheel: 412 }], ['ytm', 'ou', 'brompton', { neon: 70, temple: 196, clock: 318, stars: 404 }], ['shatin', 'suk', 'moulton', { chekung: 70, river: 183, pagoda: 300, amah: 412 }]]) for (const [m, s] of Object.entries(L)) await shoot(q, `landmarks/${d}-${m}`, { d, r, b: k, s, back: d === 'ytm' ? 30 : 8, hud: 1, friends: [40, 43, -40, -30] });
const m = await open(390, 844, 2); await shoot(m, 'ui/phone-start', { d: 'ytm', r: 'ou', b: 'brompton', s: 40, menu: 1 }); await shoot(m, 'ui/phone-ride', { d: 'shatin', r: 'mui', b: 'mtb', s: 68, hud: 1, back: 8 });
const l = await open(844, 390, 2); await shoot(l, 'ui/phone-landscape', { d: 'ytm', r: 'tong', b: 'road', s: 316, hud: 1, back: 30 });
await b.close(); console.log(`${n} 張`);
