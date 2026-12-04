// Points: one freezepad, a normal pool east and an inverted pool west.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const frozen = (c, id) => c.ent(id).s.on === 1;

// Air: west across the ice, up the breeze, crate onto the loft plate, down, home across the ice
// before Water takes the pad; then east across the other pool once Water is on it.
/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 3, { noHop: true }); // across the west pool (ice while Water is off the pad)
  yield* go(c, 2); // into the breeze
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 600, 'the breeze to lift Air into the loft');
  yield* until(c, () => c.tx >= 3.4 && c.me.grounded === 1, IN_RIGHT, 200, 'Air onto the loft floor');
  yield* until(c, () => c.ent('crate').s.x >= 11 * TILE - 0.5, IN_RIGHT, 900, 'the crate onto the loft plate');
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 600, 'Air back to the drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, IN_LEFT, 600, 'Air down the drop');
  yield* go(c, 16); // home across the west pool, still ice
  c.flag('airHome');
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'Water to take the pad');
  yield* go(c, 34); // across the east pool and the gem
  yield* go(c, 37);
  c.flag('airAcross');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'airHome');
  yield* until(c, () => c.ent('pad_door').s.open >= 60, 0, 600, 'the pad door');
  yield* go(c, 14);
  yield* jump(c, 0); // up through the ledge
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'Water on the ledge');
  yield* leap(c, 17); // onto the platform
  yield* go(c, 23); // through the door, the gem, the pad
  yield* waitFlag(c, 'airAcross');
  yield* go(c, 17);
  yield* go(c, 14);
  yield* go(c, 12);
};

// --- shortcuts that must fail ---
// Air stands on the loft plate itself instead of the crate: Water gets to the pad, but whichever
// way she stands Air is cut off from the east pool.
/** @type {import('../../kit.mjs').Script} */
const airHoldsPlate = function* (c) {
  yield* go(c, 3, { noHop: true });
  yield* go(c, 2);
  yield* until(c, () => c.bottom <= 7 * TILE, 0, 600, 'the breeze');
  yield* until(c, () => c.tx >= 3.4 && c.me.grounded === 1, IN_RIGHT, 200, 'loft floor');
  yield* until(c, () => c.ent('crate').s.x >= 10 * TILE, IN_RIGHT, 900, 'crate nearly there');
  yield* until(c, () => c.tx >= 9.5, IN_RIGHT, 300, 'Air onto the plate');
  c.flag('airHome');
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'pad');
  yield* wait(c, 100);
  yield* until(c, () => c.tx <= 1.6, IN_LEFT, 600, 'drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 19 * TILE, IN_LEFT, 600, 'down');
  yield* go(c, 34);
  yield* go(c, 37);
  c.flag('airAcross');
};
/** @type {import('../../kit.mjs').Script} */
const waterGoesHome = function* (c) {
  yield* water(c);
};

// Water stands on Air's head to reach the loft, or Air never goes west at all: Water rushes to
// the pad first — the door is shut.
/** @type {import('../../kit.mjs').Script} */
const waterStraightToPad = function* (c) {
  yield* go(c, 14);
  yield* jump(c, 0);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'ledge');
  yield* leap(c, 17);
  yield* go(c, 23);
};
/** @type {import('../../kit.mjs').Script} */
const airWaitsEast = function* (c) {
  yield* until(c, () => frozen(c, 'east_pool'), 0, 3000, 'pad');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['water', 'air'],
      scripts: { water, air },
      shortcuts: [
        { name: 'Air holds the loft plate itself', scripts: { water: waterGoesHome, air: airHoldsPlate }, maxTicks: 4000 },
        { name: 'Water goes to the pad without the loft plate', scripts: { water: waterStraightToPad, air: airWaitsEast }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'water,air': {
      water: 'Throws the points: on the freezepad the east pool is ice and the west one water; off it, the other way round.',
      air: 'Crosses the west pool, rides the breeze to the loft, sets the crate on the plate that holds the pad door, and comes home before Water throws the points.',
    },
  },
};
