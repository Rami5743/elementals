// Plate Spinner: Air keeps two turbine clocks spinning so the slow lift carries Fire and Water up;
// up top Water freezes the pool, Fire lights the torch, and the torch starts the breeze that brings
// Air up after them.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until } from '../../kit.mjs';

const LIFT_TOP = 5 * TILE;
const liftUp = (c) => c.ent('lift').s.y <= LIFT_TOP;
const ridersOff = (c) => c.player('fire').x > 23 * TILE && c.player('water').x < 19 * TILE;

/** Run to the turbine at tile x (touching it winds it). */
function* wind(c, x) {
  yield* go(c, x, { tol: 6 });
}

/** Air: spin both turbines in turn until `done`. */
function* juggle(c, done) {
  let side = 0;
  for (let n = 0; n < 40 && !done(c); n++) {
    yield* wind(c, side ? 4 : 16);
    side ^= 1;
  }
  if (!done(c)) throw new Error('juggle never finished');
}

/** Ride a fan straight up at tile x until the feet are above row `row`, then step to tile `to`. */
function* rideUp(c, x, row, to) {
  yield* go(c, x, { tol: 3 });
  yield* until(c, () => c.bottom <= row * TILE - 4, 0, 900, 'the breeze to lift Air');
  yield* until(c, () => c.me.grounded === 1 && c.tx >= to - 0.3, to > c.tx ? IN_RIGHT : IN_LEFT, 600, 'Air to land on the top floor');
}

const aboard = (c, el) => {
  const p = c.player(el);
  return p.x >= 20 * TILE && p.x + 22 <= 22 * TILE && p.grounded === 1;
};

function* fire(c) {
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to reach the top');
  yield* go(c, 23);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 1200, 'the pool to freeze');
  yield* go(c, 31);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  yield* go(c, 34);
  yield* until(c, () => false || c.me.inDoor === 1 && c.state.players.every((p) => p.inDoor), 0, 3000, 'everyone home');
}

function* water(c) {
  yield* until(c, () => aboard(c, 'fire'), 0, 900, 'Fire to board');
  yield* go(c, 20.3, { tol: 4 });
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to reach the top');
  yield* go(c, 17);
  yield* until(c, () => c.ent('torch').s.on === 1 && c.player('fire').x > 30 * TILE, 0, 1500, 'Fire to light the torch');
  yield* go(c, 36);
  yield* until(c, () => c.state.players.every((p) => p.inDoor), 0, 3000, 'everyone home');
}

function* air(c) {
  yield* until(c, () => aboard(c, 'fire') && aboard(c, 'water'), 0, 900, 'the riders');
  yield* juggle(c, (c2) => liftUp(c2) && ridersOff(c2));
  yield* until(c, () => c.ent('breeze').s.on === 1, 0, 1500, 'the breeze');
  yield* rideUp(c, 2, 4, 3.6);
  yield* go(c, 5);
  yield* until(c, () => c.state.players.every((p) => p.inDoor), 0, 3000, 'everyone home');
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water,air': {
      fire: 'Rides the lift up, crosses the frozen pool and lights the torch that starts the breeze for Air.',
      water: 'Rides the lift up and holds the freeze pad so Fire can cross the pool.',
      air: 'Stays at the bottom and keeps both turbines spinning, running between them, until the lift is up; then rides the breeze.',
    },
  },
};
