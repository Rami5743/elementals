// Valve: Water + Air. See NOTES.md for the design.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';
import { climbOnto, rideAlong } from '../_lib.mjs';

const WELL = 20; // the drop shaft's column and the well at its foot
const HALL = 19 * TILE; // the lower hall's floor
const GALLERY = 8 * TILE; // the gallery's floor
const windOn = (c) => c.ent('wind').s.on === 1;
const onFloor = (c, y) => c.me.grounded === 1 && c.bottom === y;

/** Jump and steer to tile x, and wait to land. */
export function* hopTo(c, x, hold = 30) {
  const dir = x * TILE + TILE / 2 > c.cx ? 1 : -1;
  yield* jump(c, dir, { hold, steerUntil: x });
  yield* until(c, () => c.me.grounded === 1, 0, 300, `landing near ${x}`);
  yield* go(c, x);
}

/** Water: step into the well and sit there. */
export function* waterSits(c) {
  yield* go(c, WELL - 1);
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, IN_RIGHT, 120, 'Water in the well');
  yield* until(c, () => !windOn(c), 0, 30, 'the wind to still');
}

/** Air: walk out over the shaft and drop onto whatever sits in the well. */
export function* airDropsIn(c) {
  yield* until(c, () => c.tx >= WELL - 0.1, IN_RIGHT, 300, 'Air over the shaft');
  for (let t = 0; t < 400; t++) {
    const d = WELL * TILE + TILE / 2 - c.cx;
    yield Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded === 1 && c.bottom > 18 * TILE) return;
  }
  throw new Error('Air never came down the shaft');
}

/** Air in the gallery: across the shaft's mouth and over the crate, to stand behind it. */
export function* airOverCrate(c) {
  yield* jump(c, 1, { steerUntil: 22.5 });
  yield* until(c, () => c.me.grounded === 1, 0, 300, 'landing by the crate');
  const behind = () => c.cx > c.ent('crate').s.x + 28 + 4;
  yield* until(c, () => c.cx > c.ent('crate').s.x - 14, IN_RIGHT, 120, 'up to the crate');
  for (let t = 0; !(behind() && c.me.grounded === 1); t++) {
    yield (t < 20 ? IN_JUMP : 0) | (behind() ? 0 : IN_RIGHT);
    if (t > 240) throw new Error('Air never got over the crate');
  }
}

const water = function* (c) {
  yield* waterSits(c);
  c.flag('sat');
  yield* waitFlag(c, 'airOff');
  yield* hopTo(c, 18); // out of the well: the wind blows again
  c.flag('waterOut');
  yield* waitFlag(c, 'airReady');
  yield* climbOnto(c, 'air');
  c.flag('aboard');
  yield* rideAlong(c, 'air', () => c.has('upstairs'), 1800);
  yield* go(c, 18);
  yield* hopTo(c, 22); // over the shaft's mouth to the flames
  yield* until(c, () => c.ent('flames').s.gone === 1, IN_RIGHT, 120, 'the flames');
  c.flag('doused');
  yield* hopTo(c, 18);
  yield* go(c, 5); // home
};

const air = function* (c) {
  yield* waitFlag(c, 'sat');
  yield* airDropsIn(c); // onto Water's head
  yield* hopTo(c, 15);
  c.flag('airOff');
  yield* waitFlag(c, 'waterOut');
  c.flag('airReady');
  yield* waitFlag(c, 'aboard');
  // carry Water west to the plain up-wind and up it (Air's gem hangs in that shaft)
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 900, 'into the up-wind');
  yield* until(c, () => c.bottom < GALLERY - 8, 0, 600, 'up the up-wind');
  yield* until(c, () => onFloor(c, GALLERY), IN_RIGHT, 300, 'onto the gallery');
  yield* go(c, 4);
  c.flag('upstairs');
  yield* waitFlag(c, 'doused');
  yield* until(c, () => c.player('water').x < 19 * TILE, 0, 600, 'Water back over the mouth');
  yield* go(c, 17);
  yield* airOverCrate(c); // over the mouth (the wind lifts her) and over the crate
  yield* until(c, () => !windOn(c), IN_LEFT, 900, 'the crate to fall into the well');
  yield* airDropsIn(c); // down the dead shaft onto the crate
  yield* hopTo(c, 23);
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'air'], scripts: { water, air } }],
  roles: {
    'water,air': {
      water: 'Sits in the well to bring Air down, rides up on her, douses the flames and goes home upstairs.',
      air: 'Comes down onto Water, carries her up the wind, pushes the crate into the well and drops onto it.',
    },
  },
};
