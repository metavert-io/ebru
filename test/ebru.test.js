// What can be known without a graphics card: the paper moves as paper can, every sitting fits the film and stays in the tray, and a link holds the whole piece.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMarbleList } from 'daedala/solvers/marbling';
import { TRAY, FILM, MOST, LAYERS, TAP, STROKE, LINE, COMB } from '../web/src/marble.js';
import { PIECES } from '../web/src/pieces.js';
import { lay, toolAt } from '../web/src/score.js';
import { sheetAt, place, withPaper, SHEET, LENGTH, FLOOR, RIM, WALL } from '../web/src/sheet.js';
import { nearOf, dragOf, passes, pieces, stepsOf, STEP } from '../web/src/press.js';
import { opsOf, SHAKE, NEEDLE, RAKE, DRIP, PAPER, replay, toLink, fromLink } from '../web/src/own.js';

test('the paper never jumps, never stretches, and never goes through the bath, the tray or the table', () => {
  const n = 17, Q = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) Q.push([(i / (n - 1) - .5) * SHEET.w, (j / (n - 1) - .5) * SHEET.h]);
  let fast = 0, long = 0, deep = 0, before = null; const dt = 1 / 240;
  for (let t = dt; t < LENGTH; t += dt) { const P = sheetAt(t), at = Q.map(q => place(P, q)); if (before) at.forEach((p, i) => { fast = Math.max(fast, Math.hypot(...p.map((x, k) => x - before[i][k])) / dt); }); before = at;
    at.forEach((p, i) => { const ax = Math.abs(p[0]), az = Math.abs(p[2]), inside = ax < TRAY.w / 2 && az < TRAY.h / 2, outside = ax > TRAY.w / 2 + WALL || az > TRAY.h / 2 + WALL; deep = Math.max(deep, (inside ? 0 : outside ? FLOOR : RIM) - p[1]); for (const k of [i + 1, i + n]) if (k < at.length && (k !== i + 1 || k % n)) long = Math.max(long, Math.hypot(...p.map((x, c) => x - at[k][c])) / Math.hypot(Q[k][0] - Q[i][0], Q[k][1] - Q[i][1]) - 1); }); }
  assert.ok(fast < 2, `its fastest point: ${fast} m/s`); assert.ok(long < 1e-9, `stretched by ${long}`); assert.ok(deep <= 1e-6, `${deep} m into something`);
});

for (const [k, [name, make]] of Object.entries(PIECES)) test(`${name}: it fits the film, everything lands in the tray, and it is the same each time`, () => {
  const S = withPaper(make()), taps = S.ops.filter(o => o.kind === TAP), W = TRAY.w / 2, H = TRAY.h / 2; assert.ok(taps.length <= LAYERS, `${taps.length} shakes`); S.ops.forEach((o, i) => { if (i) assert.ok(o.at >= S.ops[i - 1].at || o.kind !== TAP, 'in order of time'); });
  for (const o of S.ops) { if (o.kind === TAP) for (const d of o.drops) assert.ok(Math.abs(d.x) < W && Math.abs(d.y) < H && d.r > 0, `${k}: a drop at ${d.x}, ${d.y}`); if (o.kind === STROKE) assert.ok(Math.abs(o.x1) < W && Math.abs(o.y1) < H, `${k}: the needle at ${o.x1}, ${o.y1}`); if (o.kind === LINE || o.kind === COMB) assert.ok(Math.abs(o.x + o.dx * o.long) < W && Math.abs(o.y + o.dy * o.long) < H); }
  const m = createMarbleList({ tray: FILM.tray, most: MOST }); lay(m, S, S.length, d => d.r * .42); const all = S.ops.reduce((s, o) => s + (o.kind === TAP ? o.drops.length + 1 + (o.lift ? 1 : 0) : 1), 0); assert.equal(m.count, all, 'nothing is left out for want of room'); assert.deepEqual(withPaper(make()).ops, S.ops);
  for (let t = 0; t < S.length; t += .05) { const T = toolAt(S, t); if (T) assert.ok([T.x, T.y, T.z].every(Number.isFinite)); }
});

test('a link holds the whole piece, and what is cut short or made up is refused', async () => {
  const deeds = [{ k: SHAKE, t: .5, colour: 2, at: [.05, -.1], seed: 1234 }, { k: DRIP, t: 1.2, colour: 6, at: [0, 0], seed: 9, r: 300 }, { k: NEEDLE, t: 2, path: [[0, -.1, 0], [.2, -.05, .02], [.5, .1, .01]] }, { k: RAKE, t: 3, path: [[0, -.2, 0], [1, .2, 0]] }, { k: PAPER, t: 6 }], link = await toLink(deeds), back = await fromLink(link);
  assert.equal(back.length, 5); assert.match(link, /^[A-Za-z0-9_-]+$/); back.forEach((e, i) => { const w = deeds[i]; assert.equal(e.k, w.k); assert.ok(Math.abs(e.t - w.t) < .02); if (w.at) assert.ok(e.colour === w.colour && e.seed === w.seed && e.at.every((v, j) => Math.abs(v - w.at[j]) < 1e-4)); if (w.path) e.path.forEach((p, j) => p.forEach((v, c) => assert.ok(Math.abs(v - w.path[j][c]) < 1e-4))); });
  assert.deepEqual(await toLink(back), link); assert.ok(replay(back).sheet > 0); await assert.rejects(fromLink(link.slice(0, link.length >> 1))); await assert.rejects(fromLink('AAAA'));
});

test('pressure: the middle is the hand it always was, harder pulls wider, and a link keeps it', async () => {
  assert.equal(nearOf(.5), .0075); assert.equal(dragOf(.5), 1); assert.equal(stepsOf(.5) * STEP, .045); for (let p = 0; p < 1; p += .05) assert.ok(nearOf(p + .05) > nearOf(p) && dragOf(p + .05) >= dragOf(p) && stepsOf(p + .05) >= stepsOf(p));
  const path = [[0, -.2, 0], [.3, -.08, .01], [.6, .05, .02], [1, .2, 0]], hard = [.1, .9, .6, .3].map(p => Math.round(p * 254) / 254), plain = k => opsOf({ k, t: 1, path }), even = k => opsOf({ k, t: 1, path: path.map(q => [...q, .5]) }), bare = o => o.map(({ done, ...q }) => q);
  for (const k of [NEEDLE, RAKE]) assert.deepEqual(bare(plain(k)), bare(even(k))); assert.equal(plain(RAKE).length, 1);
  // laid over each other, the comb's passes come to as much as was pressed, everywhere
  const steps = [3, 5, 5, 8, 2, 4, 4, 9, 9, 2, 6], sum = steps.map(() => 0); for (const q of passes(steps)) for (let i = q.from; i < q.to; i++) sum[i] += q.steps; assert.deepEqual(sum, steps);
  const light = pieces(0, 0, .01, 0, 0), all = light.reduce((s, o) => s + o.x1 - o.x, 0); assert.ok(Math.abs(all - .01 * dragOf(0)) < 1e-9, `${all}`);
  const deeds = [{ k: SHAKE, t: .5, colour: 2, at: [.05, -.1], seed: 1234, press: hard[1] }, { k: NEEDLE, t: 2, path: path.map((q, i) => [...q, hard[i]]) }, { k: RAKE, t: 4, path: path.map((q, i) => [q[0], q[1], 0, hard[3 - i]]) }], link = await toLink(deeds), back = await fromLink(link);
  assert.equal(back[0].press, hard[1]); back.slice(1).forEach((e, i) => e.path.forEach((q, j) => assert.equal(q[3], deeds[i + 1].path[j][3]))); assert.equal(await toLink(back), link); await assert.rejects(fromLink(link.slice(0, link.length >> 1)));
  const R = replay(back), m = createMarbleList({ tray: FILM.tray, most: MOST }); for (let t = 0; t < R.length; t += .1) lay(m, R, t, d => d.r); assert.equal(m.count, back.flatMap(opsOf).reduce((s, o) => s + (o.kind === TAP ? o.drops.length + 1 : 1), 0));
});
