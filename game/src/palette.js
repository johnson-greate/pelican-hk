// 調色盤：套色、代碼、身份識別色提示。null = 原色。
import { ROSTER, rider } from '../../characters/roster.js';
export const PARTS = ['frame', 'accent', 'hat', 'wrap'], TONE = { auto: 'O', dawn: 'A', dusk: 'D', night: 'N' };
export const blank = () => ({ tone: 'auto', frame: null, accent: null, hat: null, wrap: null });
// Ready-made sets dress the bike and the light only, so every rider keeps their own signature colours.
export const PRESETS = {
  own: {}, coast: { frame: '#e8dcc0', accent: '#1c8fa6' }, mint: { frame: '#8fcdb6', accent: '#fbf3e1', tone: 'dawn' }, sunset: { frame: '#e2683c', accent: '#f6d48a', tone: 'dusk' }, neon: { frame: '#3b2a78', accent: '#ff5fa8', tone: 'night' }, tea: { frame: '#b98256', accent: '#f4e4c4' },
};
const hex = (c) => typeof c === 'string' && /^#?[0-9a-f]{6}$/i.test(c) ? '#' + c.replace('#', '').toLowerCase() : null;
/** Accepts anything, returns a palette that is safe to use. */
export const clean = (p = {}) => ({ tone: p && TONE[p.tone] ? p.tone : 'auto', ...Object.fromEntries(PARTS.map((k) => [k, hex(p?.[k])])) });
export const encode = (p) => ['HK1', TONE[p.tone], ...PARTS.map((k) => p[k] ? p[k].slice(1).toUpperCase() : '0')].join('-');
export function decode(text) {
  const m = /HK1-([OADN])-([0-9a-f]{6}|0)-([0-9a-f]{6}|0)-([0-9a-f]{6}|0)-([0-9a-f]{6}|0)(?![0-9a-f])/i.exec(String(text)); if (!m) return null;
  return clean({ tone: Object.keys(TONE).find((k) => TONE[k] === m[1].toUpperCase()), ...Object.fromEntries(PARTS.map((k, i) => [k, m[i + 2]])) });
}
const lab = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }), f = (t) => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
export const distance = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(...p.map((v, i) => v - q[i])); };
/** Accessories a friend would recognise the rider by: name of each one (see i18n parts), null when it is not a signature piece. */
export const PIECE = { tong: ['cap', 'scarf'], ou: ['kerchief', 'strap'], mui: ['helmet', 'chin'], suk: ['flatcap', 'towel'], george: ['cap', 'scarf'] };
const SIGN = new Set(['cap', 'scarf', 'kerchief', 'helmet', 'flatcap']);
/** The first signature piece that has drifted too far, with whoever it now looks like. */
export function drift(pal, id) {
  const spec = rider(id);
  for (const [i, k] of ['hat', 'wrap'].entries()) { const piece = PIECE[id][i]; if (!pal[k] || !SIGN.has(piece)) continue; const d = distance(pal[k], spec.tint[k]); if (d < 34) continue; const other = ROSTER.find((r) => r.id !== id && distance(pal[k], r.tint.hat) < Math.min(26, d)); return { key: k, piece, other: other?.id || null }; }
  return null;
}
