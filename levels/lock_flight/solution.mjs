// Lock Flight: five gates, each two doors in one doorway on the same five plates. One opens at
// k held plates, the other is inverted at k + 1, so the gate is open for exactly k: 2, 1, 2, 1, 2.
import { IN_DOWN, IN_RIGHT, TILE, go, jump, until, wait } from '../../kit.mjs';

const GATE = { 1: 10, 2: 14, 3: 18, 4: 22, 5: 30 };
const FULL = 4 * TILE;
const PLATES = ['p_foot_heavy', 'p_foot_pool', 'p_keeper', 'p_top_heavy', 'p_top_pool'];

const gateOpen = (c, n) => c.ent(`g${n}_low`).s.open >= FULL && c.ent(`g${n}_high`).s.open >= FULL;
const held = (c) => PLATES.filter(id => c.ent(id).s.on === 1).length;

/** Hop the sludge in gate n, going right, once both its doors are fully open. */
function* climb(c, n, to) {
  const gx = GATE[n];
  yield* go(c, gx - 1);
  yield* until(c, () => gateOpen(c, n), 0, 4000, `gate ${n} to open`);
  yield* jump(c, 1, { hold: 12, steerUntil: gx + 1 });
  yield* go(c, to);
}
const count = (c, n, what) => until(c, () => held(c) === n, 0, 4000, what);
const flagged = (c, f, what = f) => until(c, () => c.has(f), 0, 8000, what);

/** Fire in the keeper's pit: drop through the grating onto the plate. */
function* intoPit(c) {
  yield* go(c, 26);
  yield* wait(c, 4, IN_DOWN);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, 0, 120, 'the pit floor');
}
/** Up through the grating from beside the plate. */
function* outOfPit(c) {
  yield* go(c, 25);
  yield* jump(c, 0, { hold: 20 });
  yield* until(c, () => c.me.grounded === 1 && c.bottom <= 18 * TILE, 0, 120, 'the grating');
}

/** The keeper walks a climber up: off the plate for the one-plate gates, on for the two-plate ones. */
function* keep(c, who) {
  for (const [n, x] of [[1, 25], [2, 26], [3, 25], [4, 26]]) {
    yield* flagged(c, `${who}-in-${n}`);
    yield* go(c, x);
  }
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Up first, but only as far as the last chamber: Water steps off and on below to walk Fire up.
  yield* climb(c, 1, 12);                           // Earth and Water hold the foot: 2
  yield* jump(c, 0, { hold: 14 });                  // the gem over the first chamber
  yield* go(c, 13);
  c.flag('fire-in-1');
  yield* climb(c, 2, 17); c.flag('fire-in-2');      // Water off: 1
  yield* climb(c, 3, 21); c.flag('fire-in-3');      // Water on: 2
  yield* climb(c, 4, 24);                           // Water off: 1
  yield* intoPit(c);                                // the keeper's plate: Earth and Fire, 2
  c.flag('keeper');
  yield* keep(c, 'water');
  yield* keep(c, 'earth');
  // Both at the top on their plates: Fire leaves the lock (2) and goes home last.
  yield* flagged(c, 'earth-up');
  yield* outOfPit(c);
  yield* climb(c, 5, 31);
  c.flag('fire-up');
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 1);                                  // into the pool, onto its plate (and the gem)
  c.flag('water-on');
  for (const [n, x] of [[1, 3], [2, 1], [3, 3]]) {  // walk Fire up: off, on, off
    yield* flagged(c, `fire-in-${n}`);
    yield* go(c, x);
  }
  yield* flagged(c, 'keeper');
  yield* go(c, 4);
  yield* climb(c, 1, 13); c.flag('water-in-1');     // Earth and the keeper: 2
  yield* climb(c, 2, 17); c.flag('water-in-2');
  yield* climb(c, 3, 21); c.flag('water-in-3');
  yield* climb(c, 4, 29); c.flag('water-in-4');     // over the keeper's grating
  yield* climb(c, 5, 38);                           // on to the top pool's plate: 3
  c.flag('water-up');
  yield* flagged(c, 'earth-home');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* flagged(c, 'water-on');
  yield* go(c, 6);                                  // the heavy plate at the foot: 2
  yield* flagged(c, 'water-up');
  yield* count(c, 3, 'three held');
  yield* go(c, 9);                                  // off: the keeper and Water are the two
  yield* climb(c, 1, 13); c.flag('earth-in-1');
  yield* climb(c, 2, 16);
  yield* jump(c, 0, { hold: 14 });                  // the gem over the second chamber
  yield* go(c, 17); c.flag('earth-in-2');
  yield* climb(c, 3, 21); c.flag('earth-in-3');
  yield* climb(c, 4, 29); c.flag('earth-in-4');
  yield* climb(c, 5, 35);                           // onto the heavy plate at the top: 3
  c.flag('earth-up');
  yield* flagged(c, 'fire-up');
  yield* go(c, 32);
  c.flag('earth-home');
};

// ---- Shortcuts that must fail ----

/** The first one up goes all the way home: Water walks Fire up the whole flight. */
const fireStraightUp = function* (c) {
  yield* climb(c, 1, 13); c.flag('fire-in-1');
  yield* climb(c, 2, 17); c.flag('fire-in-2');
  yield* climb(c, 3, 21); c.flag('fire-in-3');
  yield* climb(c, 4, 29); c.flag('fire-in-4');
  yield* climb(c, 5, 31); c.flag('fire-up');
};
const waterWalksFireHomeThenClimbs = function* (c) {
  yield* go(c, 1);
  c.flag('water-on');
  for (const [n, x] of [[1, 3], [2, 1], [3, 3], [4, 1]]) {
    yield* flagged(c, `fire-in-${n}`);
    yield* go(c, x);
  }
  yield* flagged(c, 'fire-up');
  yield* go(c, 4);                                  // off: only Earth holds anything now, 1
  yield* climb(c, 1, 13);                           // gate 1 wants 2: Fire can hold neither top plate
  yield* climb(c, 2, 17);
  yield* climb(c, 3, 21);
  yield* climb(c, 4, 29);
  yield* climb(c, 5, 33);
};
const earthHoldsTheFoot = function* (c) {
  yield* flagged(c, 'water-on');
  yield* go(c, 6);
};

/** Earth goes up first, with Fire standing on the heavy plate in its place. */
const fireOnTheHeavyPlate = function* (c) {
  yield* until(c, () => c.player('earth').x > 8.5 * TILE, 0, 600, 'Earth to pass');
  yield* go(c, 6);
};
const waterOnItsPlate = function* (c) {
  yield* go(c, 1);
};
const earthFirst = function* (c) {
  yield* go(c, 9);
  yield* climb(c, 1, 13);
  yield* climb(c, 2, 17);
  yield* climb(c, 3, 21);
  yield* climb(c, 4, 29);
  yield* climb(c, 5, 32);
};

/** Fire leans into the doorway of gate 1 so that the door comes down on it and stays open. */
const fireIsTheDoorstop = function* (c) {
  yield* until(c, () => gateOpen(c, 1), 0, 1200, 'gate 1 to open');
  yield* until(c, () => c.me.x + 22 >= 10 * TILE + 6, IN_RIGHT, 600, 'the doorway');
  c.flag('stop');
  yield* wait(c, 600);
};
const waterSlipsThrough = function* (c) {
  yield* go(c, 1);
  c.flag('water-on');
  yield* flagged(c, 'stop');
  yield* go(c, 8);                                  // off: 1, gate 1 shuts unless Fire holds it
  yield* climb(c, 1, 13);
  yield* climb(c, 2, 17);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water', 'earth'],
      scripts: { fire, water, earth },
      shortcuts: [
        { name: 'the first one up goes straight home', scripts: { fire: fireStraightUp, water: waterWalksFireHomeThenClimbs, earth: earthHoldsTheFoot }, maxTicks: 6000 },
        { name: 'Earth goes first while Fire stands on the heavy plate', scripts: { fire: fireOnTheHeavyPlate, water: waterOnItsPlate, earth: earthFirst }, maxTicks: 3000 },
        { name: 'Fire holds gate 1 open with its body', scripts: { fire: fireIsTheDoorstop, water: waterSlipsThrough, earth: earthHoldsTheFoot }, maxTicks: 3000 },
      ],
    },
  ],
  roles: {
    'fire,water,earth': {
      fire: 'Climbs first but stops in the last chamber to keep the lock: drops into the lava pit onto its plate and steps off and on it to walk the others up, then goes home last.',
      water: 'Holds the pool plate at the foot, stepping off and on to walk Fire up; climbs second and holds the pool plate at the top.',
      earth: 'Holds the heavy plate at the foot until Water is up, climbs third and holds the heavy plate at the top so the keeper can leave.',
    },
  },
};
