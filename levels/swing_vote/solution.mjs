// Swing Vote (Fire + Air). One rope: pan A (2 wide) runs from the deck down to the low landing,
// pan B (1 wide, on a 2:1 snatch block, with a weight of its own) runs from the deck up to the
// cage. On the rope Air pulls a half, Fire and the crate one each, and B's side counts half of
// what it carries plus half of its own weight. So Fire lifts Air, the crate alone only ties with
// Fire, and the crate with Air on it lifts Fire.
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';

const DOWN = 10 * TILE;                       // A's full drop
const ropeD = (c) => c.ent('rope').s.d;
const ropeAt = (c, d) => Math.abs(ropeD(c) - d) < 1;
const grounded = (c) => c.me.grounded === 1;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * TILE) < 1;

/** Ride the service lift from the low landing up to the deck. */
function* liftUp(c) {
  yield* go(c, 21);
  yield* until(c, () => !liftAt(c, 20), 0, 1200, 'the lift to leave the bottom');
  yield* until(c, () => liftAt(c, 20), 0, 1200, 'the lift to come down');
  yield* until(c, () => c.tx >= 23.35, IN_RIGHT, 120, 'Fire onto the lift');
  yield* until(c, () => liftAt(c, 8) && grounded(c), 0, 600, 'the lift to reach the deck');
  yield* go(c, 21, { noHop: true });
}

/** Push the crate left until its left edge is at or left of `px`, or it starts to fall. */
function* pushLeft(c, px, stopAt, what) {
  const y0 = c.ent('crate').s.y;
  yield* until(c, () => c.ent('crate').s.x <= px || c.ent('crate').s.y > y0 + 4 || c.tx <= stopAt, IN_LEFT, 900, what);
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Onto B, the lightweight passenger.
  yield* go(c, 18.5, { noHop: true });
  c.flag('airOnB');
  // 2. Fire on A sends her up to the cage.
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 1200, 'the ride up to the cage');
  // 3. Throw the crate down the hole.
  yield* go(c, 16.5, { noHop: true });
  yield* pushLeft(c, -1, 13.15, 'the crate to go down the hole');
  yield* until(c, () => c.ent('crate').s.y >= 7 * TILE - 30, 0, 300, 'the crate to land on the deck');
  c.flag('crateDown');
  // 4. Back onto B: once Fire steps off A, her half and B's own weight bring it down.
  yield* go(c, 18.5, { noHop: true });
  c.flag('airBackOnB');
  yield* until(c, () => ropeAt(c, 0) && grounded(c), 0, 1500, 'the ride back down');
  // 5. Off B to the left, and the crate out of its hole towards A.
  yield* go(c, 13.5, { noHop: true });
  c.flag('airOffB');
  yield* pushLeft(c, 9 * TILE, 9.2, 'the crate along the deck');
  // 6. Once Fire stands on B, the crate onto A (a tie), then Air beside it (the casting half).
  yield* waitFlag(c, 'fireOnB');
  yield* pushLeft(c, 7 * TILE + 3, 8.4, 'the crate onto A');
  yield* wait(c, 4);
  yield* leap(c, 6);                                     // over it onto A's near half
  yield* jump(c, 0);                                     // her gem, over A
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 1500, 'the ride down with the crate');
  // 7. Fire has lit the torch and stands in the key: out through the gate. The crate alone
  //    ties with Fire, so he stays up in the key after she has gone.
  yield* until(c, () => c.ent('gate').s.open >= 60, 0, 1500, 'the gate');
  yield* go(c, 2, { noHop: true });
  c.flag('airHome');
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. Once Air stands on B, onto A: Fire outweighs her and rides down to the low landing.
  yield* waitFlag(c, 'airOnB');
  yield* go(c, 6.5, { noHop: true });
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 1200, 'the ride down');
  // 2. Hold A down until the crate is thrown and Air is back on B, then step off.
  yield* until(c, () => c.has('crateDown') && c.has('airBackOnB'), 0, 3000, 'Air to throw the crate');
  yield* go(c, 8, { noHop: true });
  // 3. Down to the floor, up the service lift, along the deck to B.
  yield* go(c, 20, { noHop: true });
  yield* jump(c, 0);                                     // his gem, over the landing
  yield* liftUp(c);
  yield* until(c, () => c.has('airOffB') && ropeAt(c, 0), 0, 2000, 'B free at the deck');
  yield* go(c, 18.5, { noHop: true });
  c.flag('fireOnB');
  // 4. Air's half tips the rope: up to the cage, light the torch, home.
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 2000, 'the ride up to the cage');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 300, 'the torch');
  yield* go(c, 18.5, { noHop: true });                   // back into the key
  yield* waitFlag(c, 'airHome');
  yield* go(c, 21, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    { elements: ['fire', 'air'], scripts: { fire, air } },
  ],
  roles: {
    'fire,air': {
      fire: 'The counterweight that sends Air up, then the passenger the crate and Air send up; lights the torch.',
      air: 'Rides up to throw the crate down, then casts the half that tips the rope.',
    },
  },
};
