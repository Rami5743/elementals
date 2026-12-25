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
export function* stepOnto(c, who) {
  for (let t = 0; t < 300; t++) {
    const f = c.player(who), fc = f.x + 11;
    if (c.me.grounded === 1 && c.bottom === f.y && Math.abs(c.cx - fc) < 4) { yield* wait(c, 10); return; }
    yield c.cx < fc - 3 ? IN_RIGHT : c.cx > fc + 3 ? IN_LEFT : 0;
  }
  throw new Error(`${c.me.element} could not step onto ${who}`);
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

/** Water: up the lava hole on Fire's head, douse the flames, back down her own hole as his ladder. */
export function* waterFirstTrip(c) {
  yield* go(c, 5);
  yield* until(c, () => inLava(c, 'fire', 6), 0, 900, 'Fire to stand under the lava hole');
  yield* stepOnto(c, 'fire');
  yield* climbHole(c);
  yield* bound(c, 7);
  yield* until(c, () => gone(c, 'flames'), IN_RIGHT, 900, 'the flames to go out');
  c.flag('doused');
  yield* bound(c, 1);
  yield* dropDown(c);
  c.flag('waterInPocket');
}

/** Water: second time up the lava hole, on Fire's head again, and home. */
export function* waterSecondTrip(c) {
  yield* until(c, () => c.has('fireDown'), 0, 3000, 'Fire to come back down');
  yield* jump(c, 1, { steerUntil: 2.5 });                 // out of her pocket onto the bank
  yield* go(c, 5);
  yield* until(c, () => inLava(c, 'fire', 6), 0, 900, 'Fire under the lava hole');
  yield* stepOnto(c, 'fire');
  yield* climbHole(c);
  c.flag('waterUp2');
  yield* bound(c, 8);
}

/** Fire: ladder for Water in his trough, then up the water hole on her head. */
export function* fireFirstTrip(c) {
  yield* go(c, 5);
  yield* until(c, () => c.tx >= 5.9 && c.me.grounded === 1, IN_RIGHT, 120, 'stepping into the lava');
  yield* go(c, 6);
  yield* until(c, () => c.has('waterInPocket'), 0, 3000, 'Water to drop into her pocket');
  yield* jump(c, -1, { steerUntil: 4.5 });               // out of the trough onto the bank
  yield* go(c, 2);
  yield* stepOnto(c, 'water');
  yield* climbHole(c);
}

/** Fire: light the torch, come back down the lava hole as Water's ladder. */
export function* fireTorch(c) {
  yield* bound(c, 14);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 300, 'the torch');
  yield* bound(c, 6);
  yield* dropDown(c);
  c.flag('fireDown');
}


const water = function* (c) { yield* waterFirstTrip(c); yield* waterSecondTrip(c); };
const fire = function* (c) {
  yield* fireFirstTrip(c);
  yield* fireTorch(c);
  yield* until(c, () => c.has('waterUp2'), 0, 3000, 'Water to go up');
  yield* go(c, 7);
  yield* until(c, () => c.ent('crate').s.x >= 10 * TILE + 2, IN_RIGHT, 600, 'pushing the crate to the far hole');
  yield* go(c, 9);
  yield* jump(c, 1, { hold: 12, steerUntil: 10 });       // onto the crate
  yield* until(c, () => c.me.grounded === 1, 0, 60, 'landing on the crate');
  yield* climbHole(c);
  yield* bound(c, 11);
};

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
