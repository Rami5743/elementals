// Light on the Rope: solution scripts (see docs/SOLUTIONS.md).
//
// Three balances, one crate. On a rope Air pulls with half a body; on the plank she weighs a whole
// one, as Water and the crate do. So:
//   1. the winch (a short rope whose seat is on Water's side and whose hook, with the crate, is in a
//      pit on Air's side) hauls the crate up only with BOTH of them on its seat: Water alone ties with
//      the crate, Air alone is lighter. Water then holds it while Air unloads the hook;
//   2. the plank lifts Water only with Air AND the crate on its other pan; at the top she is held
//      until she goes home, and her door is the freeze pad that ices Air's tunnel;
//   3. the long rope lifts Air with the crate alone, which the plank has just carried down to it.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, runJump, until, wait } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;

/** Jump with right held: the body slides into the one-tile opening to the right as it passes it. */
function* hopInto(c, toX) {
  while (c.me.prevIn & IN_JUMP) yield 0;
  for (let t = 0; t < 120; t++) {
    yield (t < 16 ? IN_JUMP : 0) | IN_RIGHT;
    if (c.me.grounded && t > 20) break;
  }
  yield* go(c, toX);
}
const winchDown = (c) => c.ent('winch').s.d >= 2 * TILE;

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. west over the crate's pit and through the gap above the step, onto the winch's seat
  yield* go(c, 16.5);
  yield* leap(c, 14, 14);                        // over the pit
  yield* go(c, 11);
  yield* leap(c, 10.5, 14);                      // up onto the step
  yield* go(c, 9.3);
  yield* go(c, 4.0);
  yield* until(c, () => winchDown(c), 0, 1500, 'the crate hauled up');
  // 2. back east, over the crate, and push it west onto the plank's right pan, up to the step
  yield* leap(c, 6, 14);                         // out of the seat's dip
  yield* go(c, 9);
  yield* leap(c, 10.5, 14);
  yield* go(c, 13.5);
  yield* leap(c, 17, 16);                        // over the crate on the raised hook (not onto it)
  yield* go(c, 18);
  yield* jump(c, 0);                             // the gem under the roof
  yield* until(c, () => crate(c).x <= 11 * TILE + 1, IN_LEFT, 600, 'the crate onto the right pan');
  c.flag('loaded');
  yield* until(c, () => c.bottom >= 15 * TILE - 1, 0, 1500, 'the pit');
  // 3. the crate west through the tunnel, over the ice, onto the long rope's hook
  yield* until(c, () => c.has('water home'), 0, 1500, 'Water home');
  yield* until(c, () => crate(c).x <= 5 * TILE + 1, IN_LEFT, 900, 'the crate onto the hook');
  // back east over the ice, up into the passage, and down onto the seat
  yield* go(c, 12.6);
  yield* hopInto(c, 16);
  yield* go(c, 20);
  yield* until(c, () => c.bottom <= 9 * TILE + 1, 0, 900, 'the top of the rope');
  yield* go(c, 22);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 2.95);                            // onto the winch's seat: alone she only ties
  yield* until(c, () => c.has('loaded'), 0, 2000, 'the crate on the right pan');
  // 2. the crate is off the hook: off the seat (her gem on the way) and onto the left pan
  yield* leap(c, 2, 14);
  yield* jump(c, 0);
  yield* runJump(c, 1, 2.4, 5.5);                // back over the seat's dip
  yield* go(c, 8.6);
  yield* until(c, () => c.bottom <= 3 * TILE + 1, 0, 1500, 'the top of the plank');
  yield* go(c, 6);                               // home, on the pad: Air's tunnel freezes
  c.flag('water home');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['water', 'air'], scripts: { water, air } },
  ],
  roles: {
    'water,air': {
      water: 'The second body on the winch and the one who holds it; lifted by the plank, she freezes Air\'s tunnel from her own door.',
      air: 'Half a body on a rope, a whole one on the plank: she helps haul the crate, tips the plank with it, and is the one the crate can lift.',
    },
  },
};
