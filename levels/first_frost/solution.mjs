// First Frost: Water + Air.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const onHead = (c, who) => {
  const p = c.player(who);
  return p.grounded === 1 && Math.abs(p.y + 30 - c.me.y) < 4 && Math.abs(p.x - c.me.x) < 20;
};
// Onto a partner's head: stand beside them (to the right), jump straight up, steer over once clear.
function* hopOnto(c, who) {
  const p = () => c.player(who);
  yield* go(c, (p().x + 10) / TILE + 1.1);
  for (let i = 0; i < 60; i++) {
    const above = c.bottom < p().y - 2;
    const d = (p().x + 10) - c.cx;
    yield (i < 14 ? IN_JUMP : 0) | (above && Math.abs(d) > 3 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0);
    if (i > 4 && c.me.grounded === 1) break;
  }
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on ' + who);
  if (Math.abs(c.bottom - p().y) > 4) throw new Error(c.me.element + ' missed ' + who + "'s head");
}
// Stand on a partner's head, keeping centred on it, until pred().
function* ride(c, who, pred, max, what) {
  for (let t = 0; t < max; t++) {
    if (pred() && c.me.grounded === 1) return;
    const d = (c.player(who).x + 10) - c.cx;
    yield Math.abs(d) > 1.5 ? (d > 0 ? IN_RIGHT : IN_LEFT) : 0;
  }
  throw new Error(c.me.element + ' timed out riding to ' + what);
}
const lakeFrozen = (c) => c.ent('lake').s.on === 1;

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // 1. Onto Air's head, in the start hall.
  yield* hopOnto(c, 'air');
  c.flag('aboard');
  // 2. Ride the breeze to its top, then hop off onto the frost shelf.
  yield* ride(c, 'air', () => c.bottom < 6.2 * TILE, 600, 'the top of the breeze');
  yield* wait(c, 20);
  for (let i = 0; i < 40; i++) yield IN_RIGHT | (i < 12 ? IN_JUMP : 0);
  yield* until(c, () => c.me.grounded === 1, IN_RIGHT, 120, 'landing on the shelf');
  yield* go(c, 13);
  c.flag('frozen');
  // 3. Hold the pad until Air is back from the turbine, over the ice.
  yield* waitFlag(c, 'airBack');
  // 4. Back into the column: the breeze cannot hold Water, she falls to the hall.
  yield* until(c, () => c.cx < 10.6 * TILE, IN_LEFT, 200, 'the top of the breeze');
  yield* until(c, () => c.bottom > 18.5 * TILE && c.me.grounded === 1, 0, 400, 'the fall down the breeze');
  // 5. Onto Air's head again; she carries Water over the mist, through the open gate.
  yield* until(c, () => c.has('ferry'), 0, 600, 'the ferry');
  yield* hopOnto(c, 'air');
  c.flag('aboard2');
  yield* until(c, () => c.player('air').x < 3.6 * TILE, 0, 600, 'the far side of the mist');
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* until(c, () => c.has('aboard') && onHead(c, 'water'), 0, 600, 'Water aboard');
  // Into the breeze with Water on her head.
  yield* go(c, 10, { noHop: true });
  yield* until(c, () => c.has('frozen'), 0, 900, 'Water on the pad');
  // Step out of the breeze to the west, into the drop shaft.
  yield* until(c, () => c.tx < 8.6, IN_LEFT, 600, 'the step-off');
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 18.5 * TILE, 0, 300, 'the hall floor');
  // Over the ice to the turbine, and back.
  yield* until(c, () => lakeFrozen(c), 0, 300, 'the ice');
  yield* go(c, 28);
  yield* go(c, 12);
  c.flag('airBack');
  yield* go(c, 8);
  // Water comes down the breeze and climbs aboard.
  c.flag('ferry');
  yield* until(c, () => c.has('aboard2') && onHead(c, 'water'), 0, 900, 'Water aboard again');
  yield* go(c, 3);
  yield* until(c, () => c.player('water').x < 2.5 * TILE, 0, 300, 'Water off');
  // Home, over the last of the ice.
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['water', 'air'], scripts: { water, air } }],
  roles: {
    'water,air': {
      water: 'Rides Air up the breeze to the frost shelf, the only one who can step off there, and freezes the lake for her.',
      air: 'The lift up the breeze, the ferry over the mist, and the only hand on the turbine that opens the gate home.',
    },
  },
};
