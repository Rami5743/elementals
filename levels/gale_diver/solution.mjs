// Gale Diver: a strength-4 gale lifts even Earth, and a Down press dives him straight back down
// through it, while Air is held at its top for as long as it blows. The gale blows only while the
// stone sits on the heavy plate at its foot, so once Earth is up it can only be stilled from below:
// he dives down the wind he rode up, and Air hovers at its top to hold his door open.
import { FOREVER, IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, holdAt, jump, leap, steerTo, until, wait } from '../../kit.mjs';

const P = (c, el) => c.player(el);
const ent = (c, id) => c.ent(id).s;
const W = { earth: 26, air: 20 };
export const tileX = (c, el) => (P(c, el).x + W[el] / 2) / TILE - 0.5;
export const penOpen = (c) => ent(c, 'pen').on === 1 || ent(c, 'pen').open >= 1;
export const galeOn = (c) => ent(c, 'gale').on === 1;
export const stoneOnFoot = (c) => Math.abs(ent(c, 'stone').x - 13 * TILE) <= 8 && ent(c, 'stone').y >= 18 * TILE - 4;
export const airGateOpen = (c) => ent(c, 'airgate').on === 1;
export const upstairs = (c, el) => P(c, el).y + 30 <= 8 * TILE + 2;
export const downstairs = (c, el) => P(c, el).y >= 15 * TILE;
export const gotGem = (c, el) => c.state.gems[el] >= 1;
const UP_X = 19.5; // the middle of the gale's two columns

/** Into the gale from where we stand, up to its roof, and out onto the upper floor at x. */
export function* rideUp(c, x) {
  yield* until(c, () => galeOn(c), 0, FOREVER, 'the gale to blow');
  yield* go(c, UP_X, { noHop: true });
  yield* until(c, () => c.me.y < 5 * TILE + 4, 0, 900, 'the gale to lift me to its roof');
  yield* steerTo(c, x);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing upstairs');
  yield* go(c, x);
}

/** Earth: from the left upper floor into the gale, then dive (Down) to its foot and step out right. */
export function* dive(c) {
  yield* go(c, 18.2);
  yield* until(c, () => c.me.grounded === 0 && tileX(c, 'earth') > 19, IN_RIGHT, 120, 'into the gale');
  yield* wait(c, 10, IN_RIGHT); // airtime: a pound counts only once coyote time has run out
  yield* until(c, () => c.me.pound === 1 || c.me.vy > 4, IN_DOWN, 20, 'the dive to start');
  yield* until(c, () => c.me.grounded === 1 && downstairs(c, 'earth'), 0, 240, 'the foot of the gale');
  yield* go(c, 23);
}

/** @type {import('../../kit.mjs').Companion} */
const earth = [
  {
    say: 'Waiting for Air to open the pen',
    done: (c) => penOpen(c) || stoneOnFoot(c) || upstairs(c, 'earth'),
    *run(c) {
      yield* until(c, () => penOpen(c), 0, FOREVER, 'the pen to open');
    },
  },
  {
    say: 'Pushing the stone onto the gale\'s foot plate',
    done: (c) => stoneOnFoot(c) || upstairs(c, 'earth'),
    *run(c) {
      if (tileX(c, 'earth') > ent(c, 'stone').x / TILE) yield* leap(c, ent(c, 'stone').x / TILE - 2); // back behind the stone
      // push, guarding on my own position: the stone's left edge reaches the plate when I am 13 px short of it
      yield* until(c, () => c.me.x + 26 >= 13 * TILE - 1, IN_RIGHT, 900, 'the stone on the plate');
    },
  },
  {
    say: 'Riding the gale up',
    done: (c) => upstairs(c, 'earth'),
    *run(c) {
      yield* leap(c, 15); // over the stone
      yield* until(c, () => upstairs(c, 'air'), 0, FOREVER, 'Air up first');
      yield* rideUp(c, 15);
    },
  },
  {
    say: 'Standing on the loft plate to open Air\'s gate',
    done: (c) => airGateOpen(c) || downstairs(c, 'earth'),
    *run(c) {
      yield* go(c, 4);
      yield* until(c, () => airGateOpen(c), 0, 120, 'the gate to latch');
    },
  },
  {
    say: 'Diving down the gale',
    done: (c) => downstairs(c, 'earth'),
    *run(c) {
      yield* dive(c);
    },
  },
  {
    say: 'Going home through the door Air holds',
    done: () => false,
    *run(c) {
      yield* until(c, () => ent(c, 'earthgate').open >= 0.99 || ent(c, 'earthgate').on === 1, 0, FOREVER, 'Air on the cap plate');
      yield* go(c, 35);
      yield* until(c, () => false, 0, FOREVER, 'everyone home');
    },
  },
];

/** @type {import('../../kit.mjs').Companion} */
const air = [
  {
    say: 'Spinning the turbine to open the stone\'s pen',
    done: (c) => penOpen(c),
    *run(c) {
      yield* go(c, 10);
      yield* until(c, () => penOpen(c), 0, 60, 'the pen to latch');
    },
  },
  {
    say: 'Riding the gale up first',
    done: (c) => upstairs(c, 'air'),
    *run(c) {
      yield* go(c, 22);
      yield* rideUp(c, 24);
    },
  },
  {
    say: 'Holding Earth\'s door open from the top of the gale',
    done: (c) => P(c, 'earth').inDoor === 1,
    *run(c) {
      yield* until(c, () => downstairs(c, 'earth') && airGateOpen(c), 0, FOREVER, 'Earth down the gale');
      yield* go(c, 21.4);
      yield* until(c, () => c.me.grounded === 0, IN_LEFT, 60, 'into the gale');
      yield* holdAt(c, UP_X, () => P(c, 'earth').inDoor === 1, FOREVER, 'Earth home');
    },
  },
  {
    say: 'Going home',
    done: () => false,
    *run(c) {
      if (!upstairs(c, 'air') || c.me.grounded === 0) {
        yield* steerTo(c, 23);
        yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
      }
      yield* go(c, 35);
      yield* until(c, () => false, 0, FOREVER, 'everyone home');
    },
  },
];

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['earth', 'air'],
      companions: { earth, air },
      shortcuts: [],
    },
  ],
  roles: {
    'earth,air': {
      earth: 'Pushes the stone onto the gale\'s foot plate, rides up to latch Air\'s gate, and dives back down the gale.',
      air: 'Spins the turbine that opens the stone\'s pen, and hovers at the top of the gale to hold Earth\'s door open.',
    },
  },
};
