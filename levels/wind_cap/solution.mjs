// Wind Cap: solution scripts (see NOTES.md for the design).
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const SHELF = 8 * TILE;          // the shelf's surface (row 8)
const onShelf = (c) => c.me.grounded === 1 && c.bottom === SHELF && c.tx > 19 && c.tx < 21;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 3);                              // gem in the bottom-left corner
  yield* go(c, 16.3);
  yield* waitFlag(c, 'air-ready');              // Air waits just outside the shaft
  // climb onto Air's head
  for (let t = 0; t < 90 && !(c.me.grounded === 1 && c.bottom < 19.5 * TILE && t > 5); t++) {
    const goal = c.player('air').x / TILE + 10 / TILE;
    yield IN_JUMP | (c.tx < goal - 0.05 ? IN_RIGHT : c.tx > goal + 0.05 ? IN_LEFT : 0);
  }
  if (c.bottom >= 19.5 * TILE) throw new Error('Earth did not get onto Air\'s head');
  yield* wait(c, 10);
  c.flag('mounted');
  // ride until the wind has stopped us under the cap, then jump onto the shelf
  yield* until(c, () => c.bottom < 12 * TILE && c.me.grounded === 1, 0, 600, 'the ride up');
  yield* wait(c, 20);
  yield* until(c, () => onShelf(c), IN_JUMP, 120, 'Earth jumping onto the shelf');
  c.flag('earth-up');
  // let Air out of the shaft foot first, then give up the cap so the draughts blow again
  yield* waitFlag(c, 'air-at-draught');
  yield* go(c, 23);
  c.flag('cap-free');
  // take the cap back once Air has landed in the upper hall
  yield* waitFlag(c, 'air-up');
  yield* go(c, 20.6);
  c.flag('cap-held');
  // hold it until Air is home
  yield* until(c, () => c.player('air').inDoor === 1, 0, 3000, 'Air to get home');
  yield* go(c, 12);                             // gem
  yield* go(c, 3);                              // through the door the turbine latched open
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* go(c, 17.6);
  c.flag('air-ready');
  yield* waitFlag(c, 'mounted');
  yield* until(c, () => c.tx >= 19.5, IN_RIGHT, 120, 'Air into the shaft');
  yield* waitFlag(c, 'earth-up');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 600, 'Air to fall back down');
  yield* go(c, 8);                              // the second draught, still while Earth holds the cap
  c.flag('air-at-draught');
  yield* waitFlag(c, 'cap-free');
  yield* until(c, () => c.me.y < 6 * TILE, 0, 600, 'Air up the second draught');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE, IN_RIGHT, 300, 'Air landing in the upper hall');
  yield* go(c, 11);
  c.flag('air-up');
  yield* waitFlag(c, 'cap-held');
  yield* go(c, 31);                             // through the gate, gem
  yield* go(c, 34);                             // the turbine latches Earth's door
  yield* go(c, 19.4);
  yield* until(c, () => c.bottom > 10 * TILE, IN_DOWN, 60, 'Air dropping through the shelf');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 600, 'Air down the still shaft');
  yield* go(c, 30);                             // gem
  yield* go(c, 37);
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
      earth: 'Rides Air up the shaft and jumps onto the shelf; gives the cap up so Air can fly, then takes it back to open the gate and let Air down.',
      air: 'Carries Earth up, flies up the second draught, latches Earth\'s door at the turbine and comes down the shaft while Earth holds the cap.',
    },
  },
};
