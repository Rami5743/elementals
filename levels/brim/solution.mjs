// Brim: solution scripts. One generator per player, one yield per tick.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, interact, wait, waitFlag } from '../../kit.mjs';

const LOFT = 3, HALL = 11, CELLAR = 20, BHOME = HALL + 1;
const ropeB = (c) => c.ent('rope').s.y;                       // the riders' pan, px
const atLoft = (c) => ropeB(c) <= LOFT * TILE;
const atHome = (c) => ropeB(c) >= BHOME * TILE - 2;          // pan B home in its alcove
const goodsY = (c) => c.ent('goods').s.y;
const stoneX = (c) => c.ent('stone').s.x;

// Push the stone right until its x reaches `x` px: walk while far, then single taps.
function* nudge(c, x) {
  yield* until(c, () => stoneX(c) >= x - 6, IN_RIGHT, 600, 'the stone towards pan A');
  for (let t = 0; stoneX(c) < x; t++) {
    yield t % 4 === 0 ? IN_RIGHT : 0;
    if (t > 400) throw new Error('could not nudge the stone onto pan A');
  }
  yield* wait(c, 4);
}

// Air: rides up first on Earth's weight, then lets the brake go from the loft.
/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 28);                                   // under the gem
  yield* jump(c, 0, { hold: 20 });                    // up through it
  yield* go(c, 24);                                   // down into the alcove, onto pan B
  c.flag('airOn');
  yield* until(c, () => atLoft(c), 0, 1500, 'the pan to reach the loft');
  yield* go(c, 27);                                   // off at once
  c.flag('airUp');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 29);                                   // spin the turbine: the brake lets go
  yield* go(c, 36);                                   // home
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Phase 1: Earth is the counterweight. Air rides up, Earth sinks to the cellar.
  yield* waitFlag(c, 'airOn');
  yield* go(c, 3.5);
  yield* jump(c, 1, { steerUntil: 8.9 });            // over the stone, onto pan A
  yield* go(c, 8.5);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= CELLAR * TILE, 0, 900, 'the ride down to the cellar');
  yield* waitFlag(c, 'airUp');
  // Phase 2: back up on the goods lift.
  yield* go(c, 12);                                   // the gem
  yield* go(c, 13.6);
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 1200, 'the goods lift down at the cellar');
  yield* go(c, 15.5);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift up to the hall');
  yield* go(c, 11);
  // Phase 3: brake on first, then load, board, and Air lets go.
  yield* interact(c);                                 // brake on
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  yield* go(c, 6.5);
  yield* jump(c, -1, { steerUntil: 3.5 });           // back over the stone
  yield* go(c, 3.5);
  yield* nudge(c, 8.3 * TILE);                        // the stone squarely onto pan A
  yield* jump(c, 1, { steerUntil: 11.5 });           // over the stone on the braked pan
  yield* go(c, 13.6);
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 900, 'the goods lift at the hall to walk over');
  yield* go(c, 24);                                   // into the alcove, onto pan B
  c.flag('earthAboard');
  yield* until(c, () => atLoft(c), 0, 1200, 'the ride up');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Is the counterweight that sends Air up, climbs back from the cellar, sets the brake, loads the stone and rides.',
      air: 'Rides up first on Earth\'s weight, then spins the loft turbine that lets the brake go once Earth is aboard.',
    },
  },
};
