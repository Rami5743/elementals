// Solution scripts for Purchase: one generator per player, yielding input bits once a tick.
import { IN_LEFT, IN_RIGHT, TILE, go, interact, until, wait, waitFlag } from '../../kit.mjs';

const ROPE_A_BOTTOM = 8 * TILE;   // the first platform's full drop
const B_REST = 18 * TILE;         // the cage in Fire's yard
const B_MIDDLE = 14 * TILE;       // in gear: range 8 / ratio 2 = 4 tiles up
const B_TOP = 10 * TILE;          // out of gear: the full 8 tiles

const rope = (c) => c.ent('rope').s;

/** Stand still until the rope has stopped with the cage at `y`. */
function* cageAt(c, y, what, max = 1200) {
  yield* until(c, () => rope(c).y === y, 0, max, what);
  yield* wait(c, 6);
}

/** Earth: ride the loop lift from the cellar up to the loft. */
function* liftUp(c) {
  yield* go(c, 3.6, { noHop: true });
  yield* until(c, () => c.ent('lift').s.y === 14 * TILE, 0, 900, 'the lift to come down');
  yield* go(c, 2);
  yield* until(c, () => c.ent('lift').s.y === 6 * TILE, 0, 900, 'the lift to reach the loft');
  yield* go(c, 6);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 28.5);                 // into the cage
  c.flag('fire_in_cage');
  // Earth steps onto the rope: in gear, the cage only rises half way
  yield* cageAt(c, B_MIDDLE, 'the cage to stop at the middle landing');
  yield* go(c, 32);                   // the plate: Earth's cellar door latches open
  yield* go(c, 33);                   // Fire's gem
  yield* go(c, 34);
  yield* interact(c);                 // throw the gear out ... and nothing moves
  yield* wait(c, 30);
  if (rope(c).y !== B_MIDDLE) throw new Error('the cage moved when the gear changed');
  yield* go(c, 28.5);                 // back into the cage
  c.flag('fire_back_in_cage');
  // Earth steps off: the cage comes all the way down, and only then can it go all the way up
  yield* cageAt(c, B_REST, 'the cage to come back down');
  c.flag('fire_down');
  yield* cageAt(c, B_TOP, 'the cage to reach the top landing', 3000);
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fire_in_cage');
  yield* go(c, 12.5);                 // onto the near platform: it sinks to the cellar
  yield* until(c, () => rope(c).d === ROPE_A_BOTTOM, 0, 900, 'the platform to reach the cellar');
  yield* waitFlag(c, 'fire_back_in_cage');
  yield* go(c, 16);                   // off the rope (the cage drops with Fire), Earth's gem
  yield* liftUp(c);                   // back up to the loft the long way
  yield* waitFlag(c, 'fire_down');
  yield* go(c, 12.5);                 // the second ride, out of gear
  yield* until(c, () => rope(c).d === ROPE_A_BOTTOM, 0, 900, 'the platform to reach the cellar');
  yield* until(c, () => rope(c).y === B_TOP, 0, 900, 'the cage to reach the top');
  yield* go(c, 23);                   // through the door Fire opened
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'earth'],
      scripts: { fire, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,earth': {
      fire: 'Rides the cage: to the middle landing to open Earth\'s door and change gear, then down and up to the top.',
      earth: 'The only counterweight heavy enough: rides the near platform down twice, climbing back by the lift between.',
    },
  },
};
