// Plate Spinner: Air keeps two turbine clocks spinning so the slow lift carries Fire and Water up;
// up top Water wades the pool and freezes it from the far bank, Fire crosses and lights the torch,
// and the torch starts the breeze that brings Air up after them. Water holds the ice for Air too.
import { FOREVER, IN_LEFT, IN_RIGHT, IN_JUMP, TILE, climbOnto, go, until } from '../../kit.mjs';

const LIFT_TOP = 5 * TILE;
export const liftUp = (c) => c.ent('lift').s.y <= LIFT_TOP;
export const ridersOff = (c) => c.player('fire').x > 22.6 * TILE && c.ent('pad').s.on === 1;
export const allHome = (c) => c.state.players.every((p) => p.inDoor);

/** Air: spin both turbines in turn (touching one winds it) until `done`. */
export function* juggle(c, done) {
  let side = 0;
  for (let n = 0; n < 40 && !done(c); n++) {
    yield* go(c, side ? 4 : 16, { tol: 6 });
    side ^= 1;
  }
  if (!done(c)) throw new Error('juggle never finished');
}

/** A full jump to the right that steers until landing past tile x. */
export function* hopTo(c, x, dir = 1) {
  const b = dir > 0 ? IN_RIGHT : IN_LEFT;
  for (let t = 0; t < 12; t++) yield b | IN_JUMP;
  yield* until(c, () => c.me.grounded === 1 && (dir > 0 ? c.tx >= x - 0.5 : c.tx <= x + 0.5), b, 300, `${c.me.element} to land past ${x}`);
}

/** Ride a fan straight up at tile x until the feet are above row `row`, then step to tile `to`. */
export function* rideUp(c, x, row, to) {
  yield* go(c, x, { tol: 3 });
  yield* until(c, () => c.bottom <= row * TILE - 4, 0, 900, 'the breeze to lift Air');
  yield* until(c, () => c.me.grounded === 1 && c.tx >= to - 0.3, to > c.tx ? IN_RIGHT : IN_LEFT, 600, 'Air to land on the top floor');
}

export const aboard = (c, el) => {
  const p = c.player(el);
  return p.x >= 20 * TILE && p.x + 22 <= 22 * TILE && p.grounded === 1;
};

/** Jump straight up for a gem overhead. */
export function* hop(c) {
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
}

export function* water(c) {
  yield* go(c, 24);
  yield* hop(c); // her gem, over the annex floor
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to reach the top');
  yield* go(c, 31); // wades her own pool to the freeze pad on the far bank
  yield* until(c, () => c.player('air').x > 32 * TILE, 0, FOREVER, 'Air to cross the ice');
  yield* go(c, 34);
  yield* until(c, () => allHome(c), 0, FOREVER, 'everyone home');
}

export function* fire(c) {
  yield* go(c, 9);
  yield* hop(c); // his gem, over the start
  yield* until(c, () => aboard(c, 'water'), 0, 900, 'Water to board');
  yield* go(c, 20.3, { tol: 4 });
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to reach the top');
  yield* go(c, 23);
  yield* until(c, () => c.ent('pool').s.on === 1, 0, FOREVER, 'the pool to freeze');
  yield* go(c, 30);
  yield* hopTo(c, 32.5); // over Water on the pad
  yield* until(c, () => c.ent('torch').s.on === 1, IN_RIGHT, 120, 'the torch');
  yield* go(c, 38);
  yield* until(c, () => allHome(c), 0, FOREVER, 'everyone home');
}

export function* air(c) {
  yield* until(c, () => aboard(c, 'fire') && aboard(c, 'water'), 0, 900, 'the riders');
  yield* airFromTheJuggle(c);
}

/** Air's part from the juggle on (also where she picks up again after a mistake). */
export function* airFromTheJuggle(c) {
  yield* juggle(c, (c2) => liftUp(c2) && ridersOff(c2));
  yield* go(c, 18);
  yield* hopTo(c, 23); // over the lift's empty notch
  yield* go(c, 25);
  yield* hop(c); // her gem, high in the annex, while the others light the torch
  yield* go(c, 23);
  yield* hopTo(c, 18, -1);
  yield* until(c, () => c.ent('breeze').s.on === 1, 0, FOREVER, 'the breeze');
  yield* rideUp(c, 2, 4, 3.6);
  yield* go(c, 18);
  yield* hopTo(c, 23); // over the lift shaft, open again now the lift has sunk
  yield* until(c, () => c.ent('pool').s.on === 1, 0, FOREVER, 'the pool to be ice');
  yield* go(c, 30);
  yield* hopTo(c, 32.5); // over Water on the pad
  yield* go(c, 36);
  yield* until(c, () => allHome(c), 0, FOREVER, 'everyone home');
}

// ---- shortcuts that must fail ----------------------------------------------------------------

/** Everyone rides: Air winds the far turbine, then the near one, and climbs aboard on Fire's head. */
function* airRidesToo(c) {
  yield* until(c, () => aboard(c, 'fire') && aboard(c, 'water'), 0, 900, 'the riders');
  yield* go(c, 4, { tol: 6 }); // the far clock first
  yield* go(c, 16, { tol: 6 }); // then the one by the lift
  yield* go(c, 18.5);
  yield* climbOnto(c, 'fire', -1);
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to carry everyone up');
}
function* fireRidesWithAir(c) {
  yield* until(c, () => aboard(c, 'water'), 0, 900, 'Water to board');
  yield* go(c, 20.3, { tol: 4 });
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to reach the top');
}
function* waterRidesWithAir(c) {
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to reach the top');
}

/** Water wades the pool with Fire on her head instead of freezing it. */
function* waterFerries(c) {
  yield* go(c, 21);
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to reach the top');
  yield* go(c, 22);
  yield* until(c, () => c.player('fire').y + 30 <= c.me.y + 1 && c.player('fire').grounded === 1, 0, 600, 'Fire on her head');
  yield* go(c, 31); // through her own water, under the low roof
  yield* until(c, () => c.player('fire').x > 30 * TILE, 0, FOREVER, 'Fire to come across');
}
function* fireRidesWater(c) {
  yield* until(c, () => aboard(c, 'water'), 0, 900, 'Water to board');
  yield* go(c, 20.3, { tol: 4 });
  yield* until(c, () => liftUp(c), 0, FOREVER, 'the lift to reach the top');
  yield* until(c, () => c.player('water').x >= 21.6 * TILE && c.player('water').grounded === 1, 0, 600, 'Water at the pool');
  yield* climbOnto(c, 'water', -1);
  yield* until(c, () => c.me.x > 30 * TILE, 0, 1200, 'Fire to be carried over the pool'); // stands still on her head
  yield* go(c, 33);
}

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'air'],
      scripts: { fire, water, air },
      shortcuts: [
        { name: 'Air winds both clocks and rides up with the others', scripts: { fire: fireRidesWithAir, water: waterRidesWithAir, air: airRidesToo }, maxTicks: 3000 },
        { name: 'Water wades the pool with Fire on her head', scripts: { fire: fireRidesWater, water: waterFerries, air }, maxTicks: 4000 },
      ],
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
