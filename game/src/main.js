// 《塘鵝環遊香港》主程式：揀區、揀角色、揀單車，然後一直踩。
import * as THREE from 'three';
import { V, lerp, clamp, damp, smooth, wrap, dispose } from './util.js';
import { ROSTER, rider as riderSpec } from '../../characters/roster.js';
import { BIKES, bikeSpec } from './bikes/specs.js';
import { Pelican } from './rider/pelican.js';
import { Bike } from './bikes/bike.js';
import { Butterfly } from './butterfly.js';
import { DISTRICTS, district } from './districts/data.js';
import { LOOP, makeSky } from './districts/kit.js';
import { buildCentral } from './districts/central.js';
import { buildYTM } from './districts/ytm.js';
import { buildShatin } from './districts/shatin.js';
import { ICONS } from './icons.js';
import { Sound } from './sound.js';
import thumbs from 'thumbs';

const BUILD = { central: buildCentral, ytm: buildYTM, shatin: buildShatin };
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], opt = new URLSearchParams(location.hash.slice(1)); // 例：#quality=3

/* ---------- renderer ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('#boot p').textContent = '呢部機或者瀏覽器未開到 WebGL，所以顯示唔到 3D 畫面。換個瀏覽器試下。'; throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 1000); scene.fog = new THREE.FogExp2('#ffffff', 0.005);
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), rimA = new THREE.DirectionalLight('#fff', 0), rimB = new THREE.DirectionalLight('#fff', 0); sun.castShadow = true; scene.add(hemi, sun, sun.target, rimA, rimB);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 10, bottom: -9, near: 1, far: 70 }); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0005; sun.shadow.radius = 2; rimA.position.set(-3, 3, -5); rimB.position.set(5, 2.5, -3);

/* ---------- state ---------- */
const KEY = 'pelican-hk', load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, saved = load();
const S = { time: 0, dist: 0, wheel: 0, speed: 0, target: 16 / 3.6, paused: false, view: 'side', steer: 0, menu: true, district: 'central', rider: 'tong', bike: 'road', got: new Set(saved.got || []) };
for (const [k, ok] of [['district', (v) => DISTRICTS.some((d) => d.id === v)], ['rider', (v) => ROSTER.some((d) => d.id === v)], ['bike', (v) => BIKES.some((d) => d.id === v)]]) { const v = opt.get(k) || saved[k]; if (ok(v)) S[k] = v; }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ district: S.district, rider: S.rider, bike: S.bike, got: [...S.got] })); } catch { /* 私隱模式：今次踩完就算 */ } };

/* ---------- cast ---------- */
const team = new THREE.Group(), fly = new Butterfly(), birds = {}; scene.add(team, fly.root); let bird = null, bike = null;
function cast() {
  if (bike) dispose(bike.root); if (bird) team.remove(bird.root);
  bird = birds[S.rider] ||= new Pelican(riderSpec(S.rider)); bike = new Bike(bikeSpec(S.bike), bird); bird.fit(bike); team.add(bike.root, bird.root); settle();
}
function settle(n = 80) { const t = S.time; for (let i = n; i > 0; i--) { S.time = t - i / 60; ride(1 / 60); } S.time = t; }

/* ---------- world ---------- */
let W = null, sky = null, envRT = null; const L = { sky: null, fog: scene.fog, hemi, sun };
function travel(id) {
  if (W) { dispose(W.root); dispose(W.ground.mesh); W.mirror?.dispose(); dispose(sky); envRT.dispose(); }
  W = BUILD[id](); const K = W.look, dir = K.sun.clone().normalize(), p = { ...K.sky, sun: dir }; scene.add(W.root, W.ground.mesh); sky = L.sky = makeSky(p); scene.add(sky);
  scene.fog.color.set(K.fog[0]); scene.fog.density = K.fog[1]; hemi.color.set(K.hemi[0]); hemi.groundColor.set(K.hemi[1]); hemi.intensity = K.hemi[2]; sun.color.set(K.sunC); sun.intensity = K.sunI; sun.position.copy(dir).multiplyScalar(32).add(sun.target.position.set(0.5, 1, -2)); renderer.toneMappingExposure = K.exposure;
  rimA.color.set(K.rim?.[0] || '#fff'); rimB.color.set(K.rim?.[1] || '#fff'); rimA.intensity = (K.rim?.[2] || 0); rimB.intensity = (K.rim?.[2] || 0) * 1.2;
  { const s = new THREE.Scene(), k = makeSky({ ...p, stars: 0 }); k.material.toneMapped = false; s.add(k); const f = new THREE.Mesh(new THREE.CircleGeometry(380, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: K.bounce })); f.position.y = -6; s.add(f); const pm = new THREE.PMREMGenerator(renderer); envRT = pm.fromScene(s, 0.02, 0.1, 900); scene.environment = envRT.texture; scene.environmentIntensity = K.env; pm.dispose(); dispose(k); dispose(f); }
  W.traffic?.lanes.forEach((l, i) => { l.off = 24 + i * 22; }); S.dist = 12; for (const m of district(id).marks) seen[m.id] = false; applyQuality();
}

/* ---------- cameras: cylindrical, so a switch swings round the rider instead of cutting through ---------- */
const VIEWS = {
  side: { az: 1.47, r: 4.9, y: 1.0, t: [0.14, 1.2], fov: 38, w: 2.45 }, rear: { az: 2.8, azP: 2.97, r: 4.5, y: 1.75, t: [0.3, 1.25], fov: 46, w: 1.75 },
  front: { az: 0.57, r: 4.5, y: 1.4, t: [0.08, 1.15], fov: 42, w: 1.95 }, menu: { az: 0.98, r: 4.7, y: 1.35, t: [0.1, 1.1], fov: 36, w: 2.1 },
};
const cam = { az: 1.3, r: 5.4, y: 1.5, tx: 0.2, ty: 1.15, fov: 36, w: 2.35, lm: 0, ox: 0, oy: 0 }, drag = { x: 0, y: 0, tx: 0, ty: 0, on: false }; let override = null;
function updateCamera(dt, snap) {
  const name = S.menu ? 'menu' : S.view, v = VIEWS[name], k = snap ? 1 : 1 - Math.exp(-2.6 * dt), asp = camera.aspect, portrait = smooth(1.15, 0.6, asp), iw = innerWidth, ih = innerHeight, low = smooth(540, 400, ih);
  for (const [a, b] of [['az', lerp(v.az, v.azP ?? v.az, portrait)], ['r', v.r], ['y', v.y + (name === 'side' ? (W.cam.y - 1) : 0)], ['tx', v.t[0]], ['ty', v.t[1]], ['fov', v.fov], ['w', v.w]]) cam[a] = lerp(cam[a], b, k);
  // Near a landmark the side camera eases back and tips up a little, so the place gets room in the picture.
  const n = name === 'side' ? nearMark(34) : null; cam.lm = lerp(cam.lm, n ? smooth(26, 10, Math.abs(n.x)) : 0, snap ? 1 : 1 - Math.exp(-1.3 * dt));
  if (!drag.on) { drag.tx = damp(drag.tx, 0, 0.9, dt); drag.ty = damp(drag.ty, 0, 0.9, dt); } drag.x = damp(drag.x, drag.tx, 9, dt); drag.y = damp(drag.y, drag.ty, 9, dt);
  // Free part of the window: the start panel takes the left (or the bottom on a phone held upright).
  const box = S.menu ? panel() : { l: 0, t: portrait * ih * (0.045 + (name === 'front' ? 0.05 : 0.01) * smooth(800, 730, ih)) + low * 14, b: ih * lerp(0.12, 0.2, low) * (1 - portrait) }, fw = iw - box.l, fh = ih - box.b - box.t; cam.ox = lerp(cam.ox, -box.l / 2, k); cam.oy = lerp(cam.oy, (box.b - box.t) / 2, k);
  const fov = cam.fov + portrait * (S.menu ? 2 : 11), T = Math.tan(fov * Math.PI / 360), needW = cam.w / (2 * T * asp * (fw / iw)), needH = 2.25 / (2 * T * (fh / ih)), r = Math.min(Math.max(cam.r, needW, needH), S.menu ? 12 : 6.6) * (1 + 0.08 * low) * (1 + 0.28 * cam.lm * (1 - portrait * 0.6));
  const az = cam.az + drag.x, br = S.paused ? 0 : 1; camera.position.set(cam.tx + Math.cos(az) * r, clamp(cam.y + drag.y + 0.014 * Math.sin(S.time * 1.3) * br + portrait * 0.1, 0.35, 5), Math.sin(az) * r);
  camera.fov = fov; camera.lookAt(cam.tx, cam.ty + 0.6 * cam.lm * (1 - portrait * 0.5) + 0.006 * Math.sin(S.time * 1.9) * br, 0); if (Math.abs(cam.ox) + Math.abs(cam.oy) > 0.5) camera.setViewOffset(iw, ih, cam.ox, cam.oy, iw, ih); else camera.clearViewOffset();
  if (override) { camera.clearViewOffset(); camera.position.fromArray(override.p); camera.fov = override.f || 36; camera.lookAt(...override.t); }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sky.position.copy(camera.position);
}
function panel() { const b = $('#menu'), upright = innerWidth <= 860 && !(innerHeight <= 520 && innerWidth >= 560); return upright ? { l: 0, t: 62, b: b.offsetHeight } : { l: b.offsetWidth, t: 0, b: 0 }; }

/* ---------- simulation ---------- */
const perch = V(); let crank = 0, poi = false;
function ride(dt) {
  const t = S.time; crank = S.wheel * bike.gear; S.steer = 0.045 * Math.sin(t * 0.9) + 0.02 * Math.sin(crank + 0.4); bike.update(S.wheel, crank, S.steer);
  team.position.z = 0.1 * Math.sin(t * 0.43); team.rotation.set(-0.018 * Math.sin(crank) - 0.03 * Math.sin(t * 0.9 + 0.5), 0.02 * Math.cos(t * 0.43), 0); team.updateMatrixWorld(true);
  bird.update({ dt, time: t, crank, speed: S.speed, pedals: bike.pedals, grips: bike.gripPts, view: S.menu ? 'front' : S.view, poi });
  perch.copy(bike.perch); bike.steerInner.localToWorld(perch); fly.update(dt, t, S.speed, perch);
}
function step(dt) {
  S.time += dt; S.speed = damp(S.speed, S.target, 1.4, dt); const dx = S.speed * dt; S.dist += dx; S.wheel += dx / bike.S.R;      // 唔跣：轉角 = 路程 ÷ 半徑
  const n = nearMark(22); poi = !!n && n.x > -4; W.hush = !!n; ride(dt); world(dt); if (!S.menu) checkIn();
}
function world(dt) { const u = W.ground.u; u.uWA.value = bike.REAR.x; u.uWB.value = bike.FRONT.x; W.update(dt, S.time, S.dist, S.speed, team.position.z, L); sky.userData.u.uT.value = S.time; }

/* ---------- landmarks ---------- */
const seen = {}; let cardT = 0;
const ahead = (m) => wrap(m.s - S.dist, LOOP);
function nearMark(d) { for (const m of district(S.district).marks) { const x = ahead(m); if (Math.abs(x) < d) return { m, x }; } return null; }
function checkIn() {
  for (const m of district(S.district).marks) { const x = ahead(m); if (x < 7 && x > 0 && !seen[m.id]) { seen[m.id] = true; const fresh = !S.got.has(m.id); S.got.add(m.id); persist(); card(m.name, m.fact); badges(fresh ? m.id : null); if (fresh) sound.stamp(); } else if (x < -30) seen[m.id] = false; }
}
function card(h, p) { const c = $('#card'); c.classList.remove('show'); void c.offsetWidth; c.querySelector('h2').textContent = h; c.querySelector('p').textContent = p; c.classList.add('show'); cardT = 9; }
function badges(fresh) {
  const D = district(S.district), n = D.marks.filter((m) => S.got.has(m.id)).length; $('#marks').innerHTML = `<p><span>打卡</span><span>${S.got.size} / ${DISTRICTS.reduce((a, d) => a + d.marks.length, 0)}</span></p><ol>${D.marks.map((m) => `<li class="bdg${S.got.has(m.id) ? ' got' : ''}${fresh === m.id ? ' new' : ''}" title="${m.name}" aria-label="${m.name}${S.got.has(m.id) ? '，已打卡' : '，未打卡'}"><svg viewBox="0 0 24 24"><path d="${ICONS[m.id]}"/></svg></li>`).join('')}</ol>`; return n;
}

/* ---------- quality: starts high, steps down only while that really makes frames faster ---------- */
const Q = [{ dpr: 0.85, shadow: 1024, refl: 0 }, { dpr: 1, shadow: 1536, refl: 0.35 }, { dpr: 1.4, shadow: 2048, refl: 0.4 }, { dpr: 2, shadow: 4096, refl: 0.5 }];
let level = opt.has('quality') ? clamp(+opt.get('quality') | 0, 0, 3) : matchMedia('(pointer: coarse)').matches ? 1 : 2, locked = opt.has('quality'), lastAvg = 0, born = 0, acc = 0, frames = 0;
function applyQuality() { const q = Q[level]; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr)); if (W?.mirror) W.mirror.on = q.refl > 0; if (sun.shadow.mapSize.x !== q.shadow) { sun.shadow.mapSize.set(q.shadow, q.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; } resize(); born = performance.now(); acc = frames = 0; }
function resize() { const w = innerWidth, h = innerHeight, d = renderer.getPixelRatio() * (Q[level].refl || 0.1); renderer.setSize(w, h, false); camera.aspect = w / h; W?.mirror?.size(w * d, h * d); }
addEventListener('resize', () => { resize(); if (W && bike) updateCamera(0, true); });
function tune(avg) { if (lastAvg && avg > lastAvg * 0.94) { level++; locked = true; } else if (avg > 1 / 54 && level > 0) { lastAvg = avg; level--; } else { lastAvg = 0; return; } applyQuality(); }
function draw() { W.mirror?.render(renderer, scene, camera, W.hide); renderer.render(scene, camera); }

/* ---------- start screen ---------- */
const sound = new Sound(S), GROUPS = { district: ['#pd', DISTRICTS.map((d) => ({ id: d.id, name: d.name, sub: d.mood.split('・')[0], c: { central: '#1f6b4f', ytm: '#8a2464', shatin: '#2b6f93' }[d.id] }))], rider: ['#pr', ROSTER.map((r) => ({ id: r.id, name: r.name, sub: r.role, c: r.color, k: r.id === 'ou' || r.id === 'mui' ? '#1d2a33' : '#fff' }))], bike: ['#pb', BIKES.map((b) => ({ id: b.id, name: b.name, sub: b.zh, c: '#23303a' }))] };
for (const [key, [sel, items]] of Object.entries(GROUPS)) {
  const row = $(sel + ' .row'); row.innerHTML = items.map((o) => `<button class="opt" role="radio" data-id="${o.id}" style="--c:${o.c};--k:${o.k || '#fff'}">${thumbs[`${key}-${o.id}`] ? `<img alt="" src="${thumbs[`${key}-${o.id}`]}">` : ''}<b>${o.name}</b><small>${o.sub || ''}</small></button>`).join('');
  row.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (b) pick(key, b.dataset.id); });
  row.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const i = items.findIndex((o) => o.id === S[key]), n = items[(i + d + items.length) % items.length]; pick(key, n.id); row.querySelector(`[data-id="${n.id}"]`).focus(); });
}
function pick(key, id) { if (S[key] === id) return; S[key] = id; marks(); persist(); if (key === 'district') veil(() => { travel(id); world(0); }); else cast(); }
function marks() {
  for (const [key, [sel]] of Object.entries(GROUPS)) $$(sel + ' .opt').forEach((b) => { const on = b.dataset.id === S[key]; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on) { const r = b.parentElement; if (r.scrollWidth > r.clientWidth) r.scrollLeft = b.offsetLeft - r.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2; } });
  const D = district(S.district); $('#sum').textContent = `${riderSpec(S.rider).name}踩 ${bikeSpec(S.bike).name}，去${D.name}。`; $('#pen').textContent = D.en; $('#pzh').textContent = D.name; badges();
}
/** Cover the stage while a district is being built (about a second). */
function veil(fn) { const B = document.body, p = $('#boot p'); p.textContent = `去緊${district(S.district).name}…`; B.classList.add('busy'); B.classList.remove('ready'); setTimeout(() => { fn(); updateCamera(0, true); renderer.compile(scene, camera); draw(); born = performance.now(); B.classList.remove('busy'); B.classList.add('ready'); }, 40); }
function setMenu(on) { S.menu = on; document.body.classList.toggle('menu', on); $('#card').classList.remove('show'); setPaused(false); setSpeed(on ? 14 : +$('#speed').value, on); hud(); if (!on) { document.activeElement?.blur(); bird.nextLook = 0.6; } born = performance.now(); acc = frames = 0; }
$('#go').addEventListener('click', () => { setMenu(false); for (const m of district(S.district).marks) seen[m.id] = false; }); $('#back').addEventListener('click', () => setMenu(true));

/* ---------- controls ---------- */
function setView(v) { S.view = v; if (bird) bird.nextLook = Math.min(bird.nextLook, 0.5); $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === v)); }
function setPaused(p) { S.paused = p; document.body.classList.toggle('paused', p); $('#play').setAttribute('aria-label', p ? '繼續' : '暫停'); $('#play span').textContent = p ? '繼續' : '暫停'; }
function setSpeed(k, quiet) { k = clamp(k, 6, 32); S.target = k / 3.6; if (!quiet) { $('#speed').value = k; $('#spd').textContent = Math.round(k); } }
function toggleSound() { const on = sound.toggle(); $('#snd').setAttribute('aria-pressed', on); $('#snd').setAttribute('aria-label', on ? '關聲' : '開聲'); }
$$('[data-view]').forEach((b) => b.addEventListener('click', () => { setView(b.dataset.view); b.blur(); })); $('#play').addEventListener('click', (e) => { setPaused(!S.paused); e.currentTarget.blur(); }); $('#speed').addEventListener('input', (e) => setSpeed(+e.target.value)); $('#snd').addEventListener('click', (e) => { toggleSound(); e.currentTarget.blur(); });
const order = ['side', 'rear', 'front'];
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || S.menu) return; const c = e.code;
  if (c === 'Space') { e.preventDefault(); if (!e.repeat) setPaused(!S.paused); } else if (c === 'KeyC' && !e.repeat) setView(order[(order.indexOf(S.view) + 1) % 3]); else if (/^Digit[123]$/.test(c)) setView(order[+c[5] - 1]);
  else if (c === 'ArrowUp' || c === 'ArrowDown') { e.preventDefault(); setSpeed(S.target * 3.6 + (c === 'ArrowUp' ? 2 : -2)); } else if (c === 'KeyH' && !e.repeat) document.body.classList.toggle('nohud'); else if (c === 'KeyM' && !e.repeat) toggleSound(); else if (c === 'Escape') setMenu(true);
});
{ const cv = $('#c'); let last = null; cv.addEventListener('pointerdown', (e) => { drag.on = true; last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', (e) => { if (!drag.on) return; drag.tx = clamp(drag.tx + (e.clientX - last[0]) * 0.005, -0.75, 0.75); drag.ty = clamp(drag.ty + (e.clientY - last[1]) * 0.005, -0.9, 1.5); last = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag.on = false; }); }
function hud() {
  const D = district(S.district), list = D.marks.map((m) => ({ m, x: ahead(m) })), here = list.find((o) => Math.abs(o.x) < 12); let n = null; for (const o of list) { const d = o.x > 0 ? o.x : o.x + LOOP; if (!n || d < n.d) n = { ...o, d }; }
  $('#next').innerHTML = here ? `<i>而家經過：</i>${here.m.name}` : `<i>下一個：</i>${n.m.name}，${Math.max(10, Math.round(n.d / 10) * 10)} 米`;
}

/* ---------- loop ---------- */
let prev = 0, hudT = 0, manual = false;
function tick(dt) { if (cardT > 0 && !S.paused && (cardT -= dt) <= 0) $('#card').classList.remove('show'); if ((hudT -= dt) < 0) { hudT = 0.25; hud(); } }
function frame(now) {
  if (manual) return; requestAnimationFrame(frame); const raw = (now - prev) / 1000; prev = now; const dt = clamp(raw, 0, 0.05);
  if (!S.paused) step(dt); updateCamera(dt); draw(); sound.update(W); tick(dt);
  if (!locked && raw < 0.25 && now - born > 1500) { acc += raw; if (++frames === 50) { tune(acc / 50); acc = frames = 0; } }
}
$('#boot p').textContent = '執緊車，等陣…';
setTimeout(() => {
  setView('side'); marks(); S.speed = 14 / 3.6; travel(S.district); cast(); setMenu(opt.get('go') == null); world(0); updateCamera(0, true); hud(); renderer.compile(scene, camera); draw(); document.body.classList.add('ready'); prev = performance.now(); requestAnimationFrame(frame);
  /* 俾 game/tools 影相同測試用 */
  window.PELICAN = { S, VIEWS, THREE, scene, camera, renderer, cam, get W() { return W; }, get bird() { return bird; }, get bike() { return bike; }, get team() { return team; }, fly, setView, setSpeed, setPaused, setMenu, district,
    manual(on = true) { manual = on; if (!on) { prev = performance.now(); requestAnimationFrame(frame); } }, run(sec) { for (let i = 0, n = Math.round(sec * 60); i < n; i++) { step(1 / 60); tick(1 / 60); } },
    set(o) { const go = o.district && o.district !== S.district; Object.assign(S, o); marks(); if (go) travel(S.district); cast(); world(0); }, at(s) { S.dist = s; for (const k in seen) seen[k] = false; world(0); settle(); },
    shot(view, ov = null) { if (view) setView(view); override = ov; updateCamera(0, true); hud(); draw(); draw(); }, stats: () => ({ level, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }) };
}, 30);
