// 合成音效，預設靜音：風聲、鏈條聲，加上每區一種環境聲（電車叮叮、夜市人聲、河邊雀鳥）。
export class Sound {
  constructor(S) { this.S = S; this.on = false; this.next = this.amb = 0; this.tramX = 99; }
  toggle() {
    if (!this.A) { const A = this.A = new (window.AudioContext || window.webkitAudioContext)(), out = this.out = A.createGain(); out.gain.value = 0; out.connect(A.destination); const n = this.n = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const mk = (type, f, q) => { const s = A.createBufferSource(); s.buffer = n; s.loop = true; const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(0, Math.random()); return { b, g }; }; this.wind = mk('lowpass', 420, 0.5); this.crowd = mk('bandpass', 480, 1.2); }
    this.on = !this.on; this.A.resume(); this.out.gain.setTargetAtTime(this.on ? 0.5 : 0, this.A.currentTime, 0.15); return this.on;
  }
  tone(f, t, len, vol, type = 'sine', to = f) { const { A } = this, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0003, t + len); o.connect(g).connect(this.out); o.start(t); o.stop(t + len + 0.02); }
  ding(t) { for (const d of [0, 0.24]) { this.tone(1480, t + d, 0.7, 0.09); this.tone(2960, t + d, 0.35, 0.035); } }
  stamp() { if (!this.on) return; const t = this.A.currentTime; this.tone(784, t, 0.25, 0.09, 'triangle'); this.tone(1175, t + 0.12, 0.4, 0.09, 'triangle'); }
  update(W) {
    if (!this.on) return; const { A, S } = this, t = A.currentTime, v = S.paused ? 0 : S.speed; this.wind.g.gain.setTargetAtTime(0.02 + v * 0.024, t, 0.2); this.wind.b.frequency.setTargetAtTime(240 + v * 75, t, 0.2); this.crowd.g.gain.setTargetAtTime(W.id === 'ytm' ? 0.05 + 0.02 * Math.sin(t * 2.1) : 0, t, 0.3); if (S.paused) return;
    if (v > 0.5 && t > this.next) { this.next = t + 0.62 / v; const s = A.createBufferSource(), b = A.createBiquadFilter(), e = A.createGain(); s.buffer = this.n; b.type = 'bandpass'; b.frequency.value = 3100; b.Q.value = 6; e.gain.setValueAtTime(0.07, t); e.gain.exponentialRampToValueAtTime(0.0005, t + 0.03); s.connect(b).connect(e).connect(this.out); s.start(t, Math.random()); s.stop(t + 0.04); }
    if (W.id === 'central' && W.traffic) { const x = W.traffic.lanes[0].cars[0].o.position.x; if (this.tramX < -9 && x >= -9) this.ding(t); this.tramX = x; }
    if (W.id === 'shatin' && t > this.amb) { this.amb = t + 1.6 + Math.random() * 4; const f = 2400 + Math.random() * 1200; for (let i = 0; i < 3; i++) this.tone(f, t + i * 0.13, 0.09, 0.02, 'sine', f * 1.25); }
  }
}
