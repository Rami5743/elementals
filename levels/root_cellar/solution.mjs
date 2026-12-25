// Root Cellar: the bridge over the cellar stands only while someone holds the plate down below.
import { IN_DOWN, IN_LEFT, IN_RIGHT, TILE, drop, go, until, wait } from '../../kit.mjs';

const lidShut = (c) => c.ent('lid').s.open === 0;
const liftAtBottom = (c) => c.ent('lift').s.y === 18 * TILE;

/** Drop down the lift shaft from its top at x=15 and get off at the bottom. */
function* downTheShaft(c) {
  yield* go(c, 15);
  yield* until(c, () => c.ent('lift').s.y > 9 * TILE, 0, 1200, 'the lift to leave the top');
  yield* drop(c);
  yield* until(c, () => c.bottom >= 18 * TILE && c.me.grounded === 1, 0, 1200, 'the bottom of the shaft');
}

/** Ride the loop lift up from the cellar to the top of the shaft. */
function* upTheShaft(c) {
  yield* go(c, 16);
  yield* until(c, () => liftAtBottom(c), 0, 1200, 'the lift to come down');
  yield* go(c, 15, { noHop: true });
  yield* until(c, () => c.bottom <= 8 * TILE && c.me.grounded === 1, 0, 1200, 'the top of the shaft');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 3000, 'the pool to freeze');
  yield* go(c, 14);
  yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
  yield* go(c, 31); // the torch: it lights the gale that is Fire's own way out of the cellar
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  yield* until(c, () => lidShut(c), 0, 3000, 'the bridge');
  yield* downTheShaft(c);
  yield* go(c, 21);
  c.flag('relieved');
  yield* until(c, () => c.has('waterAcross'), 0, 6000, 'Water to cross');
  yield* go(c, 27); // into the lava crawl, where the gale takes him
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 8 * TILE && c.tx >= 28, IN_RIGHT, 900, 'out of the gale');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 18); // over her pool, off the edge into the cellar, onto the freeze pad
  yield* until(c, () => c.player('fire').x >= 13 * TILE, 0, 3000, 'Fire across the pool');
  yield* go(c, 22); // the plate: the bridge goes up
  yield* until(c, () => c.has('relieved'), 0, 6000, 'Fire to take over');
  yield* upTheShaft(c);
  for (let t = 0; t < 1200 && c.tx < 23.6; t++) yield IN_RIGHT;
  c.flag('waterAcross');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water'], scripts: { fire, water } }],
  roles: {
    'fire,water': {
      fire: 'Crosses on the ice and the bridge, lights the torch that starts his own way out, comes back and holds the bridge.',
      water: 'Freezes the pool from the cellar, holds the bridge for Fire, then climbs out and crosses it.',
    },
  },
};
