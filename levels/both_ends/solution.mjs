// Both Ends: one stone is the heavy key at both ends of the lift.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const F = 4000;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * TILE) < 2;
const keyLowOn = (c) => c.ent('keyLow').s.on === 1;
const stoneDown = (c) => c.ent('stoneLow').s.on === 1;
const gateOpen = (c) => c.ent('gate').s.open >= 120;
const frozen = (c) => c.ent('pool').s.on === 1;

/** Ride the one-wide lift from the hall to the loft. */
function* rideUp(c, to = 6) {
  yield* go(c, 5);
  yield* until(c, () => liftAt(c, 19), 0, F, 'the lift at the bottom');
  yield* until(c, () => Math.abs(c.cx - (3 * TILE + 16)) < 4, IN_LEFT, 120, 'onto the lift');
  yield* until(c, () => c.bottom <= 6 * TILE + 1 && c.me.grounded === 1, 0, F, 'the lift at the top');
  yield* go(c, to);
}

/** Hop over the sludge under the gate, from x 22 to x 24. */
function* overSludge(c) {
  yield* go(c, 22);
  yield* jump(c, 1, { hold: 12, steerUntil: 24 });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // mount Fire, who waits at x 10
  yield* waitFlag(c, 'fireReady');
  yield* go(c, 8.6);
  yield* jump(c, 1, { steerUntil: 10 });
  c.flag('earthAboard');
  yield* until(c, () => c.has('ferried'), 0, F, 'the ferry');
  yield* jump(c, 1, { steerUntil: 18 });
  yield* go(c, 18);
  c.flag('earthOn');
  yield* until(c, () => stoneDown(c), 0, F, 'the stone to come down');
  // back onto Fire, who waits at x 17
  yield* waitFlag(c, 'fireBack');
  yield* jump(c, -1, { steerUntil: 17 });
  c.flag('earthAboard2');
  yield* until(c, () => c.has('ferried2'), 0, F, 'the ferry home');
  yield* jump(c, -1, { steerUntil: 8 });
  yield* rideUp(c);
  c.flag('earthUp');
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* go(c, 18);
  c.flag('earthHigh');
  yield* until(c, () => c.has('fireHome') && c.has('waterHome'), 0, F, 'the others home');
  yield* go(c, 19);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 10);
  c.flag('fireReady');
  yield* waitFlag(c, 'earthAboard');
  yield* go(c, 17);
  c.flag('ferried');
  yield* until(c, () => c.has('earthOn'), 0, F, 'earth on the key');
  yield* go(c, 16);
  yield* until(c, () => stoneDown(c), 0, F, 'the stone down');
  yield* go(c, 17);
  c.flag('fireBack');
  yield* waitFlag(c, 'earthAboard2');
  yield* go(c, 9);
  c.flag('ferried2');
  yield* wait(c, 30);
  yield* until(c, () => c.has('earthUp'), 0, F, 'earth up');
  yield* rideUp(c);
  yield* until(c, () => c.has('earthHigh') && gateOpen(c) && frozen(c), 0, F, 'the gate');
  yield* go(c, 17);
  yield* overSludge(c);
  yield* go(c, 30);
  c.flag('fireHome');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* until(c, () => keyLowOn(c), 0, F, 'the lift to run');
  yield* rideUp(c, 16);
  c.flag('waterPad');
  yield* until(c, () => c.has('earthHigh') && gateOpen(c), 0, F, 'the gate');
  yield* until(c, () => c.has('fireHome') || c.player('fire').x > 24 * TILE, 0, F, 'fire across');
  yield* overSludge(c);
  yield* go(c, 32);
  c.flag('waterHome');
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => keyLowOn(c) && c.me.y < 0 + 1e9 && c.player('water').y < 10 * TILE, 0, F, 'water up');
  yield* rideUp(c, 9);
  yield* until(c, () => frozen(c), 0, F, 'the pool to freeze');
  yield* overSludge(c);
  yield* go(c, 28);
  yield* until(c, () => stoneDown(c), 0, F, 'the stone to go down');
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth', 'air'],
      scripts: { fire, water, earth, air },
    },
  ],
  roles: {
    'fire,water,earth,air': {
      fire: 'Carries Earth over the lava to the lift key, and back again once the stone has taken her place.',
      water: 'Freezes the pool upstairs so Earth can reach the door key.',
      earth: 'Holds the lift for the others, then holds the door for them once the stone is down.',
      air: 'Spins the turbine that sends the stone down.',
    },
  },
};
