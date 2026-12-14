// Swing Vote (Fire + Air). One rope: pan A (2 wide) runs from the deck down to the low landing,
// pan B (2 wide, on a 2:1 snatch block, with a weight of 1 of its own) runs from the deck up to
// the cage. On the rope Air pulls a half, Fire and the crate one each, and B's side counts half
// of what it carries plus half of its own weight. So Fire on A (1) lifts Air on B (0.75), the
// crate on A (1) only ties with Fire on B (1), and the crate with Air beside it (1.5) lifts him.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, wait, waitFlag } from '../../kit.mjs';
import { climbAboard } from '../_lib.mjs';

const DOWN = 8 * TILE;                        // A's full drop
const CAGE_FLOOR = 4 * TILE;
const ropeD = (c) => c.ent('rope').s.d;
const ropeAt = (c, d) => Math.abs(ropeD(c) - d) < 1;
const grounded = (c) => c.me.grounded === 1;
const liftAt = (c, row) => Math.abs(c.ent('lift').s.y - row * TILE) < 1;

/** Ride the service lift from the low landing up to the deck. */
function* liftUp(c) {
  yield* go(c, 21);
  yield* until(c, () => !liftAt(c, 18), 0, 1200, 'the lift to leave the bottom');
  yield* until(c, () => liftAt(c, 18), 0, 1200, 'the lift to come down');
  yield* until(c, () => c.tx >= 23.6, IN_RIGHT, 120, 'onto the lift');
  yield* until(c, () => liftAt(c, 8) && grounded(c), 0, 600, 'the lift to reach the deck');
  yield* go(c, 21, { noHop: true });
}

/** Push the crate left until its left edge is at or left of `px`, or it starts to fall. */
function* pushLeft(c, px, stopAt, what) {
  const y0 = c.ent('crate').s.y;
  yield* until(c, () => c.ent('crate').s.x <= px || c.ent('crate').s.y > y0 + 4 || c.tx <= stopAt, IN_LEFT, 900, what);
}

/** In the cage: push the crate down the hole onto the deck. */
function* throwCrate(c) {
  yield* go(c, 16.5, { noHop: true });
  yield* pushLeft(c, -1, 13.15, 'the crate to go down the hole');
  yield* until(c, () => c.ent('crate').s.y >= 7 * TILE - 30, 0, 300, 'the crate to land on the deck');
  c.flag('crateDown');
}

/** From the deck right of the drop hole: the crate along to A, onto A once Fire is on B, and the vote. */
function* airCastsTheVote(c, { vote = true } = {}) {
  yield* go(c, 13.5, { noHop: true });
  c.flag('airOffB');
  yield* pushLeft(c, 9 * TILE, 9.2, 'the crate along the deck');
  yield* waitFlag(c, 'fireOnB');
  yield* pushLeft(c, 7 * TILE + 3, 8.4, 'the crate onto A');   // the crate alone only ties with Fire
  if (!vote) { yield* go(c, 9, { noHop: true }); return; }
  yield* wait(c, 4);
  yield* leap(c, 6);                                     // over it onto A's near half: the casting half
  yield* jump(c, 0);                                     // her gem, over A
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 1500, 'the ride down with the crate');
  // Fire has lit the torch and stands in the key: out through the gate. The crate alone ties
  // with Fire, so he stays up in the key after she has gone.
  yield* until(c, () => c.ent('gate').s.open >= 60, 0, 1500, 'the gate');
  yield* go(c, 2, { noHop: true });
  c.flag('airHome');
}

/** Fire on B at the deck: wait for the ride up, light the torch, stand in the key, home. */
function* fireRidesUp(c) {
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 2000, 'the ride up to the cage');
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 300, 'the torch');
  yield* go(c, 18, { noHop: true });                   // back into the key
  yield* waitFlag(c, 'airHome');
  yield* go(c, 21, { noHop: true });
}

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  // 1. Onto B, the lightweight passenger.
  yield* go(c, 18, { noHop: true });
  c.flag('airOnB');
  // 2. Fire on A sends her up to the cage.
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 1200, 'the ride up to the cage');
  // 3. Throw the crate down the hole.
  yield* throwCrate(c);
  // 4. Back onto B: once Fire steps off A, her half and B's own weight bring it down.
  yield* go(c, 18, { noHop: true });
  c.flag('airBackOnB');
  yield* until(c, () => ropeAt(c, 0) && grounded(c), 0, 1500, 'the ride back down');
  // 5. The crate to A, and the vote.
  yield* airCastsTheVote(c);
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
  yield* go(c, 18, { noHop: true });
  c.flag('fireOnB');
  // 4. Air's half tips the rope: up to the cage, light the torch, stand in the key, home.
  yield* fireRidesUp(c);
};

// ---- Shortcuts that must fail ----

/** Jump straight up off a partner's head and steer onto the cage floor beside B's shaft. */
function* jumpIntoTheCage(c, dir) {
  let top = c.bottom;
  for (let t = 0; t < 90; t++) {
    yield (t < 20 ? IN_JUMP : 0) | (t > 12 ? dir : 0);
    top = Math.min(top, c.bottom);
    if (t > 4 && grounded(c)) break;
  }
  yield* wait(c, 10);
  if (c.bottom !== CAGE_FLOOR) {
    throw new Error(`${c.me.element} could not reach the cage from a head (feet rose to ${top - CAGE_FLOOR} px below the cage floor)`);
  }
}

/** Air stands on Fire's head on B at the deck and jumps into the cage, skipping her ride up. */
const airBoostedUp = function* (c) {
  yield* go(c, 20, { noHop: true });
  c.flag('airBeside');
  yield* waitFlag(c, 'fireOnB');
  yield* wait(c, 20);
  yield* climbAboard(c, 'fire');
  yield* jumpIntoTheCage(c, IN_RIGHT);
  yield* throwCrate(c);
  yield* go(c, 18, { noHop: true });                   // down B's shaft, onto Fire's head
  yield* until(c, () => c.bottom > 6 * TILE && grounded(c), IN_LEFT, 300, 'down onto the deck');
  yield* airCastsTheVote(c);
};
const fireWaitsOnB = function* (c) {
  yield* waitFlag(c, 'airBeside');
  yield* go(c, 18, { noHop: true });
  c.flag('fireOnB');
  yield* fireRidesUp(c);
};

/** Fire stands on Air's head on B at the deck and jumps into the cage: he would push the crate down himself. */
const fireBoostedUp = function* (c) {
  yield* waitFlag(c, 'airOnB');
  yield* go(c, 17, { noHop: true });
  yield* wait(c, 20);
  yield* climbAboard(c, 'air');
  yield* jumpIntoTheCage(c, IN_LEFT);
  yield* until(c, () => c.ent('torch').s.on === 1, IN_LEFT, 300, 'the torch');
  yield* throwCrate(c);
  c.flag('fireOnB');
  yield* until(c, () => ropeAt(c, DOWN), 0, 2000, 'B to come up empty');
  yield* go(c, 18, { noHop: true });
  yield* waitFlag(c, 'airHome');
  yield* go(c, 21, { noHop: true });
};
const airUnderFire = function* (c) {
  yield* go(c, 18, { noHop: true });
  c.flag('airOnB');
  yield* waitFlag(c, 'crateDown');
  yield* airCastsTheVote(c);
};

/** Air jumps from B at the deck straight up its shaft into the cage, without a ride. */
const airJumpsUpTheShaft = function* (c) {
  yield* go(c, 18, { noHop: true });
  yield* wait(c, 10);
  yield* jumpIntoTheCage(c, IN_LEFT);
  yield* throwCrate(c);
};
const fireWaits = function* (c) { yield* wait(c, 600); };

/** The crate alone on A against Fire on B: without Air's half it is a tie and nobody moves. */
const airWithholdsHerVote = function* (c) {
  yield* go(c, 18, { noHop: true });
  c.flag('airOnB');
  yield* until(c, () => ropeAt(c, DOWN) && grounded(c), 0, 1200, 'the ride up to the cage');
  yield* throwCrate(c);
  yield* go(c, 18, { noHop: true });
  c.flag('airBackOnB');
  yield* until(c, () => ropeAt(c, 0) && grounded(c), 0, 1500, 'the ride back down');
  yield* airCastsTheVote(c, { vote: false });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'air'],
      scripts: { fire, air },
      shortcuts: [
        { name: "Air climbs from Fire's head into the cage instead of riding up", scripts: { fire: fireWaitsOnB, air: airBoostedUp } },
        { name: "Fire climbs from Air's head into the cage", scripts: { fire: fireBoostedUp, air: airUnderFire } },
        { name: "Air jumps up B's shaft into the cage without a ride", scripts: { fire: fireWaits, air: airJumpsUpTheShaft } },
        { name: 'The crate alone lifts Fire, without Air', scripts: { fire, air: airWithholdsHerVote } },
      ],
    },
  ],
  roles: {
    'fire,air': {
      fire: 'First the counterweight that sends Air up, then the passenger the crate and Air send up; lights the torch and stands in the key.',
      air: 'Rides up to throw the crate down, then casts the half that tips the rope and walks out on the tie.',
    },
  },
};

// Pieces shared with recovery.mjs (the kit reads only `solutions`).
export { DOWN, CAGE_FLOOR, jumpIntoTheCage, ropeD, ropeAt, grounded, liftUp, pushLeft, throwCrate, airCastsTheVote, fireRidesUp };
