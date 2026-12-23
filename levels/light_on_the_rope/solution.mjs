// Light on the Rope: solution scripts (see docs/SOLUTIONS.md).
//
// The plank weighs Air as a whole body and the rope as half of one. So the plank lifts Water only
// with Air AND the crate on its other pan, and the rope lifts Air with the crate alone (Water and the
// crate would tie on it). Water rides the plank up to the freeze pad that ices Air's ledge; Air and
// the crate ride it down into the pit, the very floor where the rope's hook waits.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, leap, until, wait } from '../../kit.mjs';

const crate = (c) => c.ent('crate').s;
const pan = (c) => c.ent('plank').s;
const P = (c, el) => c.player(el);

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // push the crate west onto the plank's right pan, then hop over it onto the pan's west half
  yield* until(c, () => crate(c).x <= 14 * TILE, IN_LEFT, 600, 'the crate onto the right pan');
  yield* wait(c, 4);
  yield* leap(c, 12.6, 14);
  c.flag('loaded');
  // Water steps on: the plank tips, and Air rides down with the crate
  yield* until(c, () => c.bottom >= 14 * TILE - 1, 0, 1200, 'the pit');
  yield* until(c, () => c.has('water up'), 0, 1200, 'Water at the top');
  // the crate off the pan into the corridor, and along it onto the rope's hook
  yield* until(c, () => crate(c).x >= 15 * TILE - 1, IN_RIGHT, 900, 'the crate onto the hook');
  yield* wait(c, 6);
  yield* until(c, () => c.has('water home'), 0, 1200, 'Water home');
  // over the crate into the tunnel, across the ice, onto the seat
  yield* leap(c, 15.5, 14);                      // onto the crate on the hook
  yield* leap(c, 16.6, 14);                      // up into the tunnel
  yield* go(c, 20);                              // and down onto the seat
  yield* until(c, () => c.bottom <= 8 * TILE + 1, 0, 900, 'the top of the rope');
  yield* go(c, 22);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => P(c, 'air').x > 15.3 * TILE, 0, 900, 'Air across');
  yield* go(c, 9.6);
  yield* until(c, () => c.bottom <= 4 * TILE + 1, 0, 1200, 'the top of the plank');
  c.flag('water up');
  yield* go(c, 7);                              // home, on the pad: Air's tunnel freezes
  c.flag('water home');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['water', 'air'], scripts: { water, air } },
  ],
  roles: {
    'water,air': {
      water: 'Rides the plank up against Air and the crate, and freezes Air\'s ledge from the pad at the top.',
      air: 'Weighs as much as Water on the plank, so she and the crate tip it; half as much on the rope, so the crate lifts her home.',
    },
  },
};
