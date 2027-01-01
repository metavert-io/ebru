// How hard a tool is pressed, 0 to 1, and what comes of it. .5 is the hand of the six patterns, so a piece made without pressure is what it always was.
// All of it is chosen, by eye: pressing a needle deeper sets more of the bath moving, but how much more was not measured.
const mix = (a, b, u) => a + (b - a) * u;
export const EVEN = .5, kept = p => Math.round(Math.max(0, Math.min(1, p)) * 254) / 254;      // (as a link holds it: one byte)
// the needle: how far to the sides it carries the film (3 to 18 mm), and how much of its own way the colour beside it goes along
export const nearOf = p => .0075 * 2.4 ** (2 * p - 1), dragOf = p => Math.min(1, .82 + .36 * p);
// the comb: how far it carries the film, in steps of 7.5 mm (15 to 75 mm)
export const STEP = .0075, stepsOf = p => Math.round(2 + 8 * p);
// the brush: drops a shake, their size, how far they scatter; and a single drop's size
export const shakeOf = p => { const k = 2 * p - 1; return { n: Math.round(7 * 1.8 ** k), size: 1.2 ** k, wide: .042 * 1.25 ** k }; }, dropOf = p => 1.6 ** (2 * p - 1);
export const deepOf = (p, comb) => (comb ? -.003 : -.006) * (.4 + 1.2 * p);
// A short piece of the needle's way. A light hand drags the film only part of the way: the same piece, shortened about its middle.
export function pieces(x0, y0, x1, y1, p) { const near = nearOf(p), k = dragOf(p), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.min(.005, near * .67))), out = []; for (let i = 0; i < n; i++) { const a = (i + (1 - k) / 2) / n, b = (i + (1 + k) / 2) / n; out.push({ u0: i / n, u1: (i + 1) / n, x: mix(x0, x1, a), y: mix(y0, y1, a), x1: mix(x0, x1, b), y1: mix(y0, y1, b), near }); } return out; }
// A pass of the comb pressed harder here and lighter there: passes laid over each other, each as long as the hand was at least so heavy. (They all slide the film along the same lines, so what they do adds up.) steps: for each piece of the way.
export function passes(steps, from = 0, to = steps.length, sunk = 0, out = []) { if (from >= to) return out; const low = Math.min(...steps.slice(from, to)); if (low > sunk) out.push({ from, to, steps: low - sunk }); for (let i = from; i < to;) { if (steps[i] === low) { i++; continue; } let j = i; while (j < to && steps[j] > low) j++; passes(steps, i, j, low, out); i = j; } return out; }
// What a pen says, as the same 0 to 1: most hands write at about a third of a pen's range, and that should be the middle (chosen). `firm`: the slider, which shifts it.
export const fromPen = (raw, firm) => Math.max(0, Math.min(1, raw ** .6 + firm - EVEN));
