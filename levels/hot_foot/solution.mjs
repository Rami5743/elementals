// Hot Foot: solution scripts.
// Every ice block bears 20 ticks of Fire's touch in all, ever. A full-speed run over one-tile
// blocks costs 17 of them, so Fire can cross the ice run once and can never stop on it. The door
// at its far end is opened by a timed button on the east side that is shorter than the run.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, interact, wait, waitFlag } from '../../kit.mjs';

const frozen = (c) => c.ent('pool').s.on === 1;

// climb the west tower's one-way ledges to the loft (stand on row 10)
function* climbTower(c) {
  yield* go(c, 6);
  yield* jump(c, 0);                       // up through the row-16 ledge
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 16 * TILE + 1, 0, 120, 'ledge 16');
  yield* go(c, 5);
  yield* jump(c, -1, { steerUntil: 3 });   // to the row-14 ledge
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 14 * TILE + 1, 0, 120, 'ledge 14');
  yield* go(c, 4);
  yield* jump(c, 1, { steerUntil: 6 });    // to the row-12 ledge
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 12 * TILE + 1, 0, 120, 'ledge 12');
  yield* go(c, 6);
  yield* jump(c, 1, { steerUntil: 7.5 });  // to the row-10 ledge
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 10 * TILE + 1, 0, 120, 'ledge 10');
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 1);                                            // on the freeze pad: the pool is ice
  yield* waitFlag(c, 'earthOverPool');
  yield* climbTower(c);
  yield* go(c, 12);                                           // swim out for the gem over the pool
  yield* go(c, 8);
  // back down the tower: drop off the loft ledge into the yard
  yield* go(c, 3);                                            // walk off the ledge westward
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 18 * TILE - 1, IN_LEFT, 300, 'the yard floor');
  yield* go(c, 7);
  c.flag('waterReady');
  yield* waitFlag(c, 'fireRunning');
  yield* until(c, () => c.tx >= 23, IN_RIGHT, 400, 'Water through the door');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* until(c, () => frozen(c), 0, 300, 'the pool to freeze');
  yield* climbTower(c);
  yield* go(c, 16);                                           // over the frozen pool
  c.flag('earthOverPool');
  yield* go(c, 18);                                           // wade the mud (gem)
  yield* go(c, 24);                                           // behind the boulder
  yield* until(c, () => c.ent('stone').s.y > 11 * TILE, IN_RIGHT, 600, 'the boulder to drop');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 15 * TILE, IN_RIGHT, 300, 'Earth down the hole');
  yield* go(c, 31);                                           // onto the trapdoor, at the button
  c.flag('earthAtButton');
  yield* waitFlag(c, 'fireRunning');
  yield* until(c, () => c.player('fire').x / TILE >= 13, 0, 400, 'Fire well out on the ice');
  yield* interact(c);                                         // the door opens; the trapdoor drops Earth
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE - 1, 0, 200, 'the channel');
  yield* go(c, 34);
  yield* jump(c, 0);                                          // up through the ledge into the hall
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 18 * TILE + 1, 0, 200, 'back in the hall');
  yield* until(c, () => c.ent('gate').s.open >= 64, 0, 1200, 'the gate');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 8);                                            // at the mouth of the ice run
  yield* waitFlag(c, 'earthAtButton');
  yield* waitFlag(c, 'waterReady');
  c.flag('fireRunning');
  yield* until(c, () => c.tx >= 22.5, IN_RIGHT, 400, 'Fire across the ice');
  yield* go(c, 23);
  yield* jump(c, 0);                                          // gem
  yield* go(c, 25);
  yield* jump(c, 0);                                          // light the torch
  yield* until(c, () => c.ent('gate').s.open >= 64, 0, 1200, 'the gate');
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Runs the ice once, without stopping, before the door ahead is open; lights the torch.',
      water: 'Freezes the pool so Earth can take the high road; runs the ice behind Fire.',
      earth: 'Crosses high, drops the boulder on the scale, and presses the button while Fire is already running.',
    },
  },
};
