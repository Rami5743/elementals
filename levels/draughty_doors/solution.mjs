import { IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

// Tiles (see level.json): wind plate at x=14 (in a breeze), thermal shaft x=24, Air's doorstep
// pocket x=22..23 (door and plate at 23), lift at x=27 (top stop row 8, bottom stop row 19),
// Water's door x=31 in the loft.
const PLATE = 14, SHAFT = 24, DOOR_A = 23, SPARE_A = 22, LIFT = 27, DOOR_W = 31;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * TILE) < 1;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, PLATE);                                   // hold the wind on
  c.flag('wind');
  yield* waitFlag(c, 'air_up');
  yield* go(c, PLATE + 2);                               // let go: the wind stops
  yield* until(c, () => liftAt(c, 19), 0, 1200, 'the lift to come down');
  yield* go(c, LIFT);
  c.flag('aboard');
  yield* until(c, () => liftAt(c, 8), 0, 1200, 'the lift to reach the loft');
  yield* go(c, DOOR_W);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'wind');
  yield* go(c, SHAFT, { noHop: true });                 // into the thermal
  yield* until(c, () => c.me.y < 5 * TILE, 0, 600, 'the top of the thermal');
  yield* until(c, () => c.cx < (SPARE_A + 0.5) * TILE, IN_LEFT, 300, 'into the doorstep pocket');
  c.flag('air_up');
  yield* until(c, () => c.me.grounded === 1, 0, 600, 'landing on the doorstep');
  yield* go(c, DOOR_A);                                  // home: the lift comes down
  yield* waitFlag(c, 'aboard');
  yield* go(c, SPARE_A);                                 // step out of the door: the lift goes up
  yield* until(c, () => liftAt(c, 8) && c.player('water').x > (LIFT + 1) * TILE, 0, 1200, 'water off the lift');
  yield* go(c, DOOR_A);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'air'], scripts: { water, air } }],
  roles: {
    'water,air': {
      water: 'Holds the wind on from the breeze plate, where Air would be blown off it, and lets go so Air can land.',
      air: 'The only one the thermal lifts: rides up to her door, and steps out of it again to send the lift up for Water.',
    },
  },
};
