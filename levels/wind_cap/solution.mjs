// Wind Cap: solution scripts (see NOTES.md for the design).
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const SHELF = 8 * TILE;          // the shelf's surface (row 8)
const onShelf = (c) => c.me.grounded === 1 && c.bottom === SHELF && c.tx > 19 && c.tx < 21;

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 35);                             // gem in the bottom-right corner
  yield* go(c, 18.6);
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
  // jump off Air's head and steer onto the hall floor beside the shaft (press again if a press
  // came while the stack was still rising)
  for (let t = 0; !(c.me.grounded === 1 && c.bottom === SHELF && c.tx < 19); t++) {
    if (t > 300) throw new Error('Earth did not get up into the hall');
    yield ((t % 25) < 20 ? IN_JUMP : 0) | (c.bottom < SHELF ? IN_LEFT : 0);
  }
  yield* go(c, 19.6);                           // onto the shelf: the wind stops and Air drops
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
  yield* go(c, 35);                             // the turbine latches Earth's door
  yield* go(c, 19.4);
  yield* until(c, () => c.bottom > 10 * TILE, IN_DOWN, 60, 'Air dropping through the shelf');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 20 * TILE, 0, 600, 'Air down the still shaft');
  yield* go(c, 30);                             // gem
  yield* go(c, 37);
};

// ---- shortcuts that must fail ----
/** @type {import('../../kit.mjs').Script} */
const earthStaysDown = function* (c) {
  yield* go(c, 30);
};
/** Air flies up the weak draught, lands, stands on the shelf (the gate opens) and runs for it. */
const flyUpTheDraught = function* (c) {
  yield* go(c, 8);
  yield* until(c, () => c.me.y < 6 * TILE, 0, 600, 'Air up the second draught');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE, IN_RIGHT, 300, 'Air landing in the upper hall');
};
/** @type {import('../../kit.mjs').Script} */
const airHoldsTheCap = function* (c) {
  yield* flyUpTheDraught(c);
  yield* go(c, 20.6);
  yield* until(c, () => c.ent('gate').s.open >= 96, 0, 120, 'the gate to open');
  yield* go(c, 35);                             // the gate shuts before Air gets there
  yield* go(c, 3);
};
/** @type {import('../../kit.mjs').Script} */
const airUpFirst = function* (c) {
  yield* flyUpTheDraught(c);
  c.flag('air-up');
  yield* waitFlag(c, 'braking');
  yield* go(c, 35);                             // the brake stills the wind but does not open the gate
};
/** @type {import('../../kit.mjs').Script} */
const earthOnTheBrake = function* (c) {
  yield* waitFlag(c, 'air-up');
  yield* go(c, 24);
  c.flag('braking');
  yield* wait(c, 900);
};
/** @type {import('../../kit.mjs').Script} */
const airCarriesUpTheDraught = function* (c) {
  yield* go(c, 6.6);
  c.flag('air-ready');
  yield* waitFlag(c, 'mounted');
  yield* until(c, () => c.tx >= 8, IN_RIGHT, 120, 'Air into the draught');
  yield* until(c, () => c.me.y < 6 * TILE, 0, 900, 'Air and Earth up the weak draught');
};
/** @type {import('../../kit.mjs').Script} */
const earthMountsAtTheDraught = function* (c) {
  yield* go(c, 5);
  yield* waitFlag(c, 'air-ready');
  for (let t = 0; t < 90 && !(c.me.grounded === 1 && c.bottom < 19.5 * TILE && t > 5); t++) {
    const goal = c.player('air').x / TILE + 10 / TILE;
    yield IN_JUMP | (c.tx < goal - 0.05 ? IN_RIGHT : c.tx > goal + 0.05 ? IN_LEFT : 0);
  }
  if (c.bottom >= 19.5 * TILE) throw new Error('Earth did not get onto Air\'s head');
  c.flag('mounted');
  yield* until(c, () => c.bottom <= 8 * TILE, 0, 900, 'Earth carried up the weak draught');
};
/** @type {import('../../kit.mjs').Script} */
const airRidesTheShaftAlone = function* (c) {
  yield* go(c, 19.5);
  // try to get out onto the shelf from every height the wind reaches
  yield* until(c, () => c.me.grounded === 1 && c.bottom === 8 * TILE, (c.state.tick & 64) ? IN_LEFT : IN_RIGHT, 900, 'Air onto the shelf');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      scripts: { earth, air },
      shortcuts: [
        { name: 'Air holds the cap itself and runs for the gate', scripts: { earth: earthStaysDown, air: airHoldsTheCap }, maxTicks: 2400 },
        { name: 'Earth stills the wind from the brake while Air goes for the turbine', scripts: { earth: earthOnTheBrake, air: airUpFirst }, maxTicks: 2400 },
        { name: 'Air carries Earth up the weak draught', scripts: { earth: earthMountsAtTheDraught, air: airCarriesUpTheDraught }, maxTicks: 1500 },
        { name: 'Air rides the shaft alone onto the shelf', scripts: { earth: earthStaysDown, air: airRidesTheShaftAlone }, maxTicks: 1500 },
      ],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Rides Air up the shaft and jumps onto the shelf; gives the cap up so Air can fly, then takes it back to open the gate and let Air down.',
      air: 'Carries Earth up, flies up the second draught, latches Earth\'s door at the turbine and comes down the shaft while Earth holds the cap.',
    },
  },
};
