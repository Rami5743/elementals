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
  const plan = [[38, 'b_door_25', 'w25'], [34, 'b_door_28', 'w28'], [30, 'b_door_31', 'w31'], [26, 'b_door_34', 'w34']];
  for (const [px, , wf] of plan) {
    if (px < 38) yield* creep(c, px);
    yield* treadHold(c, px, () => c.has(wf));
  }
  yield* creep(c, 22);
  yield* go(c, 22);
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
  yield* go(c, 38);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [
    {
      elements: ['fire', 'water'],
      scripts: { fire, water },
      shortcuts: [],
    },
  ],
  roles: {
    'fire,water': {
      fire: 'Walks the lava corridor under Water, then works the mirrored plates on the belt for her.',
      water: 'Carries the gap in the first fence over Fire\'s head, then walks the flooded corridor.',
    },
  },
};
