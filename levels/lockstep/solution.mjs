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
import { IN_LEFT, IN_RIGHT, TILE, go, jump, leap, until, waitFlag } from '../../kit.mjs';

const WALK_TOP = 5 * TILE;
const PIT_FLOOR = 20 * TILE;
const HEIGHT = { p1: 4, p2: 15, p3: 15, p4: 15, p5: 15 };
const LIFT_TOP = 5 * TILE;
const topThere = (c, id) => c.ent(id).s.open < HEIGHT[id] * TILE - 8; // the pillar's top is in the walkway

/** Hop onto the pillar (or bank) at x once `ready`, and check the landing is on the walkway. */
function* hopTo(c, x, ready, what) {
  yield* until(c, ready, 0, 6000, what);
  yield* leap(c, x);
  if (c.bottom !== WALK_TOP || Math.abs(c.tx - (x + 0.5)) > 0.6) throw new Error(`${c.me.element} missed ${x} (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}

/** Shuffle until the body is centred on tile x (to fit a one-tile shaft). */
function* centre(c, x) {
  for (let t = 0; t < 120; t++) {
    const d = (x + 0.5) * TILE - c.cx;
    if (Math.abs(d) < 1.5) return;
    yield Math.abs(d) < 3 ? (t % 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT) : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // Pit A: the stone, then Earth, are the footings.
  yield* until(c, () => topThere(c, 'p1') && c.has('earthDown'), 0, 3000, 'the short pillar and Earth below');
  yield* go(c, 3, { noHop: true });
  if (c.ent('bankLift').s.y !== LIFT_TOP) yield* leap(c, 6);  // over the lift shaft if the lift is away
  yield* go(c, 12, { noHop: true });                        // straight off the bank onto the short pillar
  yield* hopTo(c, 15, () => topThere(c, 'p2'), 'pillar 2');
  c.flag('onP2');
  yield* hopTo(c, 18, () => topThere(c, 'p3'), 'pillar 3');
  yield* hopTo(c, 21, () => true, 'the mesa');
  c.flag('onMesa');
  yield* go(c, 22, { noHop: true });                        // the torch: mesa lift and pit B gate
  yield* leap(c, 25);                                       // over the lift shaft
  yield* go(c, 26, { noHop: true });
  yield* until(c, () => c.bottom === PIT_FLOOR && c.me.grounded === 1, IN_RIGHT, 200, 'down into pit B');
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

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Up out of the pit he needs to be in: the stone is on the bank.
  yield* go(c, 6, { noHop: true });                         // along the tunnel to the bank lift
  yield* until(c, () => c.ent('bankLift').s.y >= 19 * TILE, 0, 1200, 'the bank lift down');
  yield* leap(c, 5);
  yield* until(c, () => c.bottom === WALK_TOP && c.me.grounded === 1, 0, 1200, 'the bank lift up');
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
  yield* go(c, 23, { noHop: true });
  yield* until(c, () => c.ent('lift').s.y >= 19 * TILE, 0, 1200, 'the lift down');
  yield* leap(c, 24);                                       // onto the lift, a step up
  yield* centre(c, 24);                                     // the shaft is one tile wide
  yield* until(c, () => c.bottom === WALK_TOP && c.me.grounded === 1, 0, 1200, 'the lift up');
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

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'earth'], scripts: { fire, earth } }],
  roles: { 'fire,earth': { fire: 'Crosses pit A on the tops, lights the torch, then is the footing in pit B.', earth: 'Sends the stone in as the first footing and is the footing in pit A, then crosses pit B on the tops and holds the wind.' } },
};
