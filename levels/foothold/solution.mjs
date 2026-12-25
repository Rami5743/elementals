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
  const goal = hx * TILE + TILE / 2, from = c.bottom;
  for (let t = 0; t < 140; t++) {
    if (t > 30 && c.me.grounded === 1) break;
    const d = goal - c.cx;
    yield (t < 30 ? IN_JUMP : 0) | (Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT);
  }
  if (c.bottom > from - 60) throw new Error(`${c.me.element} did not get up the hole (bottom ${c.bottom})`);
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
  if (c.bottom !== BANK && c.bottom !== UP) throw new Error(`${c.me.element} did not get out of the pocket (bottom ${c.bottom})`);
}

export const HW = 1, HL = 4, HA = 7, HU = 16;
export const UPPOCKET = 16 * TILE;  // feet in Fire's pocket upstairs
const inUpPocket = (c) => { const p = c.player('fire'); return p.grounded === 1 && p.y + 30 === UPPOCKET && Math.abs(p.x + 11 - (HU * TILE + 16)) < 12; };

/** Step down into the one-tile pocket at column px, centred so as not to catch the far edge. */
export function* intoPocket(c, px, floor) {
  const goal = px * TILE + TILE / 2;
  for (let t = 0; t < 200; t++) {
    if (c.me.grounded === 1 && c.bottom === floor && Math.abs(goal - c.cx) < 4) return;
    const d = goal - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not get into the pocket at ${px}`);
}

/** Walk onto the crate floating under a hole (its top is two pixels below the bank) and line up under it. */
export function* stepOntoCrate(c, hx) {
  const goal = hx * TILE + TILE / 2;
  let ok = 0;
  for (let t = 0; t < 400; t++) {
    const on = c.me.grounded === 1 && c.bottom === c.ent('crate').s.y;
    const d = goal - c.cx;
    ok = on && Math.abs(d) <= 2 && Math.abs(c.me.vx ?? 0) < 0.1 ? ok + 1 : 0;
    if (ok >= 6) return;
    yield Math.abs(d) <= 1.5 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not get onto the crate under ${hx}`);
}

/** Hop onto the crate from the lava beside it (the roof is two tiles up: a short hop is enough). */
export function* hopOntoCrate(c, dir) {
  yield* until(c, () => c.me.grounded === 1 && c.bottom === c.ent('crate').s.y, (dir > 0 ? IN_RIGHT : IN_LEFT) | IN_JUMP, 60, 'hopping onto the crate');
  yield* wait(c, 4);
}

const fireUp = (c) => { const f = c.player('fire'); return f.grounded === 1 && f.y + 30 <= UP + 32; };

/** Fire: down his own hole from upstairs; he lands in his pocket as Water's ladder. */
export function* fireDownFirst(c) {
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'standing');
  yield* until(c, () => c.me.grounded === 0, IN_LEFT, 120, 'stepping into his pocket');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === POCKET, 0, 120, 'landing in his pocket');
  yield* go(c, HL, { tol: 2, noHop: true });
}

/** Water: up the lava hole on Fire's head, douse the flames, back down her own hole as his ladder. */
export function* waterFirstTrip(c) {
  yield* until(c, () => inLava(c, 'fire', HL), 0, 900, 'Fire to stand in his pocket');
  yield* stepOnto(c, 'fire', HL);
  yield* climbHole(c, HL);
  yield* bound(c, 10);
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 900, 'the flames to go out');
  yield* bound(c, HW);
  yield* dropDown(c);                                     // into her pocket: on the key, the curb opens
}

/** Fire: up the water hole on her head, light the torch, down his own hole again. */
export function* fireTorch(c) {
  yield* until(c, () => { const w = c.player('water'); return w.grounded === 1 && w.y + 30 === POCKET && w.x < 2 * TILE; }, 0, 3000, 'Water to drop into her pocket');
  yield* climbOut(c, -1);
  yield* go(c, 2, { noHop: true });
  yield* stepOnto(c, 'water', HW);
  yield* climbHole(c, HW);
  yield* bound(c, 14);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 300, 'the torch');
  yield* bound(c, HL);
  yield* dropDown(c);
}

/** Fire: once Water is up his head again, into the trough, round the crate, push it off its step
 *  under the near hole, and up it. */
export function* fireLast(c) {
  yield* until(c, () => { const w = c.player('water'); return w.grounded === 1 && w.y + 30 <= UP + 32; }, 0, 3000, 'Water to climb his head');
  yield* climbOut(c, 1);
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'stepping off the bank');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === POCKET, 0, 120, 'landing in the trough');
  yield* hopOntoCrate(c, 1);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === BANK && c.cx > 9 * TILE + 6, IN_RIGHT, 120, 'over the crate into the stall');
  yield* until(c, () => c.ent('crate').s.y + 28 > BANK + 16, IN_LEFT, 600, 'pushing the crate off its step');
  yield* until(c, () => c.ent('crate').s.y + 30 >= POCKET - 2 && c.ent('crate').s.vy === 0 || c.ent('crate').s.y + 30 >= POCKET, 0, 60, 'the crate to settle');
  yield* wait(c, 10);
  yield* stepOntoCrate(c, HA);
  yield* climbHole(c, HA);
  yield* bound(c, HU - 1);
  yield* intoPocket(c, HU, UPPOCKET);
  yield* until(c, () => c.player('water').y + 30 <= 12 * TILE + 2, 0, 1200, 'Water to climb into her loft');
  yield* climbOut(c, 1);
  yield* bound(c, 18);
}

/** Water: out of her pocket once Fire is back in his, up his head, home. */
export function* waterLast(c) {
  yield* until(c, () => c.ent('torch').s.on === 1 && inLava(c, 'fire', HL), 0, 4000, 'Fire back in his pocket');
  yield* climbOut(c, 1);
  yield* stepOnto(c, 'fire', HL);
  yield* climbHole(c, HL);
  yield* bound(c, HU - 1);
  yield* until(c, () => inUpPocket(c), 0, 3000, 'Fire to stand in his pocket upstairs');
  yield* stepOnto(c, 'fire', HU);
  yield* climbHole(c, HU);
  yield* bound(c, 18);
}

const water = function* (c) { yield* waterFirstTrip(c); yield* waterLast(c); };
const fire = function* (c) { yield* fireDownFirst(c); yield* fireTorch(c); yield* fireLast(c); };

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
