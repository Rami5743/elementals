// Handbrake: solution scripts. One generator per player, one yield per tick.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until, interact, wait, waitFlag } from '../../kit.mjs';

const LOFT = 5, HALL = 12, CELLAR = 20, BHOME = HALL + 1;
const ropeB = (c) => c.ent('rope').s.y;                       // the riders' pan, px
const atLoft = (c) => ropeB(c) <= LOFT * TILE;
const atHall = (c) => ropeB(c) >= BHOME * TILE - 2;  // home in its alcove (it shudders 1 px on the brake)
const goodsY = (c) => c.ent('goods').s.y;
const stoneX = (c) => c.ent('stone').s.x;

// Fire: rides the empty rope down to light the goods lift, rides up with Air on the stone.
/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 21);                                   // the gem
  yield* go(c, 13);                                   // onto pan A: an empty pan B (1/2) is lighter than Fire
  yield* until(c, () => c.bottom >= CELLAR * TILE && c.me.grounded === 1, 0, 600, 'the ride down to the cellar');
  yield* go(c, 15);                                   // light the torch: the goods lift starts running
  yield* go(c, 16);                                   // wait beside the goods lift (pan A goes home behind us)
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 900, 'the goods lift down at the cellar');
  yield* go(c, 18);
  yield* until(c, () => c.bottom === HALL * TILE && goodsY(c) === HALL * TILE, 0, 900, 'the goods lift up to the hall');
  yield* go(c, 25);                                   // into the alcove, onto pan B, right half
  c.flag('fireOn');
  yield* until(c, () => atLoft(c), 0, 1200, 'the pan to reach the loft');
  yield* go(c, 30);                                   // off the pan at once (it goes home when the stone leaves pan A)
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('fireOn'), 0, 2000, 'Fire to board');
  yield* go(c, 24);                                   // left half of pan B
  c.flag('airOn');
  yield* until(c, () => atLoft(c), 0, 1200, 'the pan to reach the loft');
  yield* go(c, 19);                                   // the gem
  yield* go(c, 29);                                   // wait beside the turbine, not on it
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 27);                                   // spin the turbine: the brake lets go
  yield* go(c, 36);                                   // home
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Phase 1: the stone on the pit pan sends Fire and Air up (2 < 3).
  yield* until(c, () => c.has('fireOn') && c.has('airOn'), 0, 3000, 'both light players aboard');
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) >= 12 * TILE, IN_RIGHT, 600, 'the stone onto the pit pan');
  // Phase 2: fetch the stone back from the cellar with the goods lift.
  yield* until(c, () => atLoft(c), 0, 1200, 'the riders to arrive');
  yield* go(c, 13);                                   // drop down the pit onto pan A, beside the stone
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= CELLAR * TILE, 0, 300, 'the landing in the cellar');
  yield* jump(c, -1, { steerUntil: 10.5 });          // back over the stone
  yield* go(c, 10);                                   // the gem
  yield* until(c, () => stoneX(c) >= 16 * TILE, IN_RIGHT, 600, 'the stone up to the goods lift');
  yield* until(c, () => goodsY(c) < CELLAR * TILE, 0, 900, 'the goods lift to leave');
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 900, 'the goods lift to come down');
  yield* until(c, () => stoneX(c) >= 19 * TILE, IN_RIGHT, 600, 'the stone onto the goods lift');
  yield* until(c, () => goodsY(c) < CELLAR * TILE && c.bottom < (CELLAR - 2) * TILE, 0, 900, 'the goods lift to pick us up');
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 600, 'the goods lift at the hall with the stone');
  yield* jump(c, 1, { steerUntil: 20.5 });           // over the stone (or onto it)
  yield* go(c, 20.5);
  yield* until(c, () => stoneX(c) <= 16 * TILE, IN_LEFT, 300, 'the stone off the goods lift');
  // Phase 3: brake on, load the stone, board, and somebody upstairs lets go.
  yield* interact(c);                                 // brake on: Earth is standing on the lever
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  yield* until(c, () => stoneX(c) <= 13 * TILE, IN_LEFT, 300, 'the stone onto the pit pan');
  yield* until(c, () => atHall(c), 0, 600, 'the riders pan home');
  yield* go(c, 24);
  c.flag('earthAboard');
  yield* until(c, () => atLoft(c), 0, 900, 'the ride up');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'earth', 'air'], scripts: { fire, earth, air } },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Rides up with Air on the stone, then lets the brake go for Earth from the loft.',
      earth: 'Loads the stone, fetches it back from the cellar, sets the brake, loads it again and rides.',
      air: 'Rides up with Fire; too light to matter to the rope, but too heavy to share Earth\'s ride.',
    },
  },
};
