// 由鏡頭望過去，每隻腳同佢塊踏板露出幾多（0–1）。量度啱但俾車架遮住，睇落一樣似懸空，所以影相同測試都用呢個數。
// 喺頁面入面行：page.evaluate(feet, { eye:[x,y,z] })；eye 唔俾就用而家個鏡頭。
export function feet({ eye } = {}) {
  const G = PELICAN, T = G.THREE, o = new T.Vector3(), p = new T.Vector3(), d = new T.Vector3(), ray = new T.Raycaster(); G.team.updateMatrixWorld(true); eye ? o.fromArray(eye) : o.copy(G.camera.position); ray.camera = G.camera;
  const bike = []; G.bike.root.traverse((m) => { if (m.isMesh && !m.material.transparent) bike.push(m); }); const legs = G.bird.legs.flatMap((l) => [l.thigh, l.shin, l.foot]), all = [...bike, ...legs];
  return G.bird.legs.map((l, i) => [l.foot, G.bike.pedals[i].m].map((m) => { const a = m.geometry.attributes.position, step = Math.max(1, Math.floor(a.count / 70)); let seen = 0, n = 0;
    for (let k = 0; k < a.count; k += step) { p.fromBufferAttribute(a, k).applyMatrix4(m.matrixWorld); const far = p.distanceTo(o); ray.set(o, d.copy(p).sub(o).normalize()); const own = ray.intersectObject(m, false)[0]; if (own && own.distance < far - 0.004) continue; n++; const hit = ray.intersectObjects(all.filter((q) => q !== m), false)[0]; if (!hit || hit.distance > far - 0.003) seen++; }
    return +(seen / Math.max(1, n)).toFixed(2); }));                                   // [[right foot, right pedal], [left foot, left pedal]]
}
