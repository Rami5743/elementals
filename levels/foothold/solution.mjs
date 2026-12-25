// Foothold: solution scripts. `node kit.mjs check foothold`.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, climbOnto, drop, go, gone, jump, until, wait } from '../../kit.mjs';

export const UP = 15 * TILE;        // feet on the upstairs floor
export const BANK = 18 * TILE;      // feet on the bank
export const POCKET = 19 * TILE;    // feet in Water's pocket (and in the lava trough)
export const LAVA = 19 * TILE;      // feet in the lava trough

/** Walk to tile x, hopping whenever a wall or a notch edge stops the walk. */
export function* bound(c, x, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0, lastX = c.me.x, still = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    still = Math.abs(c.me.x - lastX) < 0.5 ? still + 1 : 0;
    lastX = c.me.x;
    if (c.me.grounded === 1 && still > 2 && h <= 0) h = 14;
    const dir = Math.abs(d) < 6 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    yield dir | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** From standing on a partner or the crate under a hole: jump straight up and land upstairs. */
export function* climbHole(c, hx = Math.floor(c.cx / TILE)) {
  const goal = hx * TILE + TILE / 2;
  for (let t = 0; t < 140; t++) {
    if (t > 30 && c.me.grounded === 1) break;
    const d = goal - c.cx;
    yield (t < 30 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
  }
  if (c.bottom > UP + 40) throw new Error(`${c.me.element} did not get up the hole (bottom ${c.bottom})`);
}

/** Step off the bank onto a partner's head: they stand in their own liquid, two pixels below the bank. */
export function* stepOnto(c, who, hx) {
  const goal = hx * TILE + TILE / 2;
  let ok = 0;
  for (let t = 0; t < 400; t++) {
    const f = c.player(who);
    const on = c.me.grounded === 1 && c.bottom === f.y;
    const d = goal - c.cx;
    ok = on && Math.abs(d) <= 2 && Math.abs(c.me.vx ?? 0) < 0.1 ? ok + 1 : 0;
    if (ok >= 6) return;
    yield Math.abs(d) <= 1.5 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not step onto ${who} under the hole at ${hx}`);
}

/** Drop down the one-way hole under your feet into your own liquid. */
export function* dropDown(c, floor = POCKET) {
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'standing in the notch');
  yield* go(c, Math.floor(c.cx / TILE), { tol: 2, noHop: true });
  yield* wait(c, 4);
  yield* until(c, () => c.bottom > UP + 40, IN_DOWN, 60, 'dropping through the hole');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === floor, 0, 120, 'landing below');
}

const inLava = (c, who, x) => { const p = c.player(who); return p.grounded === 1 && p.y + 30 === LAVA && Math.abs(p.x + 11 - (x * TILE + 16)) < 12; };

/** Out of a sunk pocket onto the bank beside it. */
export function* climbOut(c, dir) {
  const x0 = Math.floor(c.cx / TILE);
  yield* jump(c, dir, { hold: 14, steerUntil: x0 + dir * 0.9 });
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing on the bank');
  if (c.bottom !== BANK) throw new Error(`${c.me.element} did not get out of the pocket (bottom ${c.bottom})`);
}

export const HW = 1, HL = 4, HA = 7, HB = 10, KEY = 2;

/** Water: up the lava hole on Fire's head, douse the flames, back down her own hole as his ladder. */
export function* waterFirstTrip(c) {
  yield* until(c, () => inLava(c, 'fire', HL), 0, 900, 'Fire to stand in his pocket');
  yield* stepOnto(c, 'fire', HL);
  yield* climbHole(c, HL);
  yield* bound(c, 10);
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 900, 'the flames to go out');
  yield* bound(c, HW);
  yield* dropDown(c);
}

/** Water: up the lava hole again, and onto the key that opens the curb in the trough. */
export function* waterSecondTrip(c) {
  yield* until(c, () => c.ent('torch').s.on === 1 && inLava(c, 'fire', HL), 0, 3000, 'Fire to come back down');
  yield* climbOut(c, 1);
  yield* stepOnto(c, 'fire', HL);
  yield* climbHole(c, HL);
  yield* bound(c, KEY);
  yield* until(c, () => c.player('fire').y + 30 <= UP + 40, 0, 1500, 'Fire to come up the far hole');
  yield* bound(c, 6);
}

/** Fire: ladder for Water in his pocket, then up the water hole on her head. */
export function* fireFirstTrip(c) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === POCKET, IN_LEFT, 120, 'stepping into his pocket');
  yield* go(c, HL, { tol: 2, noHop: true });
  yield* until(c, () => { const w = c.player('water'); return w.grounded === 1 && w.y + 30 === POCKET && w.x < 2 * TILE; }, 0, 3000, 'Water to drop into her pocket');
  yield* climbOut(c, -1);
  yield* go(c, 2, { noHop: true });
  yield* stepOnto(c, 'water', HW);
  yield* climbHole(c, HW);
}

/** Fire: light the torch, come back down the lava hole as Water's ladder. */
export function* fireTorch(c) {
  yield* bound(c, 14);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 300, 'the torch');
  yield* bound(c, HL);
  yield* dropDown(c);
}

/** Fire: into the trough, the crate to the far hole, and up it. */
export function* fireCrate(c) {
  yield* until(c, () => c.ent('curb').s.open >= 30, 0, 3000, 'Water to open the curb');
  yield* climbOut(c, 1);
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'stepping off the bank');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === POCKET, 0, 120, 'landing in the trough');
  yield* until(c, () => c.ent('crate').s.x >= HB * TILE, IN_RIGHT, 600, 'pushing the crate to the far hole');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.ent('crate').s.y, IN_RIGHT | IN_JUMP, 60, 'hopping onto the crate');
  yield* wait(c, 6);
  yield* go(c, HB, { tol: 2, noHop: true });
  yield* wait(c, 6);
  yield* climbHole(c, HB);
  yield* bound(c, 11);
}

const water = function* (c) { yield* waterFirstTrip(c); yield* waterSecondTrip(c); };
const fire = function* (c) { yield* fireFirstTrip(c); yield* fireTorch(c); yield* fireCrate(c); };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'water'], scripts: { fire, water }, shortcuts: [] },
  ],
  roles: {
    'fire,water': {
      fire: 'Stands in his lava as Water\'s ladder (twice), lights the torch upstairs, and is the only one who can fetch the crate through the lava for his own last climb.',
      water: 'Puts out the flames upstairs, drops back down her own hole into her pocket as Fire\'s ladder, then climbs his head again.',
    },
  },
};
