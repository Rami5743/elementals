// Lockstep: every pillar is an upright door wired INVERTED to a plate at its own foot, so it comes
// down out of the roof only while somebody stands at its foot, and then rests on that head. A pillar
// whose footing walks away draws up from the bottom with its top fixed, so it bears its rider for
// its whole height (about two seconds), while the next pillar's top is there the instant somebody is
// under it. Pit A's feet are heavy plates: Earth is the footing and Fire crosses on the tops to the
// torch on the mesa. The torch starts the lift up the mesa and opens the way into pit B, whose feet
// are light plates: Fire is the footing there and Earth crosses on the tops to the far bank. Fire
// leaves pit B on the gale at its far end.
import { IN_LEFT, IN_RIGHT, TILE, go, leap, until, waitFlag } from '../../kit.mjs';

const FULL = 15 * TILE;
const WALK_TOP = 5 * TILE;
const PIT_FLOOR = 20 * TILE;
const topThere = (c, id) => c.ent(id).s.open < FULL - 8;   // the pillar's top is in the walkway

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
  // Pit A: Earth is the footing.
  yield* go(c, 8, { noHop: true });
  yield* hopTo(c, 11, () => topThere(c, 'p1'), 'pillar 1');
  c.flag('onP1');
  yield* hopTo(c, 14, () => topThere(c, 'p2'), 'pillar 2');
  yield* hopTo(c, 17, () => true, 'the mesa');
  c.flag('onMesa');
  yield* go(c, 19, { noHop: true });                        // the torch: lift and pit B gate
  yield* leap(c, 23);                                       // over the lift shaft
  yield* go(c, 24, { noHop: true });
  yield* until(c, () => c.bottom === PIT_FLOOR && c.me.grounded === 1, IN_RIGHT, 200, 'down into pit B');
  // Pit B: Fire is the footing.
  yield* go(c, 26, { noHop: true });
  yield* waitFlag(c, 'eOnP3');
  yield* go(c, 28, { noHop: true });
  yield* waitFlag(c, 'eHome');
  yield* until(c, () => c.bottom < 4 * TILE, IN_RIGHT, 300, 'into the gale');
  yield* until(c, () => c.me.grounded === 1 && c.bottom === WALK_TOP && c.tx > 30, IN_RIGHT, 400, 'onto the far bank');
  yield* go(c, 34, { noHop: true });
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // Pit A: the footing.
  yield* go(c, 11, { noHop: true });                        // pillar 1 comes down onto his head
  yield* waitFlag(c, 'onP1');
  yield* go(c, 14, { noHop: true });                        // out from under it, under pillar 2
  yield* waitFlag(c, 'onMesa');
  // Up the mesa.
  yield* go(c, 20, { noHop: true });
  yield* until(c, () => c.ent('lift').s.y >= 19 * TILE, 0, 1200, 'the lift down');
  yield* leap(c, 21);                                       // onto the lift, a step up
  yield* centre(c, 21);                                     // the shaft is one tile wide
  yield* until(c, () => c.bottom === WALK_TOP && c.me.grounded === 1, 0, 1200, 'the lift up');
  yield* go(c, 24, { noHop: true });
  // Pit B: the rider.
  yield* hopTo(c, 26, () => topThere(c, 'p3'), 'pillar 3');
  c.flag('eOnP3');
  yield* hopTo(c, 28, () => topThere(c, 'p4'), 'pillar 4');
  yield* hopTo(c, 30, () => true, 'the far bank');
  c.flag('eHome');
  yield* go(c, 37, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'earth'], scripts: { fire, earth } }],
  roles: { 'fire,earth': { fire: 'Crosses pit A on the tops, lights the torch, then is the footing in pit B.', earth: 'Is the footing in pit A (its plates want weight), then crosses pit B on the tops.' } },
};
