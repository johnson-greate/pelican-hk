// 自動檢查：24 個角色×單車配搭嘅貼合度、72 個三重配搭、操控、打卡、各種螢幕版面、有冇向外連線。
// 行法：npm run build 之後 npm test（用本機 Chrome 無頭模式）。
import { launch, studio, root } from './browser.mjs';
const only = process.argv[2], b = await launch(), fails = [], ok = (c, m) => { if (!c) { fails.push(m); console.log('  ✗', m); } };

/* ---------- 1. 身體同單車 ---------- */
if (only !== 'ui') {
const st = await studio(b), fit = await st.evaluate(() => {
  const { THREE, ROSTER, BIKES } = STUDIO, out = [], v = new THREE.Vector3(), w = new THREE.Vector3(), M = new THREE.Matrix4();
  const verts = (o, to, f) => { const p = o.geometry.attributes.position; M.copy(to).multiply(o.matrixWorld); for (let i = 0; i < p.count; i++) f(v.fromBufferAttribute(p, i).applyMatrix4(M)); };
  for (const r of ROSTER) for (const k of BIKES) {
    STUDIO.build(r.id, k.id); const S = STUDIO, K = r.scale, R = { rider: r.id, bike: k.id, reach: 0, sole: [9, -9], grip: 0, stretch: [9, 0], body: 9, shin: 9 };
    for (let q = 0; q < 24; q++) {
      S.pose(q / 24 * Math.PI * 2, { steer: q % 2 ? 0.065 : -0.065, sec: q ? 0.04 : 0.5 }); const { bird, bike } = S; bike.root.updateMatrixWorld(true); bird.root.updateMatrixWorld(true);
      for (const l of bird.legs) R.reach = Math.max(R.reach, l.reach); for (const g of bird.wings) { R.stretch[0] = Math.min(R.stretch[0], g.stretch); R.stretch[1] = Math.max(R.stretch[1], g.stretch); }
      bird.legs.forEach((l, i) => { const P = bike.pedals[i], inv = P.m.matrixWorld.clone().invert(); let top = -9, low = 9; verts(P.m, inv, (p) => { top = Math.max(top, p.y); }); verts(l.foot, inv, (p) => { if (Math.abs(p.x) < 0.045 && Math.abs(p.z) < 0.04) low = Math.min(low, p.y); }); const d = (low - top) * 1000; R.sole = [Math.min(R.sole[0], d), Math.max(R.sole[1], d)]; });
      bird.wings.forEach((g, i) => { const G = bike.gripPts[i], inv = new THREE.Matrix4().compose(G.pos, G.quat, new THREE.Vector3(1, 1, 1)).invert().multiply(bike.root.matrixWorld.clone().invert()); let d = 9; verts(g.f, inv, (p) => { for (let t = -0.04; t <= 0.04; t += 0.02) d = Math.min(d, Math.hypot(p.x - t, p.y, p.z), Math.hypot(p.x, p.y, p.z - t)); }); R.grip = Math.max(R.grip, d * 1000); });
      if (q % 4 === 0) { const inv = bird.body.matrixWorld.clone().invert(), seat = bike.seat, B = bike.root.matrixWorld.clone().invert(); const pedal = new Set(bike.pedals.map((p) => p.m));
        bike.root.traverse((o) => { if (!o.isMesh || o.material.transparent) return; const pos = o.geometry.attributes.position, A = inv.clone().multiply(o.matrixWorld), C = B.clone().multiply(o.matrixWorld); for (let i = 0; i < pos.count; i += 2) { v.fromBufferAttribute(pos, i); w.copy(v).applyMatrix4(C); if (Math.hypot(w.x - seat.x, w.z) < 0.2 && w.y > seat.y - 0.2) continue; v.applyMatrix4(A); const d = bird.A.sdf(v.x, v.y, v.z) * K; if (d < R.body) { R.body = d; R.at = w.toArray().map((n) => +n.toFixed(2)); } } });
        for (const l of bird.legs) { const a = l.knee.clone().applyMatrix4(bird.root.matrixWorld), e = new THREE.Vector3(0, 0.1, 0).applyMatrix4(l.foot.matrixWorld), s = new THREE.Line3(a, e); bike.root.traverse((o) => { if (!o.isMesh || pedal.has(o) || o.material.transparent) return; const pos = o.geometry.attributes.position; for (let i = 0; i < pos.count; i += 3) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); if (Math.sign(v.z) !== Math.sign(l.s) && Math.abs(v.z) > 0.03) continue; s.closestPointToPoint(v, true, w); const d = w.distanceTo(v); if (d < R.shin) { R.shin = d; R.shinAt = v.toArray().map((n) => +n.toFixed(2)); } } }); } }
    }
    out.push(R);
  }
  return out;
});
console.log('\n角色×單車（mm）：腳掌同踏板面距離、翼尖同把套中線最近距離、身體同車架最近距離（負數 = 穿咗）');
for (const r of fit) { console.log(`  ${r.rider.padEnd(5)}${r.bike.padEnd(9)} 腳 ${r.sole.map((x) => x.toFixed(1)).join('..').padEnd(11)} 把 ${r.grip.toFixed(0).padStart(3)}  腿伸展 ${(r.reach * 100).toFixed(0)}%  翼 ${r.stretch.map((x) => x.toFixed(2)).join('..')}  身 ${(r.body * 1000).toFixed(0)} @${r.at}  小腿 ${(r.shin * 1000).toFixed(0)} @${r.shinAt}`);
  const n = `${r.rider}+${r.bike}`; ok(r.sole[0] > -7 && r.sole[1] < 2, `${n} 腳掌唔貼踏板`); ok(r.grip < 24, `${n} 翼尖離開把套`); ok(r.reach < 0.995, `${n} 隻腳唔夠長`); ok(r.stretch[0] > 0.9 && r.stretch[1] < 1.1, `${n} 隻翼拉長咗`); ok(r.body > -0.004, `${n} 身體穿咗車架`); ok(r.shin > 0.012, `${n} 小腿撞車架`); }
await st.close();
}

/* ---------- 2. 成品頁面 ---------- */
const errs = [], outside = [], open = async (w, h, hash = '', o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...o }), p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) outside.push(r.url()); }); await p.goto(`file://${root}index.html${hash}`); await p.waitForFunction(() => window.PELICAN, null, { timeout: 60000 }); return p; };
let p = await open(1280, 720, '#quality=1'); console.log('\n72 個配搭');
const combos = await p.evaluate(() => { const G = PELICAN; G.manual(); G.setMenu(false); let n = 0; const bad = []; for (const d of ['central', 'ytm', 'shatin']) for (const r of ['tong', 'ou', 'mui', 'suk']) for (const k of ['road', 'mtb', 'dahon', 'brompton', 'birdy', 'moulton']) { G.set({ district: d, rider: r, bike: k }); G.run(0.5); G.shot(['side', 'rear', 'front'][n % 3]); const v = G.W.mirror, gl = G.renderer.getContext(); if (gl.getError() || !isFinite(G.bird.root.position.x)) bad.push([d, r, k].join('+')); void v; n++; } return { n, bad, ...G.stats() }; });
console.log(' ', JSON.stringify(combos)); ok(combos.n === 72 && !combos.bad.length, '有配搭出錯：' + combos.bad); ok(combos.geometries < 400, '換區之後記憶體冇釋放');

/* 真係用滑鼠同鍵盤撳 */
console.log('\n操控'); p = await open(1280, 720, '#quality=1'); ok(await p.evaluate(() => PELICAN.S.menu && !document.querySelector('#snd').matches('[aria-pressed=true]')), '開場應該係選單，聲音應該係熄');
await p.click('#pd [data-id=ytm]'); await p.waitForFunction(() => document.body.classList.contains('ready') && PELICAN.W.id === 'ytm'); await p.click('#pr [data-id=suk]'); await p.click('#pb [data-id=birdy]'); ok(/塘叔.*Birdy.*油尖旺/.test(await p.textContent('#sum')), '選單冇更新'); await p.click('#go'); await p.waitForTimeout(900);
ok(await p.evaluate(() => { const S = PELICAN.S; return !S.menu && S.district === 'ytm' && S.rider === 'suk' && S.bike === 'birdy' && PELICAN.bike.S.id === 'birdy'; }), '出發之後配搭唔啱');
for (const [v, key] of [['rear', '2'], ['front', '3'], ['side', '1']]) { await p.click(`[data-view=${v}]`); ok(await p.evaluate(() => PELICAN.S.view) === v, '鏡頭掣 ' + v); await p.keyboard.press(key); await p.waitForTimeout(1500); console.log(`  鏡頭 ${v}：方位角 ${(await p.evaluate(() => PELICAN.cam.az)).toFixed(2)}`); }
await p.fill('#speed', '30'); await p.waitForTimeout(2500); const fast = await p.evaluate(() => PELICAN.S.speed * 3.6); ok(fast > 25, '車速唔郁'); const slip = await p.evaluate(() => { const S = PELICAN.S, a = [S.dist, S.wheel]; PELICAN.manual(); PELICAN.run(3); const r = (S.dist - a[0]) / ((S.wheel - a[1]) * PELICAN.bike.S.R); PELICAN.manual(false); return r; }); ok(Math.abs(slip - 1) < 1e-6, '轆同路唔同步'); console.log(`  車速 ${fast.toFixed(1)} km/h，路程 ÷ 輪周 = ${slip.toFixed(6)}`);
await p.keyboard.press('Space'); await p.waitForTimeout(100); const d0 = await p.evaluate(() => PELICAN.S.dist); await p.waitForTimeout(500); ok(d0 === await p.evaluate(() => PELICAN.S.dist), '暫停冇停'); await p.click('#play'); await p.waitForTimeout(300); ok(d0 < await p.evaluate(() => PELICAN.S.dist), '繼續冇郁');
const c0 = await p.evaluate(() => PELICAN.camera.position.toArray()); await p.mouse.move(700, 250); await p.mouse.down(); await p.mouse.move(860, 320, { steps: 6 }); await p.waitForTimeout(500); const c1 = await p.evaluate(() => PELICAN.camera.position.toArray()); await p.mouse.up(); ok(Math.hypot(...c0.map((x, i) => x - c1[i])) > 0.8, '拖曳冇轉視角'); await p.click('#snd'); ok(await p.getAttribute('#snd', 'aria-pressed') === 'true', '聲音掣');
/* 踩一圈，四個地標都要打到卡 */
for (const d of ['central', 'ytm', 'shatin']) { const r = await p.evaluate((d) => { const G = PELICAN, S = G.S; G.manual(); G.set({ district: d }); G.setMenu(false); G.setSpeed(32); const seen = []; let last = ''; for (let i = 0; i < 125; i++) { G.run(0.5); const c = document.querySelector('#card'); if (c.classList.contains('show')) { const t = c.querySelector('h2').textContent; if (t !== last) seen.push(last = t); } } return { seen, got: S.got.size, laps: +(S.dist / 480).toFixed(2) }; }, d); console.log(`  ${d} 踩 ${r.laps} 圈：${r.seen.join('、')}（共 ${r.got} 個徽章）`); ok(new Set(r.seen).size === 4, d + ' 地標卡唔齊'); }
ok((await p.textContent('#marks')).includes('12 / 12'), '徽章冇儲齊'); await p.reload(); await p.waitForFunction(() => window.PELICAN); ok((await p.evaluate(() => PELICAN.S.got.size)) === 12, '重新開頁之後徽章唔見咗');

/* ---------- 3. 版面 ---------- */
console.log('\n版面');
for (const [w, h, touch] of [[1920, 1080], [1440, 900], [1280, 720], [1024, 768], [820, 1180, 1], [390, 844, 1], [360, 740, 1], [844, 390, 1], [740, 360, 1]]) {
  const q = await open(w, h, '#quality=0', touch ? { hasTouch: true, isMobile: true } : {}); await q.waitForTimeout(300);
  const menu = await q.evaluate(() => { const R = (s) => document.querySelector(s).getBoundingClientRect(), g = R('#go'), t = R('.title'), pk = document.querySelector('.picks'); return { go: g.bottom <= innerHeight && g.right <= innerWidth, title: t.top >= 0 && t.left >= 0 && t.right <= innerWidth, scroll: pk.scrollHeight - pk.clientHeight }; });
  const bad = await q.evaluate(() => { const G = PELICAN, out = []; G.manual(); G.setMenu(false); G.setSpeed(16); const { THREE } = G;
    for (const d of ['central', 'ytm', 'shatin']) { G.set({ district: d }); for (const m of G.district(d).marks) for (const v of ['side', 'rear', 'front']) { G.at(m.s - 6); G.run(1); G.shot(v); document.querySelectorAll('.hud,#card,.ctl').forEach((e) => { e.style.transition = 'none'; }); const R = (s) => document.querySelector(s).getBoundingClientRect(), el = { plate: R('.plate'), next: R('#next'), marks: R('#marks'), tools: R('.tools'), card: R('#card'), ctl: R('.ctl') }, hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, ks = Object.keys(el);
      for (const k of ks) if (el[k].left < 0 || el[k].top < 0 || el[k].right > innerWidth + 0.5 || el[k].bottom > innerHeight + 0.5) out.push(`${k} 出界`); for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (hit(el[ks[i]], el[ks[j]])) out.push(`${ks[i]} 疊住 ${ks[j]}（${m.name}）`);
      const box = { left: 1e9, top: 1e9, right: -1e9, bottom: -1e9 }, p3 = new THREE.Vector3(), feed = (o) => { if (!o.isMesh || !o.visible) return; const g = o.geometry; g.boundingBox || g.computeBoundingBox(); for (let i = 0; i < 8; i++) { p3.set(i & 1 ? g.boundingBox.max.x : g.boundingBox.min.x, i & 2 ? g.boundingBox.max.y : g.boundingBox.min.y, i & 4 ? g.boundingBox.max.z : g.boundingBox.min.z).applyMatrix4(o.matrixWorld).project(G.camera); const x = (p3.x + 1) / 2 * innerWidth, y = (1 - p3.y) / 2 * innerHeight; box.left = Math.min(box.left, x); box.right = Math.max(box.right, x); box.top = Math.min(box.top, y); box.bottom = Math.max(box.bottom, y); } };
      G.bird.head.traverse(feed); for (const k of ['card', 'plate', 'marks']) if (hit(box, el[k])) out.push(`${k} 遮住個頭（${m.name} ${v}）`); G.bike.root.traverse((o) => { if (!o.isMesh || o.material.transparent) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 5) { p3.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).project(G.camera); const x = (p3.x + 1) / 2 * innerWidth, y = (1 - p3.y) / 2 * innerHeight; box.left = Math.min(box.left, x); box.right = Math.max(box.right, x); box.bottom = Math.max(box.bottom, y); } }); for (const l of G.bird.legs) feed(l.foot); if (box.bottom > el.ctl.top + 2) out.push(`控制列遮住轆 ${Math.round(box.bottom - el.ctl.top)}px（${v}）`); if (box.left < -1 || box.right > innerWidth + 1) out.push(`架車出鏡（${v}）`); } }
    return [...new Set(out)]; });
  console.log(`  ${w}x${h} 選單 ${JSON.stringify(menu)} ${bad.length ? bad.slice(0, 8).join('；') : '遊玩介面 ok'}`); ok(menu.go && menu.title, `${w}x${h} 選單出界`); ok(!bad.length, `${w}x${h} ${bad.length} 個版面問題`); await q.context().close();
}
console.log('\n頁面錯誤', errs.length, errs.slice(0, 4)); ok(!errs.length, '有 JavaScript 錯誤'); console.log('對外連線', outside.length, outside.slice(0, 4)); ok(!outside.length, '有對外連線');
await b.close(); console.log(fails.length ? `\n${fails.length} 項未過` : '\n全部通過'); process.exit(fails.length ? 1 : 0);
