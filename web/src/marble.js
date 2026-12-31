// What every part of the page shares: the tray, the colours, and Daedala's names for what is done to the bath.
import { MARBLE } from 'daedala/solvers/marbling';
export const TRAY = { w: .50, h: .35, deep: .05 };           // (Ayduz, muslimheritage.com: 35 by 50 cm, 5 to 6 cm deep)
export const MOST = 4096, LAYERS = 97, CALM = 5;             // entries in the list; shakes of the brush a sitting; seconds after which the film is taken as at rest (chosen)
export const FILM = { tray: { w: TRAY.w, h: TRAY.h }, nx: 512, ny: 358, layers: LAYERS, k: 6e-4, calm: CALM, land: .42, least: .0022 }; // (k and land: chosen, by eye)
export const { line: LINE, stroke: STROKE, tap: TAP, comb: COMB, lift: LIFT } = MARBLE;
export const COLOURS = ['Lampblack', 'Indigo', 'Brick red', 'Ochre', 'White', 'Gall', 'Green', 'Slate', 'Pale stone'];
export function random(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }
