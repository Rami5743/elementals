// Left Afloat: a crate floating in Fire's lava canal is a raft that only Fire can push, and only
// away from himself. Water rides it to the freeze pads hung over the lava and stays there while Fire
// walks off across the ice she makes on the road below. The near pad (A) freezes the far pool, so
// Fire rows her past A to B first, crosses pool B, climbs the hatch onto the island at the far end
// of the canal, and pushes her back west to A from there; then he crosses pool A to the torch that
// opens the doors home, comes back the same way, and pushes her home.
import { IN_DOWN, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, until, wait } from '../../kit.mjs';

const T = TILE;
const raft = (c) => c.ent('raft').s;
const feetRow = (c) => c.bottom / T;
const PAD_A = 13, PAD_B = 18;

/** Walk to the middle of tile x, hopping anything that stops us (a kerb, a partner). */
function* walk(c, x, max = 1500, hopOk = true) {
  const goal = x * T + T / 2;
  let stuck = 0, held = 0;
  for (let t = 0; t < max; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 4 && c.me.grounded === 1) return;
    let bits = Math.abs(d) < 4 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (c.me.grounded === 1 && Math.abs(c.me.vx) < 0.3 && bits) stuck++; else stuck = 0;
    if (hopOk && stuck > 4 && held === 0) { held = 14; stuck = 0; }
    if (held > 0) { held--; if (held > 1) bits |= IN_JUMP; }
    yield bits;
  }
  throw new Error(`${c.me.element} could not walk to ${x} (at ${c.tx.toFixed(2)})`);
}
/** Jump with the given direction held, full height, until landed. */
function* hop(c, dir, hold = 16, steer = 40) {
  yield* wait(c, 2, 0);
  const side = dir > 0 ? IN_RIGHT : dir < 0 ? IN_LEFT : 0;
  for (let t = 0; t < 120; t++) {
    yield (t < hold ? IN_JUMP : 0) | (t < steer ? side : 0);
    if (t > 4 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed (at ${c.tx.toFixed(2)})`);
}
/** Climb straight up through one-way ledges until our feet are on row `row`. */
function* climb(c, row) {
  for (let i = 0; i < 8 && feetRow(c) > row + 0.05; i++) yield* hop(c, 0, 18, 0);
  if (feetRow(c) > row + 0.05) throw new Error(`${c.me.element} could not climb to row ${row}`);
}
/** Drop down through one-way ledges until our feet are on row `row`. */
function* descend(c, row) {
  for (let t = 0; t < 400 && feetRow(c) < row - 0.05; t++) yield c.me.grounded === 1 && t % 6 < 3 ? IN_DOWN : 0;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  if (feetRow(c) < row - 0.05) throw new Error(`${c.me.element} could not get down to row ${row}`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // into the lava behind the raft
  yield* walk(c, 7);
  yield* walk(c, 8, 300, false);
  c.flag('fire_in_lava');
  yield* until(c, () => c.has('water_aboard'), 0, 3000, 'Water aboard');
  // row her past pad A to pad B
  yield* until(c, () => raft(c).x >= PAD_B * T - 1, IN_RIGHT, 900, 'raft at pad B');
  yield* wait(c, 10, 0);
  // back west, out, down to the lower road
  yield* walk(c, 8, 900, false);
  yield* hop(c, -1, 16, 30);
  yield* walk(c, 4);
  yield* descend(c, 19);
  // across pool B (ice while Water stands on pad B) to room B; the gem on the way
  yield* walk(c, 14);
  yield* hop(c, 0, 18, 0);
  yield* walk(c, 24);
  yield* climb(c, 13);
  // off the island into the lava, east of the raft, and push her back to pad A
  yield* walk(c, 22, 600, false);
  yield* until(c, () => raft(c).x <= PAD_A * T + 1, IN_LEFT, 900, 'raft at pad A');
  yield* wait(c, 10, 0);
  // back down the hatch, across pool A to the torch
  yield* walk(c, 22, 900, false);
  yield* hop(c, 1, 16, 30);
  yield* walk(c, 24);
  yield* descend(c, 19);
  yield* walk(c, 37);
  yield* until(c, () => c.ent('gate').s.open >= 100, 0, 300, 'the gate');
  // back over pool A, up the hatch, and push her home
  yield* walk(c, 24);
  yield* climb(c, 13);
  yield* walk(c, 22, 600, false);
  yield* until(c, () => raft(c).x <= 8 * T + 1, IN_LEFT, 900, 'raft home');
  c.flag('raft_home');
  yield* until(c, () => c.has('water_off'), 0, 600, 'Water ashore');
  yield* walk(c, 9, 300, false);
  yield* hop(c, -1, 18, 40);
  yield* walk(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  // her gem in the lower hall, then back up
  yield* walk(c, 4);
  yield* descend(c, 19);
  yield* walk(c, 2);
  yield* walk(c, 4);
  yield* climb(c, 13);
  // over Fire's head onto the raft
  yield* until(c, () => c.has('fire_in_lava'), 0, 1200, 'Fire in the lava');
  yield* walk(c, 7);
  yield* walk(c, 9, 300, false);
  c.flag('water_aboard');
  // ride: stand still
  yield* until(c, () => c.has('raft_home'), 0, 6000, 'home');
  yield* hop(c, -1, 8, 20);
  c.flag('water_off');
  yield* walk(c, 2);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{ elements: ['fire', 'water'], scripts: { fire, water } }],
  roles: {
    'fire,water': {
      fire: 'Rows the raft through his lava, crosses the ice, lights the torch.',
      water: 'Rides the raft to the freeze pads and stays there, out on the lava, while Fire is away.',
    },
  },
};
