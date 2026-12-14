// Lockstep: every pillar is an upright door wired INVERTED to a plate at its own foot, so it comes
// down out of the roof only while something stands at its foot, and then rests on that head. A pillar
// whose footing walks away draws up from the bottom with its top fixed, so it bears its rider for its
// whole height, while the next pillar's top is there the instant something is under it.
//
// The first pillar is short, on a high plinth: its grace is too short to be the one Earth walks out
// from under, so its footing is the boulder, pushed off the start bank into its well. In pit A the
// feet are heavy plates: Earth is the footing and Fire crosses on the tops to the torch on the mesa.
// The torch starts the mesa lift and opens the way into pit B, whose feet are light plates: Fire is
// the footing there and Earth crosses on the tops. Fire leaves pit B on a gale that blows only while
// Earth stands on the wind key on the far bank.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, waitFlag } from '../../kit.mjs';

const WALK_TOP = 5 * TILE;
const PIT_FLOOR = 21 * TILE;
const HEIGHT = { p1: 4, p2: 16, p3: 16, p4: 16, p5: 16 };
const LIFT_TOP = 5 * TILE;
const topThere = (c, id) => c.ent(id).s.open < HEIGHT[id] * TILE - 8; // the pillar's top is in the walkway

/** Hop onto the pillar (or bank) at x once `ready`, and check the landing is on the walkway. */
function* hopTo(c, x, ready, what) {
  yield* until(c, ready, 0, 6000, what);
  yield* leap(c, x);
  if (c.bottom !== WALK_TOP || Math.abs(c.tx - (x + 0.5)) > 0.6) throw new Error(`${c.me.element} missed ${x} (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireToPitB(c);
  // Pit B: Fire is the footing.
  yield* go(c, 29, { noHop: true });
  yield* jump(c, 0);                                        // (his gem, between the pillars)
  yield* go(c, 28, { noHop: true });
  yield* waitFlag(c, 'eOnP4');
  yield* go(c, 30, { noHop: true });
  yield* until(c, () => c.ent('galeB').s.on === 1, 0, 2000, 'the wind');
  yield* until(c, () => c.bottom < 4 * TILE, IN_RIGHT, 300, 'into the gale');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === WALK_TOP && c.tx > 32, IN_RIGHT, 400, 'onto the far bank');
  yield* go(c, 35, { noHop: true });
};

/** Fire, from the start to the floor of pit B. */
function* fireToPitB(c) {
  // Pit A: the stone, then Earth, are the footings.
  yield* until(c, () => topThere(c, 'p1') && c.has('earthDown'), 0, 3000, 'the short pillar and Earth below');
  yield* go(c, 3, { noHop: true });
  yield* leap(c, 6);                                        // onto the kerb (over the lift shaft if the lift is away)
  yield* go(c, 12, { noHop: true });                        // straight off the bank onto the short pillar
  yield* hopTo(c, 15, () => topThere(c, 'p2'), 'pillar 2');
  c.flag('onP2');
  yield* hopTo(c, 18, () => topThere(c, 'p3'), 'pillar 3');
  yield* hopTo(c, 21, () => true, 'the mesa');
  c.flag('onMesa');
  yield* go(c, 25, { noHop: true });                        // over the parked lift to the torch: lift and pit B gate
  yield* go(c, 26, { noHop: true });
  yield* until(c, () => c.bottom === PIT_FLOOR && c.me.grounded === 1, IN_RIGHT, 200, 'down into pit B');
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* earthToTheMesa(c);
  yield* go(c, 26, { noHop: true });
  // Pit B: the rider.
  yield* hopTo(c, 28, () => topThere(c, 'p4'), 'pillar 4');
  c.flag('eOnP4');
  yield* hopTo(c, 30, () => topThere(c, 'p5'), 'pillar 5');
  yield* hopTo(c, 32, () => true, 'the far bank');
  yield* go(c, 37, { noHop: true });                        // the wind key: Fire's way out of pit B
  yield* until(c, () => c.player('fire').y < 5 * TILE && c.player('fire').x > 32 * TILE, 0, 900, 'Fire out');
  yield* go(c, 38, { noHop: true });
};

/** Earth, from the start to the top of the mesa. */
function* earthToTheMesa(c) {
  // Up out of the pit he needs to be in: the stone is on the bank.
  yield* go(c, 6, { noHop: true });                         // along the tunnel to the bank lift
  yield* until(c, () => c.ent('bankLift').s.y >= 20 * TILE, 0, 1200, 'the bank lift down');
  yield* leap(c, 5);
  yield* until(c, () => c.bottom === WALK_TOP && c.me.grounded === 1, 0, 1200, 'the bank lift up');
  yield* leap(c, 6);                                        // over the kerb, down behind the stone
  yield* go(c, 7, { noHop: true });
  // The stone goes first: off the bank into the short pillar's well.
  const stoneY = c.ent('stone').s.y;
  yield* until(c, () => c.ent('stone').s.y > stoneY || c.tx > 10.85, IN_RIGHT, 400, 'the stone over the lip');
  if (c.ent('stone').s.y <= stoneY) throw new Error('the stone did not fall');
  yield* until(c, () => topThere(c, 'p1'), 0, 300, 'the stone to land');
  yield* go(c, 12, { noHop: true });                        // over the short pillar ...
  yield* jump(c, 0);                                        // (his gem hangs over it)
  yield* until(c, () => c.bottom === PIT_FLOOR && c.me.grounded === 1, IN_RIGHT, 200, 'down into pit A');
  c.flag('earthDown');
  // Pit A: the footing.
  yield* go(c, 15, { noHop: true });                        // pillar 2 comes down onto his head
  yield* waitFlag(c, 'onP2');
  yield* go(c, 18, { noHop: true });                        // out from under it, under pillar 3
  yield* waitFlag(c, 'onMesa');
  // Up the mesa.
  yield* go(c, 21, { noHop: true });
  yield* until(c, () => c.ent('lift').s.y >= 20 * TILE, 0, 1200, 'the lift down');
  yield* leap(c, 22);                                       // onto the lift, a step up
  yield* until(c, () => c.bottom === WALK_TOP && c.me.grounded === 1, 0, 1200, 'the lift up');
}

// ---- Shortcuts that must fail ----

/** Earth: from the pit floor up the bank lift and over the kerb (the start of the intended run). */
function* earthUpToTheBank(c) {
  yield* go(c, 6, { noHop: true });
  yield* until(c, () => c.ent('bankLift').s.y >= 20 * TILE, 0, 1200, 'the bank lift down');
  yield* leap(c, 5);
  yield* until(c, () => c.bottom === WALK_TOP && c.me.grounded === 1, 0, 1200, 'the bank lift up');
  yield* leap(c, 6);
  yield* go(c, 7, { noHop: true });
}

/** 1. Earth leaves the stone on the bank and is the short pillar's footing himself. */
const earthFootsTheShortPillar = function* (c) {
  yield* earthUpToTheBank(c);
  yield* leap(c, 10);                                       // over the stone
  yield* until(c, () => c.tx >= 11.4, IN_RIGHT, 120, 'over the well');
  yield* until(c, () => c.bottom === 9 * TILE && c.me.grounded === 1, 0, 200, 'down into the well');
  yield* go(c, 12, { noHop: true });                        // on the short pillar's plate
  c.flag('earthDown');
  yield* waitFlag(c, 'onP1');
  yield* until(c, () => c.bottom === PIT_FLOOR && c.me.grounded === 1, IN_RIGHT, 200, 'off the plinth');
  yield* go(c, 15, { noHop: true });                        // as fast as he can, under pillar 2
  yield* waitFlag(c, 'onP2');
  yield* go(c, 18, { noHop: true });
};
const fireOntoTheShortPillar = function* (c) {
  yield* until(c, () => topThere(c, 'p1') && c.has('earthDown'), 0, 3000, 'the short pillar');
  yield* go(c, 3, { noHop: true });
  yield* leap(c, 6);
  yield* leap(c, 9);                                        // over the stone Earth left on the bank
  yield* go(c, 12, { noHop: true });
  c.flag('onP1');
  yield* hopTo(c, 15, () => topThere(c, 'p2'), 'pillar 2');  // the short pillar is gone long before
  c.flag('onP2');
  yield* hopTo(c, 18, () => topThere(c, 'p3'), 'pillar 3');
  yield* hopTo(c, 21, () => true, 'the mesa');
};

/** 2. No stone, no short pillar: Fire jumps from the bank straight to pillar 2 over Earth. */
const earthUnderPillar2 = function* (c) {
  yield* go(c, 15, { noHop: true });
  yield* waitFlag(c, 'onP2');
  yield* go(c, 18, { noHop: true });
};
const fireJumpsToPillar2 = function* (c) {
  yield* until(c, () => topThere(c, 'p2'), 0, 600, 'pillar 2');
  yield* go(c, 3, { noHop: true });
  yield* leap(c, 6);
  yield* leap(c, 9);                                        // over the stone
  yield* until(c, () => c.tx >= 10.6, IN_RIGHT, 120, 'the bank edge');  // bank to pillar 2 is four tiles of gap
  yield* leap(c, 15);
  if (c.bottom !== WALK_TOP) throw new Error(`fire fell short of pillar 2 (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
  c.flag('onP2');
  yield* hopTo(c, 18, () => topThere(c, 'p3'), 'pillar 3');
  yield* hopTo(c, 21, () => true, 'the mesa');
};

/** 3. Earth skips the pit B tops: he hops on Fire's head in the gale shaft. Nobody holds the wind key. */
const fireInTheGaleShaft = function* (c) {
  yield* fireToPitB(c);
  yield* go(c, 31, { noHop: true });
  c.flag('fireInShaft');
  for (;;) yield 0;                                         // stands in the shaft for as long as it takes
};
const earthHopsOnFire = function* (c) {
  yield* earthToTheMesa(c);
  yield* go(c, 26, { noHop: true });
  yield* until(c, () => c.tx >= 27.4, IN_RIGHT, 120, 'over pit B');
  yield* until(c, () => c.bottom === PIT_FLOOR && c.me.grounded === 1, 0, 200, 'down into pit B');
  yield* waitFlag(c, 'fireInShaft');
  yield* go(c, 30, { noHop: true });
  for (let t = 0; !(c.bottom === PIT_FLOOR - 30 && c.me.grounded === 1); t++) {   // up onto Fire's head
    if (t > 600) throw new Error('earth could not climb onto Fire');
    const d = 31.5 * TILE - c.cx;
    yield (t % 40 < 14 ? IN_JUMP : 0) | (Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
  }
  for (let t = 0; t < 900; t++) { yield t % 24 < 12 ? IN_JUMP : 0; if (c.bottom <= WALK_TOP) break; }
  if (c.bottom > WALK_TOP) throw new Error(`earth never rose out of pit B (feet at row ${(c.bottom / TILE).toFixed(2)})`);
  yield* until(c, () => c.tx > 32 && c.me.grounded === 1, IN_RIGHT, 300, 'onto the far bank');
  yield* go(c, 38, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'earth'],
    scripts: { fire, earth },
    shortcuts: [
      { name: 'Earth is the short pillar\'s footing himself and walks on to pillar 2', scripts: { fire: fireOntoTheShortPillar, earth: earthFootsTheShortPillar } },
      { name: 'Fire jumps from the bank straight to pillar 2', scripts: { fire: fireJumpsToPillar2, earth: earthUnderPillar2 } },
      { name: 'Earth hops up the gale on Fire\'s head instead of crossing pit B', scripts: { fire: fireInTheGaleShaft, earth: earthHopsOnFire } },
    ],
  }],
  roles: { 'fire,earth': { fire: 'Crosses pit A on the tops, lights the torch, then is the footing in pit B.', earth: 'Sends the stone in as the first footing and is the footing in pit A, then crosses pit B on the tops and holds the wind.' } },
};
