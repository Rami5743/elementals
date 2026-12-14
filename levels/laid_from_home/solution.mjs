// Laid From Home: the bridge home only grows under whoever walks out from home, and only Water
// can get home without it, by the flooded crawl under the floor.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { clear } from '../_lib.mjs';

export const FLOOR = 14 * TILE;     // the halls' floor
export const STEP = 13 * TILE;      // the raised floor at home, west of the scale
const CRAWL = 16 * TILE;            // the water surface in the crawl
const LEDGE = 12 * TILE;            // the top of the seat ledge
export const stoneX = (c) => c.ent('stone').s.x / TILE;

/** Walk toward tile `x`, hopping, so a partner in the way is no obstacle. */
export function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** Up the one-tile step at home (over the stone, if it is on the scale) to tile `x` up there. */
export function* upStep(c, x) {
  if (c.bottom !== STEP) {
    yield* go(c, 12.5);
    yield* jump(c, -1, { hold: 20, steerUntil: 9.6 });
    if (c.bottom !== STEP) throw new Error(`${c.me.element} is not up the step (bottom ${c.bottom})`);
  }
  yield* go(c, x);
}

/** Water: down the trapdoor ledge at x=26, swim home, up through the ledge at x=12. */
export function* swimHome(c) {
  yield* go(c, 26);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === CRAWL, IN_DOWN, 120, 'the crawl');
  yield* go(c, 12);
  yield* jump(c, 0);
  if (c.bottom !== FLOOR) throw new Error(`water is not home (bottom ${c.bottom})`);
}

/** Water: lays the bridge for Fire, goes back out for the flames, then swims home again to lay it for the rest. */
const water = function* (c) {
  yield* swimHome(c);
  yield* upStep(c, 9);
  yield* jump(c, 0);                                                       // her gem, over the step
  yield* go(c, 14);                                                        // out onto the deck: it grows under her
  c.flag('water_holds');
  yield* until(c, () => c.ent('torch').s.on === 1, 0, 1500, 'the torch');
  yield* go(c, 28);                                                        // back out east (the bridge grows under her again)
  yield* until(c, () => c.ent('cell').s.open >= 90, 0, 1500, 'the cell door');
  yield* go(c, 30);
  yield* clear(c, 'flames', IN_RIGHT);
  c.flag('flames_out');
  yield* swimHome(c);                                                      // nobody else is home now
  yield* go(c, 14);
  c.flag('water_holds_again');
  yield* until(c, () => stoneX(c) < 15.6, 0, 3000, 'the stone on the bridge');
  yield* upStep(c, 8);                                                     // step home ahead of it, past the scale
  yield* until(c, () => c.ent('g').s.open >= 28, 0, 3000, 'the gate');
  yield* go(c, 2);
};

/** Fire: crosses on Water's bridge, lights the torch, goes back out and sits in his lava seat. */
const fire = function* (c) {
  yield* waitFlag(c, 'water_holds');
  yield* go(c, 12.5);                                                      // under the ledge, over the deck hopping Water
  yield* upStep(c, 9);                                                     // the torch
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 60, 'the torch');
  yield* until(c, () => c.player('water').x > 18.5 * TILE, 0, 1500, 'water out ahead');
  yield* go(c, 19);                                                        // out over the deck he lays himself
  yield* jump(c, 1, { steerUntil: 21 });                                   // up onto the seat ledge
  if (c.bottom !== LEDGE) throw new Error(`fire is not on the ledge (bottom ${c.bottom})`);
  yield* go(c, 21);
  yield* jump(c, 0);                                                       // his gem, up in the alcove
  yield* go(c, 22);                                                        // into the lava seat: the cell opens
  yield* until(c, () => stoneX(c) < 19.5, 0, 4000, 'the stone out and under the ledge');
  yield* go(c, 23);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === FLOOR, IN_RIGHT, 120, 'off the ledge');
  yield* go(c, 21);                                                        // close up behind Earth
  yield* waitFlag(c, 'water_holds_again');
  yield* until(c, () => c.player('earth').x < 17 * TILE, 0, 1500, 'earth onto the deck');
  yield* go(c, 15);                                                        // across behind Earth while the deck is loaded
  yield* until(c, () => c.ent('g').s.open >= 28, 0, 3000, 'the gate');
  yield* until(c, () => c.player('earth').x < 7 * TILE, 0, 900, 'earth ahead');
  yield* upStep(c, 4);
};

/** Earth: pushes the stone out of the cell, across, and onto the scale that opens the exits. */
const earth = function* (c) {
  yield* go(c, 35);
  yield* jump(c, 0);                                                       // his gem, up in the cell
  yield* waitFlag(c, 'flames_out');
  yield* until(c, () => c.player('water').y > 14.5 * TILE, 0, 600, 'water down the trapdoor');
  yield* until(c, () => stoneX(c) <= 19.05, IN_LEFT, 3000, 'the stone to the east gate');
  yield* waitFlag(c, 'water_holds_again');
  yield* until(c, () => c.player('fire').x < 21.5 * TILE && c.player('fire').grounded === 1, 0, 1500, 'fire behind');
  yield* until(c, () => c.ent('stone').s.x <= 11 * TILE + 2, IN_LEFT, 3000, 'the stone onto the scale');
  yield* until(c, () => c.ent('g').s.open >= 28, 0, 600, 'the gate');
  yield* until(c, () => c.player('water').x < 6 * TILE, 0, 900, 'water ahead');
  yield* upStep(c, 3);
};

export const scripts = { fire, water, earth };

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water', 'earth'], scripts }],
  roles: {
    'fire,water,earth': {
      water: 'Swims home under the floor and lays the bridge, twice: once for Fire, once for everyone and the stone.',
      fire: 'Lights the torch at home, then sits in his lava seat in the east: the cell opens only for both.',
      earth: 'Pushes the stone home onto the heavy plate that opens the exits.',
    },
  },
};
