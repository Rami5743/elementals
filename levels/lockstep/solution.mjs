// Lockstep: two pillars stand in a deep pit, each an upright door wired INVERTED to a heavy plate at
// its own foot, so a pillar comes down out of the roof only while something heavy stands under it,
// and then rests on that head. Earth is the footing. Fire crosses on the tops. A pillar whose footing
// walks away draws up from the bottom with its top fixed, so it goes on bearing Fire for its whole
// height (about two seconds); the next pillar's top is there the instant Earth is under it. Fire hops
// inside that grace, out to the torch on the far bank and back home the same way.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, leap, until, waitFlag } from '../../kit.mjs';

const FULL = 16 * TILE;
const topThere = (c, id) => c.ent(id).s.open < FULL - 8;   // the pillar's top is in the walkway
const WALK_TOP = 5 * TILE;

/** Fire: hop onto the pillar (or bank) at x once `ready`, and check he landed on the walkway. */
function* hopTo(c, x, ready, what) {
  yield* until(c, ready, 0, 4000, what);
  yield* leap(c, x);
  if (c.bottom !== WALK_TOP || Math.abs(c.tx - (x + 0.5)) > 0.6) throw new Error(`fire missed ${x} (at ${c.tx.toFixed(2)}, ${(c.bottom / TILE).toFixed(2)})`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 13, { noHop: true });
  yield* hopTo(c, 16, () => topThere(c, 'p1'), 'pillar 1');
  c.flag('onP1');
  yield* hopTo(c, 19, () => topThere(c, 'p2'), 'pillar 2');
  c.flag('onP2');
  yield* hopTo(c, 22, () => true, 'far bank');
  yield* go(c, 34, { noHop: true });                       // the torch: opens Earth's gate
  yield* go(c, 22, { noHop: true });
  yield* hopTo(c, 19, () => topThere(c, 'p2'), 'pillar 2 again');
  c.flag('backOnP2');
  yield* hopTo(c, 16, () => topThere(c, 'p1'), 'pillar 1 again');
  c.flag('backOnP1');
  yield* hopTo(c, 13, () => true, 'start bank');
  c.flag('home');
  yield* go(c, 5, { noHop: true });
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* go(c, 16, { noHop: true });                       // under pillar 1: it comes down onto his head
  yield* waitFlag(c, 'onP1');
  yield* go(c, 19, { noHop: true });                       // out from under it, under pillar 2
  yield* waitFlag(c, 'backOnP2');
  yield* go(c, 16, { noHop: true });                       // back under pillar 1 for the way home
  yield* waitFlag(c, 'home');
  yield* go(c, 31, { noHop: true });
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'earth'], scripts: { fire, earth } }],
  roles: { 'fire,earth': { fire: 'Crosses on the pillar tops and lights the torch.', earth: 'Is the footing every pillar stands on.' } },
};
