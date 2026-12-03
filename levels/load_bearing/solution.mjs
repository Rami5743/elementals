// Load-Bearing: a bridge is there only while something rests on it.
// Water leaps out over the first pit and holds its bridge (and with it the gate) while Fire fetches
// the crate and brings it BACK to the first bridge. The crate then holds the gate and the exit gate
// below, but also seals the first pit, so the way down to the exits is through the second pit,
// stepping off its far lip, where a bridge that grows from its west end cannot catch anybody.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, go, until, wait, waitFlag } from '../../kit.mjs';

const down = (c, id) => c.ent(id).s.open === 0; // a bridge (or door) that is fully shut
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

// Run to the west lip and leap out over the empty pit: the bridge builds itself under the jumper.
function* leapOut(c, lip, land) {
  yield* go(c, lip);
  for (let t = 0; t < 14; t++) yield IN_JUMP | IN_RIGHT;
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded === 1) break;
    yield c.tx < land ? IN_RIGHT : 0;
  }
  if (c.bottom > 12 * TILE) throw new Error(`${c.me.element} fell through the bridge`);
  yield* go(c, land);
}

// A full jump straight up (for a gem over a bridge).
function* hopUp(c) {
  for (let t = 0; t < 14; t++) yield IN_JUMP;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'land');
}

// Step west off the east lip of a pit and fall to the lower hall.
function* stepOffWest(c, lip) {
  yield* go(c, lip);
  yield* until(c, () => c.bottom >= 18 * TILE && c.me.grounded === 1, IN_LEFT, 240, 'fall to the lower hall');
}

// ---- phase 1: Water holds the first bridge, Fire brings the crate back onto it ----
function* fireFetches(c) {
  yield* go(c, 5);
  yield* waitFlag(c, 'waterHolding');
  yield* bound(c, 10);
  yield* hopUp(c); // his gem hangs over the first bridge
  yield* go(c, 15);
  c.flag('fireAcross');
  yield* until(c, () => open(c, 'gate'), 0, 600, 'gate');
  yield* go(c, 24);
  yield* bound(c, 27);
  // push the crate all the way back to the first bridge
  yield* until(c, () => c.tx <= 12.4, IN_LEFT, 1500, 'push crate onto bridge A');
  c.flag('crateIn');
  yield* go(c, 25);
  c.flag('fireAtB');
}
function* waterHolds(c) {
  yield* leapOut(c, 7, 10);
  yield* go(c, 8);
  c.flag('waterHolding');
  yield* waitFlag(c, 'crateIn');
  yield* waitFlag(c, 'fireAtB');
  yield* bound(c, 15);
}

// ---- phase 2 (intended): each crosses the second pit alone, then both step back off its EAST lip ----
/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireFetches(c);
  yield* waitFlag(c, 'waterEast');
  yield* until(c, () => !down(c, 'bridgeB'), 0, 300, 'bridge B gone');
  yield* leapOut(c, 27, 31);
  yield* bound(c, 34); // up the step onto the east bank
  c.flag('fireEast');
  yield* until(c, () => !down(c, 'bridgeB'), 0, 300, 'bridge B gone');
  yield* stepOffWest(c, 33);
  c.flag('fireDown');
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterHolds(c);
  yield* go(c, 22);
  yield* leapOut(c, 27, 31);
  yield* bound(c, 36); // up the step onto the east bank
  c.flag('waterEast');
  yield* waitFlag(c, 'fireDown');
  yield* wait(c, 30);
  yield* stepOffWest(c, 33);
  yield* go(c, 38); // her gem lies in the far corner of the lower hall
  yield* go(c, 2);
};

// ---- shortcuts that must fail ----

// Fire builds the first bridge himself and runs for the gate before it shuts.
const fireAlone = function* (c) {
  yield* leapOut(c, 7, 12);
  yield* go(c, 22);
};
const idle = function* (c) { yield* wait(c, 600); };

// Water does not wait for the crate: she follows Fire off the bridge towards the gate.
const waterFollows = function* (c) {
  yield* leapOut(c, 7, 10);
  yield* go(c, 8);
  c.flag('waterHolding');
  yield* waitFlag(c, 'fireAcross');
  yield* go(c, 22);
};
const fireOnlyCrosses = function* (c) {
  yield* go(c, 5);
  yield* waitFlag(c, 'waterHolding');
  yield* bound(c, 10);
  yield* go(c, 15);
  c.flag('fireAcross');
  yield* go(c, 24);
  yield* wait(c, 600);
};

// Once the crate holds the first bridge, go back to the start and down the updraft's hole.
const waterHole = function* (c) {
  yield* waterHolds(c);
  yield* bound(c, 6);
  yield* go(c, 6);
  yield* until(c, () => c.bottom >= 18 * TILE && c.me.grounded === 1, IN_DOWN, 300, `get down the updraft hole (from x=${c.tx.toFixed(2)})`);
  c.flag('waterDown');
  yield* go(c, 2);
};
const fireHole = function* (c) {
  yield* fireFetches(c);
  yield* waitFlag(c, 'waterDown');
  yield* bound(c, 6);
  yield* until(c, () => c.bottom >= 18 * TILE && c.me.grounded === 1, IN_DOWN, 300, 'get down the updraft hole');
  yield* go(c, 1);
};

// Once the crate holds the first bridge, both just walk off the WEST lip of the second pit.
const waterWestLip = function* (c) {
  yield* waterHolds(c);
  yield* go(c, 27);
  yield* until(c, () => c.bottom >= 18 * TILE && c.me.grounded === 1, IN_RIGHT, 300, 'fall through pit B from its west lip');
  c.flag('waterDown');
  yield* go(c, 2);
};
const fireWestLip = function* (c) {
  yield* fireFetches(c);
  yield* waitFlag(c, 'waterDown');
  yield* wait(c, 60);
  yield* go(c, 27);
  yield* until(c, () => c.bottom >= 18 * TILE && c.me.grounded === 1, IN_RIGHT, 300, 'fall through pit B from its west lip');
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    scripts: { fire, water },
    shortcuts: [
      { name: 'Fire builds the first bridge himself and runs for the gate', scripts: { fire: fireAlone, water: idle } },
      { name: 'Water follows Fire off the first bridge', scripts: { fire: fireOnlyCrosses, water: waterFollows } },
      { name: 'Both go down the updraft hole at the start once the crate holds the bridge', scripts: { fire: fireHole, water: waterHole } },
      { name: 'Both walk off the west lip of the second pit', scripts: { fire: fireWestLip, water: waterWestLip } },
    ],
  }],
  roles: {
    'fire,water': {
      fire: 'Fetches the crate from behind the gate and pushes it back onto the first bridge.',
      water: 'Leaps out over the first pit and holds its bridge (and the gate) while Fire is away.',
    },
  },
};
