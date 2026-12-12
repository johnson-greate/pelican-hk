// 影樓：淨底近鏡，俾 tools/thumbs.mjs 影選單縮圖，同埋做造型檢查。唔會打包入成品。
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pelican } from './rider/pelican.js';
import { Bike } from './bikes/bike.js';
import { ROSTER, rider as rspec } from '../../characters/roster.js';
import { BIKES, bikeSpec } from './bikes/specs.js';
const canvas = document.querySelector('canvas'), r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60); scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.4;
const sun = new THREE.DirectionalLight('#fff1dc', 2.2); sun.position.set(4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2.6, bottom: -1.5 }); sun.shadow.normalBias = 0.015; sun.target.position.set(0, 1, 0); scene.add(sun, sun.target, new THREE.HemisphereLight('#cfe6ff', '#b49a7c', 0.55));
const floor = new THREE.Mesh(new THREE.CircleGeometry(8, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.25 })); floor.receiveShadow = true; scene.add(floor);
const birds = {}; let cur = [];
window.STUDIO = { ROSTER, BIKES, THREE,
  build(rid, bid) { cur.forEach((o) => scene.remove(o)); cur = []; let bird = null; if (rid) bird = birds[rid] ||= new Pelican(rspec(rid)); const bike = bid ? new Bike(bikeSpec(bid), bird) : null; if (bike) { scene.add(bike.root); cur.push(bike.root); } if (bird) { if (bike) bird.fit(bike); scene.add(bird.root); cur.push(bird.root); } Object.assign(window.STUDIO, { bird, bike }); },
  pose(crank, { look = [0, 0, 0], steer = 0, sec = 1.5, speed = 4.4 } = {}) { const { bird, bike } = this, n = Math.round(sec * 60); for (let i = n; i >= 0; i--) { const c = crank - i / 60 * 4; bike.update(c / bike.gear, c, steer); if (bird) { bird.nextLook = bird.nextBlink = bird.nextGape = 9; bird.lookT.set(...look); bird.update({ dt: 1 / 60, time: 3 - i / 60, crank: c, speed, pedals: bike.pedals, grips: bike.gripPts }); } } },
  shot({ p, t, f = 30, w = 800, h = 800, bg = null }) { r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = f; cam.position.fromArray(p); cam.lookAt(...t); cam.updateProjectionMatrix(); scene.background = bg ? new THREE.Color(bg) : null; floor.visible = !!bg; r.render(scene, cam); return canvas.toDataURL('image/png'); },
};
