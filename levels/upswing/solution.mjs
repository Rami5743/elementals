// Upswing: Earth + Fire. Plain scripts (docs/SOLUTIONS.md).
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, until, wait, waitFlag } from '../../kit.mjs';

const FOREVER = 1e9;
const ent = (c, id) => c.ent(id).s;
const stoneX = (c) => ent(c, 'stone').x / TILE; // left edge, tiles
const resting = (c) => ent(c, 'rest').on === 1 && Math.abs(ent(c, 'stone').vx) < 0.01;

/** A hopping walk: jump whenever grounded, steer to tile x. */
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 6 && c.me.grounded === 1) return;
    if (c.me.grounded === 1 && h <= 0) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(2)})`);
}

/** Earth: from the right of the resting stone, push it up the left bank and off the shelf edge again. */
function* wind(c) {
  // push left until the stone sits on the shelf
  yield* until(c, () => stoneX(c) <= 7.2, IN_LEFT, 900, 'the stone up onto the shelf');
  // hop over it to its left
  yield* bound(c, 5.5);
  // tip it off the shelf edge, and stay on the shelf
  yield* until(c, () => stoneX(c) >= 9.2, IN_RIGHT, 600, 'the stone off the shelf');
  yield* until(c, () => c.tx <= 7.6, IN_LEFT, 120, 'Earth back from the edge');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // across the trough while the stone lies still at the bottom, to the rim by the gate
  yield* bound(c, 18);
  c.flag('fire-at-gate');
  // the swing: wait for the stone to come to rest (the gate opens), then run gate + lake
  yield* until(c, () => c.has('released'), 0, FOREVER, 'Earth to let the stone go');
  yield* until(c, () => resting(c) && ent(c, 'gate').open >= 40 && ent(c, 'lake').on === 1, 0, 2000, 'the gate to open on ice');
  yield* go(c, 24.6, { tol: 4 }); // over the ice, onto the far bank, against the torch
  yield* until(c, () => ent(c, 'torch').on === 1, IN_RIGHT, 120, 'the torch to light');
  // back into the gateway, to hold the gate up on his head
  yield* go(c, 19.6, { tol: 3 });
  c.flag('fire-in-gate');
  // the gate drops onto Fire once the stone leaves its plate; wait for the stone to reach him
  yield* until(c, () => c.has('stone-at-fire'), 0, FOREVER, 'the stone at the gate');
  // step out ahead of it, letting the gate settle onto the stone
  yield* go(c, 30, { tol: 4 });
  yield* until(c, () => ent(c, 'last').open >= 60, 0, FOREVER, 'the last door');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  yield* waitFlag(c, 'fire-at-gate');
  // down into the trough and over the stone, to its right
  yield* bound(c, 14.3);
  yield* wind(c);
  c.flag('released');
  // after Fire has lit the torch and stands in the gateway: haul the stone out to the right
  yield* waitFlag(c, 'fire-in-gate');
  yield* until(c, () => resting(c), 0, 600, 'the stone to settle');
  yield* go(c, 11.4, { tol: 4 });
  yield* until(c, () => stoneX(c) >= 18.25, IN_RIGHT, 900, 'the stone up to the gate');
  c.flag('stone-at-fire');
  yield* until(c, () => stoneX(c) >= 26.9, IN_RIGHT, 900, 'the stone onto the dais');
  yield* until(c, () => ent(c, 'last').open >= 60, 0, 300, 'the last door');
  yield* bound(c, 30);
  yield* go(c, 34);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'earth'], scripts: { fire, earth } }],
  roles: {
    'earth,fire': {
      earth: 'Winds the stone, lets it go from the shelf, then hauls it out through the gate to the dais.',
      fire: 'Runs the gate and the lake between the stone stopping and the ice melting, lights the torch, then holds the gate up for the stone.',
    },
  },
};
