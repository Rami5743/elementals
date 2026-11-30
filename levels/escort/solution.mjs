// Escort: every door in a fence is shut except the one under the partner's feet.
// Section A: Water walks the plates above Fire's lava corridor (each plate opens the door below it).
// Section B: Fire works the plates above Water's flooded corridor, but they are wired mirror-wise
// (the rightmost plate opens the first door), and they lie on a belt that carries him right,
// so he has to start at the far end and fight his way back left while Water goes right.
import { IN_JUMP, IN_LEFT, IN_RIGHT, IN_DOWN, TILE, go, jump, leap, drop, until, wait, waitFlag } from '../../kit.mjs';

const open = (c, id) => c.ent(id).s.open >= 60;

// Stand on a treadmill tile: tap Left whenever the belt has carried you right of the target.
function* treadHold(c, x, pred, max = 1500) {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    yield c.cx > goal ? IN_LEFT : 0;
  }
  throw new Error(`${c.me.element} lost the treadmill at ${x}`);
}
// Walk left against the belt to tile x.
function* creep(c, x, max = 1500) {
  yield* until(c, () => c.cx <= x * TILE + TILE / 2, IN_LEFT, max, `creep to ${x}`);
}

// A full jump straight up through a one-way ledge, steering to x once above it, landing on row `row`.
function* hopUp(c, x, row) {
  yield* wait(c, 3);
  for (let t = 0; t < 14; t++) yield IN_JUMP | (c.bottom < row * TILE ? IN_RIGHT : 0);
  for (let t = 0; t < 120; t++) {
    if (c.me.grounded === 1 && c.bottom <= row * TILE) return;
    yield c.bottom < row * TILE && c.tx < x ? IN_RIGHT : 0;
  }
  throw new Error(`${c.me.element} missed row ${row}`);
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // A: follow the gap in the fence that Water carries over his head
  for (const [door, rest] of [[5, 7], [8, 10], [11, 13], [14, 16]]) {
    yield* go(c, door - 1);
    yield* until(c, () => open(c, `a_door_${door}`), 0, 1500, `door ${door}`);
    yield* go(c, rest);
    c.flag(`a${door}`);
  }
  // up the hub ledges to the belt
  yield* go(c, 19.5);
  yield* hopUp(c, 19, 10); // ledge row 10
  yield* hopUp(c, 19, 8); // ledge row 8
  yield* hopUp(c, 22.5, 6); // lip of the belt lane
  c.flag('fireUp');
  // ride the belt to the far wall: the rightmost plate opens Water's FIRST door
  yield* until(c, () => c.tx > 38, IN_RIGHT, 600, 'the far wall');
  c.flag('b0');
  // each plate is three tiles wide; he works the left end of it so that a pause costs the least
  const plan = [[36, 'w25'], [31, 'w28'], [26, 'w31'], [22, 'w34']];
  for (const [px, wf] of plan) {
    if (px < 36) yield* creep(c, px - 0.3);
    yield* treadHold(c, px - 0.3, () => c.has(wf));
  }
  // off the belt and down the hub ledges to his own lane of the mutual fence
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 8 * TILE, IN_LEFT, 300, 'the hub');
  for (const row of [10, 12, 14, 16]) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= row * TILE, 0, 200, `row ${row}`);
  }
  // C: leapfrog with Water, who is coming the other way in the lane below
  for (const [door, plate, wf, mine] of [[24, 26, 'cW1', 'cP1'], [28, 31, 'cW2', 'cP2'], [33, 35, 'cW3', 'cP3']]) {
    yield* waitFlag(c, wf);
    yield* go(c, door - 1);
    yield* until(c, () => open(c, `c_door_f${door}`), 0, 1500, `door ${door}`);
    yield* go(c, plate);
    c.flag(mine);
  }
  yield* waitFlag(c, 'cDone');
  yield* go(c, 36);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  for (const x of [5, 8, 11, 14]) {
    yield* go(c, x);
    yield* waitFlag(c, `a${x}`);
  }
  yield* waitFlag(c, 'fireUp');
  // down through the hub ledges
  yield* go(c, 19);
  yield* until(c, () => c.me.grounded === 1, 0, 200, 'land');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom > 9 * TILE, 0, 200, 'land 10');
  yield* drop(c);
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 12 * TILE, 0, 200, 'floor');
  for (const [door, rest, f] of [[25, 27, 'w25'], [28, 30, 'w28'], [31, 33, 'w31'], [34, 36, 'w34']]) {
    yield* go(c, door - 1);
    yield* until(c, () => open(c, `b_door_${door}`), 0, 2000, `door ${door}`);
    yield* go(c, rest);
    c.flag(f);
  }
  // down the shaft into her lane of the mutual fence; she lands on the plate for Fire's first door
  yield* until(c, () => c.me.grounded === 1 && c.bottom >= 20 * TILE, IN_RIGHT, 400, 'the shaft');
  c.flag('cW1');
  for (const [door, plate, ff, mine] of [[36, 34, 'cP1', 'cW2'], [32, 30, 'cP2', 'cW3'], [27, 25, 'cP3', 'cDone']]) {
    yield* waitFlag(c, ff);
    yield* go(c, door + 1);
    yield* until(c, () => open(c, `c_door_w${door}`), 0, 1500, `door ${door}`);
    yield* go(c, plate);
    c.flag(mine);
  }
  yield* go(c, 22);
};

// ---- Shortcuts that must fail ----
/** Fire walks for home without waiting for an escort. */
const fireAlone = function* (c) {
  yield* go(c, 16);
};
/** Water never escorts: she goes straight down the hub and along her own flooded lane. */
const waterAlone = function* (c) {
  yield* go(c, 19);
  for (const row of [8, 10, 12]) {
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= row * TILE, 0, 200, `row ${row}`);
    if (row < 12) yield* drop(c);
  }
  yield* go(c, 38);
};
/** The plausible wrong plan: once through the first fence Fire heads straight for his own lane
 *  below (the belt "obviously" just carries him away from Water), and Water tries the flooded
 *  lane on her own. */
const fireSkipsTheBelt = function* (c) {
  for (const [door, rest] of [[5, 7], [8, 10], [11, 13], [14, 16]]) {
    yield* go(c, door - 1);
    yield* until(c, () => open(c, `a_door_${door}`), 0, 1500, `door ${door}`);
    yield* go(c, rest);
    c.flag(`a${door}`);
  }
  yield* go(c, 19.5);
  for (const row of [14, 16]) {
    yield* drop(c);
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= row * TILE, 0, 200, `row ${row}`);
  }
  c.flag('fireUp');
  yield* go(c, 36);
};
const waterWithoutEscortInB = function* (c) {
  for (const x of [5, 8, 11, 14]) {
    yield* go(c, x);
    yield* waitFlag(c, `a${x}`);
  }
  yield* waitFlag(c, 'fireUp');
  yield* go(c, 19);
  for (const row of [8, 10, 12]) {
    yield* until(c, () => c.me.grounded === 1 && c.bottom >= row * TILE, 0, 200, `row ${row}`);
    if (row < 12) yield* drop(c);
  }
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [
        { name: 'Fire walks the lava corridor without an escort', scripts: { fire: fireAlone, water: function* () {} }, maxTicks: 1200 },
        { name: 'Water skips the escorting and walks her own lane', scripts: { fire: function* () {}, water: waterAlone }, maxTicks: 1500 },
        { name: 'Fire skips the belt and goes straight down to his own lane', scripts: { fire: fireSkipsTheBelt, water: waterWithoutEscortInB }, maxTicks: 2500 },
      ],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Walks the lava corridor under Water, then works the mirrored plates on the belt for her.',
      water: 'Carries the gap in the first fence over Fire\'s head, then walks the flooded corridor.',
    },
  },
};
