// Plate Spinner: Air keeps two turbine clocks spinning so the slow lift carries Fire and Water up;
// up top Water wades the pool and freezes it from the far bank, Fire crosses and lights the torch,
// and the torch starts the breeze that brings Air up after them. Water holds the ice for Air too.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until } from '../../kit.mjs';

const LIFT_TOP = 5 * TILE;
const liftUp = (c) => c.ent('lift').s.y <= LIFT_TOP;
const ridersOff = (c) => c.player('fire').x > 22.6 * TILE && c.ent('pad').s.on === 1;
const allHome = (c) => c.state.players.every((p) => p.inDoor);

/** Air: spin both turbines in turn (touching one winds it) until `done`. */
function* juggle(c, done) {
  let side = 0;
  for (let n = 0; n < 40 && !done(c); n++) {
    yield* go(c, side ? 4 : 16, { tol: 6 });
    side ^= 1;
  }
  if (!done(c)) throw new Error('juggle never finished');
}

/** A full jump to the right that steers until landing past tile x. */
function* hopTo(c, x, dir = 1) {
  const b = dir > 0 ? IN_RIGHT : IN_LEFT;
  for (let t = 0; t < 12; t++) yield b | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && (dir > 0 ? c.tx >= x - 0.5 : c.tx <= x + 0.5), b, 300, `${c.me.element} to land past ${x}`);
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

/** Jump straight up for a gem overhead. */
function* hop(c) {
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

function* water(c) {
  yield* go(c, 24);
  yield* hop(c); // her gem, over the annex floor
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to reach the top');
  yield* go(c, 31); // wades her own pool to the freeze pad on the far bank
  yield* until(c, () => c.player('air').x > 32 * TILE, 0, 3000, 'Air to cross the ice');
  yield* go(c, 34);
  yield* until(c, () => allHome(c), 0, 3000, 'everyone home');
}

function* fire(c) {
  yield* go(c, 9);
  yield* hop(c); // his gem, over the start
  yield* until(c, () => aboard(c, 'water'), 0, 900, 'Water to board');
  yield* go(c, 20.3, { tol: 4 });
  yield* until(c, () => liftUp(c), 0, 3000, 'the lift to reach the top');
  yield* go(c, 23);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, 1200, 'the pool to freeze');
  yield* go(c, 30);
  yield* hopTo(c, 32.5); // over Water on the pad
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  yield* go(c, 38);
  yield* until(c, () => allHome(c), 0, 3000, 'everyone home');
}

function* air(c) {
  yield* until(c, () => aboard(c, 'fire') && aboard(c, 'water'), 0, 900, 'the riders');
  yield* juggle(c, (c2) => liftUp(c2) && ridersOff(c2));
  yield* go(c, 18);
  yield* hopTo(c, 23); // over the lift's empty notch
  yield* go(c, 25);
  yield* hop(c); // her gem, high in the annex, while the others light the torch
  yield* go(c, 23);
  yield* hopTo(c, 18, -1);
  yield* until(c, () => c.ent('breeze').s.on === 1, 0, 1500, 'the breeze');
  yield* rideUp(c, 2, 4, 3.6);
  yield* go(c, 18);
  yield* hopTo(c, 23); // over the lift shaft, open again now the lift has sunk
  yield* go(c, 30);
  yield* hopTo(c, 32.5); // over Water on the pad
  yield* go(c, 36);
  yield* until(c, () => allHome(c), 0, 3000, 'everyone home');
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
      water: 'Rides the lift up, wades her pool and holds the freeze pad on its far bank for Fire and then for Air.',
      air: 'Stays at the bottom and keeps both turbines spinning, running between them, until the lift is up; then rides the breeze and crosses the ice.',
    },
  },
};
