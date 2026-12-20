// Left Afloat: a crate floating in Fire's lava canal is a raft that only Fire can push, and only
// away from himself. Water rides it to the freeze pads hung over the lava and stays there while Fire
// walks off across the ice she makes on the road below. The pad at the slipway (A) freezes the far
// pool, so Fire launches the raft, rows Water out to pad B first, crosses pool B (and drops into
// room B, from where there is no way back west), climbs the hatch onto the island, lights the lamp
// that opens the lock, and pushes her back to the slipway from the far side; then he crosses pool A
// to the torch that opens both doors home, comes back the same way, and goes home on the island,
// and Water steps ashore to hers.
import { IN_DOWN, IN_INTERACT, IN_JUMP, IN_LEFT, IN_RIGHT, TILE, until, wait } from '../../kit.mjs';

const T = TILE;
export const raft = (c) => c.ent('raft').s;
const slipway = (c) => c.ent('slipway').s;
const feetRow = (c) => c.bottom / T;
export const PAD_A = 8, PAD_B = 17;

/** Walk to the middle of tile x, hopping anything that stops us (a kerb, a partner). */
export function* walk(c, x, max = 1500, hopOk = true) {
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
export function* hop(c, dir, hold = 16, steer = 40) {
  yield* wait(c, 2, 0);
  const side = dir > 0 ? IN_RIGHT : dir < 0 ? IN_LEFT : 0;
  for (let t = 0; t < 120; t++) {
    yield (t < hold ? IN_JUMP : 0) | (t < steer ? side : 0);
    if (t > 4 && c.me.grounded === 1) return;
  }
  throw new Error(`${c.me.element} never landed (at ${c.tx.toFixed(2)})`);
}
/** Stand still on the line between tiles x and x+1 (the middle of a two-wide shaft). */
export function* centre(c, x) {
  const goal = (x + 1) * T;
  for (let t = 0; t < 120; t++) {
    const d = goal - c.cx;
    if (Math.abs(d) < 3 && Math.abs(c.me.vx) < 0.1 && c.me.grounded === 1) return;
    yield Math.abs(d) < 3 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
  }
}
/** Climb straight up a two-wide shaft of one-way ledges until our feet are on row `row`. */
export function* climb(c, row, x) {
  for (let i = 0; i < 8 && feetRow(c) > row + 0.05; i++) { yield* centre(c, x); yield* hop(c, 0, 18, 0); }
  if (feetRow(c) > row + 0.05) throw new Error(`${c.me.element} could not climb to row ${row}`);
}
/** Drop down through one-way ledges until our feet are on row `row`. */
export function* descend(c, row) {
  for (let t = 0; t < 400 && feetRow(c) < row - 0.05; t++) yield c.me.grounded === 1 && t % 6 < 3 ? IN_DOWN : 0;
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing');
  if (feetRow(c) < row - 0.05) throw new Error(`${c.me.element} could not get down to row ${row}`);
}
/** Press Interact once. */
export function* pull(c) { yield* wait(c, 2, 0); yield* wait(c, 4, IN_INTERACT); yield* wait(c, 2, 0); }
/** Stand toward the front of the raft (dir +1 east, -1 west): a rider over its back edge is in
 *  the way of the head of whoever pushes it. */
export function* midRaft(c, dir = 1) {
  for (let t = 0; t < 200; t++) {
    const d = raft(c).x + 14 + 3 * dir - c.cx;
    if (Math.abs(d) < 2) { yield* wait(c, 4, 0); return; }
    yield d > 0 ? IN_RIGHT : IN_LEFT;
  }
  throw new Error(`${c.me.element} could not stand on the raft`);
}
const slipwayDown = (c) => slipway(c).y >= 14 * T - 1;

// ---- Fire's phases ----------------------------------------------------------------------------
/** Push the raft off the raised slipway into the canal, stay on the slipway, and ride it down into
 *  the lava when Water lowers it; then wait for her to come aboard over his head. */
export function* fireLaunch(c) {
  yield* walk(c, 7);
  yield* until(c, () => raft(c).y >= 13 * T, IN_RIGHT, 300, 'the raft afloat');
  yield* walk(c, 8, 300, false);
  c.flag('on_slipway');
  yield* until(c, () => slipwayDown(c) && c.bottom >= 14 * T - 1, 0, 1200, 'the slipway down');
  c.flag('fire_in_lava');
  yield* until(c, () => c.has('water_aboard'), 0, 3000, 'Water aboard');
}
/** Row the raft east until it stands at tile x or further. */
export function* rowEast(c, x) {
  yield* until(c, () => raft(c).x >= x * T + 8, IN_RIGHT, 900, `raft at ${x}`);
  yield* wait(c, 10, 0);
}
/** Back west along the canal, out onto the hall, and down to the lower hall. */
export function* fireDown(c) {
  yield* walk(c, 8, 900, false);
  yield* hop(c, -1, 16, 30);
  yield* walk(c, 4);
  yield* centre(c, 3);
  yield* descend(c, 17);
}
/** Over pool B (ice while Water stands on pad B), the crawl, the drop into room B (his gem), up the hatch. */
export function* fireToIsland(c) {
  if (c.state.gems.fire < 1) { yield* walk(c, 21); yield* hop(c, 0, 18, 0); }
  yield* walk(c, 23);
  yield* climb(c, 13, 23);
}
/** Light the lamp on the island: it opens the lock for good. */
export function* lightLamp(c) {
  yield* walk(c, 26);
  yield* until(c, () => c.ent('lock').s.open >= 60, 0, 120, 'the lock');
}
/** From the island: into the lava east of the lock, wade to the raft, push her west to tile x. */
export function* pushWest(c, x) {
  yield* walk(c, 21, 600, false);
  yield* walk(c, 19.6, 600, false);
  let n = 1;
  while (c.has(`push_west_${n}`)) n++;
  c.flag(`push_west_${n}`);
  yield* until(c, () => c.has(`leaning_west_${n}`), 0, 600, 'Water at the front');
  yield* until(c, () => raft(c).x <= x * T + 3, IN_LEFT, 900, `raft at ${x}`);
  yield* wait(c, 10, 0);
}
/** Back to the island and down the hatch to the edge of pool A. */
export function* fireToPoolA(c) {
  yield* walk(c, 21, 900, false);
  yield* hop(c, 1, 16, 30);
  yield* walk(c, 23);
  yield* centre(c, 23);
  yield* descend(c, 20);
}
/** Over pool A (ice while Water stands on pad A) to the torch room: the torch, then home. */
export function* fireTorchAndHome(c) {
  yield* walk(c, 31);
  c.flag('fire_back');
  yield* until(c, () => c.ent('gate_f').s.open >= 100, 0, 300, 'his door');
  yield* walk(c, 38);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* fireLaunch(c);
  yield* rowEast(c, PAD_B);     // away from pad A, which freezes the far pool, out to pad B
  yield* fireDown(c);
  yield* fireToIsland(c);       // over pool B's ice, and no way back
  yield* lightLamp(c);
  yield* pushWest(c, PAD_A);    // back to the slipway, from the other side
  yield* fireToPoolA(c);
  yield* fireTorchAndHome(c);   // over pool A's ice
};

// ---- Water's phases ----------------------------------------------------------------------------
/** Her gem in the lower hall, then back up to the hall. */
export function* waterGem(c) {
  yield* walk(c, 4);
  yield* centre(c, 3);
  yield* descend(c, 17);
  yield* walk(c, 1);
  yield* walk(c, 4);
  yield* climb(c, 13, 3);
}
/** Lower the slipway once Fire stands on it, then go aboard over his head. */
export function* waterBoard(c) {
  yield* until(c, () => c.has('on_slipway'), 0, 1500, 'Fire on the slipway');
  yield* walk(c, 5);
  yield* pull(c);
  yield* until(c, () => c.has('fire_in_lava'), 0, 600, 'Fire in the lava');
  yield* walk(c, 7);
  yield* walk(c, 9.2, 300, false);
  yield* midRaft(c);
  c.flag('water_aboard');
}
/** Ride: step to the west end of the raft whenever Fire comes round to push it west; go ashore
 *  once he is over pool A. */
export function* waterRide(c) {
  for (let n = 1; ; n++) {
    yield* until(c, () => c.has(`push_west_${n}`) || c.has('fire_back'), 0, 9000, 'Fire');
    if (c.has('fire_back')) break;
    yield* midRaft(c, -1);
    c.flag(`leaning_west_${n}`);
  }
  yield* hop(c, -1, 8, 20);
  yield* walk(c, 1);
}

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waterGem(c);
  yield* waterBoard(c);
  yield* waterRide(c);
};

// ---- shortcuts that must fail ------------------------------------------------------------------
const idle = function* (c) { yield* wait(c, 2400, 0); };
/** Fire launches the raft and leaves the slipway up; Water stands on it under pad A (pool A freezes)
 *  and Fire goes straight down for the torch: pool B, first on his road, is water. */
const waterHoldsPadA = function* (c) {
  yield* until(c, () => c.has('launched'), 0, 600, 'the launch');
  yield* walk(c, 8);
  c.flag('holding_a');
  yield* wait(c, 2400, 0);
};
const fireGoesStraightDown = function* (c) {
  yield* walk(c, 7);
  yield* until(c, () => raft(c).y >= 13 * T, IN_RIGHT, 300, 'the raft afloat');
  yield* walk(c, 4);
  c.flag('launched');
  yield* until(c, () => c.has('holding_a') && c.ent('pool_a').s.on === 1, 0, 600, 'pool A frozen');
  yield* centre(c, 3);
  yield* descend(c, 17);
  yield* walk(c, 23);
};
/** Fire skips the ice: launches the raft, climbs over it, and wades east for the island. The lock stops him. */
const fireWadesEast = function* (c) {
  yield* walk(c, 7);
  yield* until(c, () => raft(c).y >= 13 * T, IN_RIGHT, 300, 'the raft afloat');
  yield* walk(c, 8, 300, false);
  c.flag('on_slipway');
  yield* until(c, () => slipwayDown(c), 0, 1200, 'the slipway down');
  yield* hop(c, 1, 6, 40);
  yield* walk(c, 21, 900, false);
};
const waterLowers = function* (c) {
  yield* until(c, () => c.has('on_slipway'), 0, 1500, 'Fire on the slipway');
  yield* walk(c, 5);
  yield* pull(c);
  yield* wait(c, 2000, 0);
};
/** Water goes round below to board from the island: the crawl to room B is lava. */
const waterRoundBelow = function* (c) {
  yield* walk(c, 4);
  yield* centre(c, 3);
  yield* descend(c, 17);
  yield* walk(c, 16);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water'],
    scripts: { fire, water },
    shortcuts: [
      { name: 'Water holds the near pad and Fire goes straight for the torch', scripts: { fire: fireGoesStraightDown, water: waterHoldsPadA }, maxTicks: 2400 },
      { name: 'Fire wades east to the island without the ice', scripts: { fire: fireWadesEast, water: waterLowers }, maxTicks: 2400 },
      { name: 'Water goes round below to board from the island', scripts: { fire: idle, water: waterRoundBelow }, maxTicks: 2400 },
    ],
  }],
  roles: {
    'fire,water': {
      fire: 'Launches and rows the raft through his lava, crosses the ice, comes round through the hatch to push her back, lights the lamp and the torch.',
      water: 'Lowers the slipway, rides the raft to the freeze pads and stays there, out on the lava, while Fire is away.',
    },
  },
};
