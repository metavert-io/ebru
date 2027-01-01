// The sitting, as a master works it: five colours thrown on in turn (battal), a needle drawn up and down through them (gelgit), then nests wound into that
// (bulbul yuvasi). Everything follows from the time alone, so the film and the page show the same thing.
import { TRAY, LINE, STROKE, TAP, COMB, random } from './marble.js';
const HIGH = .15, FALL = Math.sqrt(2 * HIGH / 9.81);        // how far a drop falls, and for how long
// colour, taps, drops a tap, middle radius once open (m), how far a tap throws (m): (chosen, by eye against battal papers)
export const COATS = [[0, 12, 8, .0185, .066], [1, 12, 8, .0155, .066], [2, 12, 8, .0128, .066], [3, 12, 7, .0105, .066], [4, 12, 11, .0058, .070]];
export function tap(rnd, x, y, colour, n, r, wide) { const out = []; for (let i = 0; i < n; i++) { const a = rnd() * 6.2832, d = wide * Math.sqrt(rnd()), g = Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd()); const px = x + d * Math.cos(a), py = y + d * Math.sin(a) * .85; if (Math.abs(px) < TRAY.w / 2 - .003 && Math.abs(py) < TRAY.h / 2 - .003) out.push({ x: px, y: py, r: r * Math.exp(.42 * g - .05), colour, late: rnd() * .05, seed: rnd() }); } return out; }
export function score(seed = 11, colours = [0, 1, 2, 3, 4]) {
  const rnd = random(seed), ops = [], keys = [], waves = [], falls = [], marks = {}; let t = 1.2; marks.battal = 0;
  for (const [which, taps, n, r, wide] of COATS) { const colour = colours[which]; let k = 0; const cols = 4, order = []; for (let j = 0; j < taps / cols; j++) for (let i = 0; i < cols; i++) order.push([j % 2 ? cols - 1 - i : i, j]);
    keys.push({ t: t - .75, tool: 1, colour, x: -TRAY.w * .62, y: .02, z: .22, }); 
    for (const [i, j] of order.slice(0, taps)) { const x = (cols > 1 ? i / (cols - 1) - .5 : 0) * TRAY.w * .80 + (rnd() - .5) * .03, y = (j - 1) * TRAY.h * .32 + (rnd() - .5) * .03; keys.push({ t, tool: 1, colour, x, y, z: HIGH, tap: true });
      const drops = tap(rnd, x, y, colour, n, r, wide); for (const d of drops) falls.push({ ...d, from: t, land: t + FALL, x0: x + (d.x - x) * .12, y0: y + (d.y - y) * .12 }); ops.push({ kind: TAP, at: t + FALL, drops });
      waves.push({ x, y, t: t + FALL, high: .012 }); t += .33 + rnd() * .08; k++; }
    keys.push({ t: t + .1, tool: 1, colour, x: TRAY.w * .60, y: .03, z: .24 }); t += 1.05; }
  ops.sort((a, b) => a.at - b.at); t += 1.6; marks.gelgit = t - .8;
  const lines = 13, lean = .010; keys.push({ t: t - .9, tool: 2, x: -TRAY.w * .5, y: -TRAY.h * .6, z: .12 });
  for (let i = 0; i < lines; i++) { const x = (i / (lines - 1) - .5) * (TRAY.w - .034) + (rnd() - .5) * .004, down = i % 2 ? -1 : 1, y0 = -down * (TRAY.h / 2 - .012), long = TRAY.h - .024, dur = 1.0 + rnd() * .18; if (!i) keys.push({ t: t - .05, tool: 2, x, y: y0, z: .02 });
    keys.push({ t: t + .10, tool: 2, x, y: y0, z: -.006, start: true }); ops.push({ kind: LINE, at: t + .12, till: t + .12 + dur, x, y: y0, dx: (rnd() - .5) * lean, dy: down, long, far: .062 * (.9 + .2 * rnd()), near: .0085 }); keys.push({ t: t + .12 + dur, tool: 2, x, y: y0 + down * long, z: -.006, line: true }); t += dur + .34; }
  keys.push({ t: t + .1, tool: 2, x: TRAY.w * .5, y: 0, z: .07 }); t += .7; marks.nests = t - .5;
  const spots = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) spots.push([((j % 2 ? 3 - i : i) - 1.5) * .114 + (j % 2 ? .012 : -.012), (j - 1) * .108]);
  for (const [cx, cy] of spots) { const R = .043, turns = 2.6, a0 = rnd() * 6.28, dur = 1.75, N = 66, pts = []; for (let i = 0; i <= N; i++) { const s = i / N, r = R * (1 - .93 * s), a = a0 + turns * 6.2832 * (1 - (1 - s) ** 1.0); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    const far = [0]; for (let i = 1; i <= N; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const time = d => dur * (d / far[N]) ** .86; keys.push({ t: t - .22, tool: 2, x: pts[0][0], y: pts[0][1], z: .022 }, { t, tool: 2, x: pts[0][0], y: pts[0][1], z: -.006 });
    for (let i = 1; i <= N; i++) { ops.push({ kind: STROKE, at: t + time(far[i - 1]), till: t + time(far[i]), x: pts[i - 1][0], y: pts[i - 1][1], x1: pts[i][0], y1: pts[i][1], near: .0075 }); keys.push({ t: t + time(far[i]), tool: 2, x: pts[i][0], y: pts[i][1], z: -.006, line: true, straight: true }); } t += dur; keys.push({ t: t + .2, tool: 2, x: pts[N][0], y: pts[N][1], z: .03 }); t += .62; }
  keys.push({ t: t + .6, tool: 2, x: TRAY.w * .75, y: .1, z: .22 }); marks.done = t + .6; return { ops, keys, waves, falls, marks, length: t + 7 };
}
const ease = u => u * u * u * (10 + u * (6 * u - 15)), hand = u => .35 * u + .65 * ease(u); // a hand sets off and stops softly, and is never quite even
export const put = (m, tap, layer, land) => m.tap(tap, layer, land);
export function lay(m, S, t, land) { m.clear(); let live = false, n = 0; for (const o of S.ops) { if (o.at >= t) break; if (o.kind === TAP) { put(m, o, n++, land); } else if (o.kind === LINE) { const u = Math.min(1, (t - o.at) / (o.till - o.at)); if (u < 1) live = true; m.line(o.x, o.y, o.dx, o.dy, o.long * hand(u), o.far, o.near); } else if (o.kind === COMB) { const u = Math.min(1, (t - o.at) / (o.till - o.at)); if (u < 1) live = true; m.comb(o.x, o.y, o.dx, o.dy, o.done ? Math.min(o.long, o.done(t)) : o.long * hand(u), o.far, o.gap); } else { const u = Math.min(1, (t - o.at) / (o.till - o.at)); if (u < 1) live = true; m.stroke(o.x, o.y, o.x + (o.x1 - o.x) * u, o.y + (o.y1 - o.y) * u, o.near); } } return live; }
export function toolAt(S, t) { const K = S.keys; let i = K.findIndex(k => k.t > t); if (i <= 0) return null; const a = K[i - 1], b = K[i]; if (a.tool !== b.tool || (a.tool === 1 && a.colour !== b.colour)) return null; const w = (t - a.t) / (b.t - a.t), u = b.straight ? w : b.line ? hand(w) : ease(w), lift = b.line || a.tap && b.tap ? 0 : 0; let z = a.z + (b.z - a.z) * u + lift;
  if (a.tool === 1) for (const k of [a, b]) if (k.tap) { const s = t - k.t; z += -.016 * Math.exp(-((s + .035) ** 2) / .0011) + .007 * Math.exp(-((s - .05) ** 2) / .0016); } // the tap that shakes the colour off
  const sway = (f, p) => Math.sin(t * f + p) * .6 + Math.sin(t * f * 1.73 + p * 2.1) * .4; const still = a.z < 0 && b.z < 0 ? 0 : 1; return { tool: a.tool, colour: a.colour ?? 0, x: a.x + (b.x - a.x) * u + still * .0012 * sway(2.3, 0), y: a.y + (b.y - a.y) * u + still * .0012 * sway(1.9, 1), z: z + still * .0012 * sway(2.7, 2), lean: [.42 + .05 * sway(1.1, 3), .55 + .05 * sway(.9, 4)] }; }
export { FALL, HIGH };
