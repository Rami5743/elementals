// Held Ice: each lake is ice only while something rests on it.
import { IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const frozen = (c, id) => c.ent(id).s.open === 0; // a bridge is down

// Run from the lip and leap out over the empty pit: the bridge builds itself under the jumper.
function* leapOut(c, lip, land) {
  yield* go(c, lip);
  for (let t = 0; t < 14; t++) yield IN_JUMP | IN_RIGHT;
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded === 1) break;
    yield c.tx < land ? IN_RIGHT : 0;
  }
  yield* go(c, land);
}
const open = (c, id) => c.ent(id).s.open >= 90;

// A hopping walk to the centre of tile x (hops partners and crates).
function* bound(c, x, hold = 14, max = 900) {
  const goal = x * TILE + TILE / 2;
  let h = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 10 && c.me.grounded === 1) return;
    if (c.me.grounded === 1) h = hold;
    yield (d > 0 ? IN_RIGHT : IN_LEFT) | (h-- > 0 ? IN_JUMP : 0);
  }
  throw new Error(`${c.me.element} could not bound to ${x} (at ${c.tx.toFixed(1)})`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 3);
  yield* until(c, () => frozen(c, 'bridgeA'), 0, 900, 'bridge A down');
  yield* bound(c, 14);
  yield* until(c, () => open(c, 'gate'), 0, 600, 'gate');
  yield* go(c, 24);
  yield* bound(c, 27);
  // push the crate all the way back to the first lake
  yield* until(c, () => c.tx <= 11.2, IN_LEFT, 1500, 'push crate to lake A');
  c.flag('crateIn');
  yield* go(c, 24);
  c.flag('fireAtB');
  yield* waitFlag(c, 'waterInB');
  yield* until(c, () => frozen(c, 'bridgeB'), 0, 600, 'lake B frozen');
  yield* go(c, 30);
  c.flag('fireOnB');
  yield* waitFlag(c, 'waterOut');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* leapOut(c, 5, 7);
  yield* go(c, 6);
  yield* waitFlag(c, 'crateIn');
  yield* wait(c, 30);
  yield* waitFlag(c, 'fireAtB');
  yield* bound(c, 20);
  yield* go(c, 32);
  c.flag('waterInB');
  yield* waitFlag(c, 'fireOnB');
  yield* go(c, 38);
  c.flag('waterOut');
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water'], scripts: { fire, water }, shortcuts: [] }],
  roles: { 'fire,water': { fire: 'Fetches the crate and brings it back to the first lake.', water: 'Holds the first lake frozen with her own body while Fire is away.' } },
};
