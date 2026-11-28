// Handbrake: solution scripts. One generator per player, one yield per tick.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, until, interact, wait, waitFlag } from '../../kit.mjs';

const LOFT = 6, HALL = 13, CELLAR = 20;
const ropeB = (c) => c.ent('rope').s.y;                       // the riders' pan, px
const atLoft = (c) => ropeB(c) <= LOFT * TILE;
const atHall = (c) => ropeB(c) >= HALL * TILE;
const goodsY = (c) => c.ent('goods').s.y;
const stoneX = (c) => c.ent('stone').s.x;

// Fire or Water: rides up first with Air, then lets the brake go for Earth from the loft.
/** @type {import('../../kit.mjs').Script} */
const light = function* (c) {
  yield* go(c, 21);                                   // the gem
  yield* go(c, 25);                                   // onto the riders' pan, right half
  c.flag('lightOn');
  yield* until(c, () => atLoft(c), 0, 1200, 'the pan to reach the loft');
  yield* until(c, () => c.has('airPassed'), 0, 1200, 'Air to pass');
  yield* go(c, 20);                                   // the loft lever
  yield* waitFlag(c, 'earthAboard');
  yield* interact(c);                                 // let the brake go
  yield* until(c, () => c.player('earth').x > 26 * TILE, 0, 1500, 'Earth to step off at the loft');
  yield* go(c, 30);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('lightOn'), 0, 600, 'Fire/Water to board');
  yield* go(c, 24);                                   // left half of the riders' pan
  c.flag('airOn');
  yield* until(c, () => atLoft(c), 0, 1200, 'the pan to reach the loft');
  yield* go(c, 19);                                   // the gem
  yield* go(c, 36);                                   // over Fire, home
  c.flag('airPassed');
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Phase 1: the stone on the pit pan sends Fire and Air up (2 < 3).
  yield* until(c, () => c.has('lightOn') && c.has('airOn'), 0, 900, 'both light players aboard');
  yield* go(c, 8);
  yield* until(c, () => stoneX(c) >= 12 * TILE, IN_RIGHT, 600, 'the stone onto the pit pan');
  // Phase 2: fetch the stone back from the cellar with the goods lift.
  yield* until(c, () => atLoft(c), 0, 1200, 'the riders to arrive');
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 1500, 'the goods lift at the hall');
  yield* go(c, 16);
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 600, 'the goods lift at the cellar');
  yield* go(c, 10);                                   // over the stone, to the gem
  yield* until(c, () => goodsY(c) < CELLAR * TILE, 0, 900, 'the goods lift to leave');
  yield* until(c, () => goodsY(c) === CELLAR * TILE, 0, 900, 'the goods lift to come back');
  yield* until(c, () => stoneX(c) >= 17 * TILE, IN_RIGHT, 600, 'the stone onto the goods lift');
  yield* until(c, () => goodsY(c) === HALL * TILE, 0, 600, 'the goods lift at the hall with the stone');
  yield* jump(c, 1, { steerUntil: 18.5 });           // over the stone
  yield* until(c, () => stoneX(c) <= 15 * TILE, IN_LEFT, 300, 'the stone off the goods lift');
  // Phase 3: brake on, load the stone, board, and somebody upstairs lets go.
  yield* go(c, 19);
  yield* interact(c);                                 // brake on
  yield* until(c, () => c.ent('brake').s.open === 0, 0, 120, 'the brake to close');
  yield* go(c, 16);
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
    { elements: ['fire', 'earth', 'air'], scripts: { fire: light, earth, air } },
    { elements: ['water', 'earth', 'air'], scripts: { water: light, earth, air } },
  ],
  roles: {
    'fire,earth,air': {
      fire: 'Rides up with Air on the stone, then lets the brake go for Earth from the loft.',
      earth: 'Loads the stone, fetches it back from the cellar, sets the brake, loads it again and rides.',
      air: 'Rides up with Fire; too light to matter to the rope, but too heavy to share Earth\'s ride.',
    },
    'water,earth,air': {
      water: 'Rides up with Air on the stone, then lets the brake go for Earth from the loft.',
      earth: 'Loads the stone, fetches it back from the cellar, sets the brake, loads it again and rides.',
      air: 'Rides up with Water; too light to matter to the rope, but too heavy to share Earth\'s ride.',
    },
  },
};
