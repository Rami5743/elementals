// Living Stones: Fire, Water and Air float at the top of a draught beside a bank, and whoever
// floats there is the only floor over a moat nobody can jump.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, jump, leap, runJump, until, wait, waitFlag } from '../../kit.mjs';

const at = (c, x) => Math.abs(c.cx - (x * TILE + TILE / 2));
const fanOn = (c, id) => c.ent(id).s.on === 1;

/** Float in the draught whose column is tile x until pred() holds. */
function* hover(c, x, pred, max = 3000, what = 'hovering') {
  const goal = x * TILE + TILE / 2;
  for (let t = 0; t < max; t++) {
    if (pred()) return;
    const d = goal - c.cx;
    yield d > 3 ? IN_RIGHT : d < -3 ? IN_LEFT : 0;
  }
  throw new Error(`${c.me.element} gave up ${what} at ${c.tx.toFixed(2)}`);
}
/** Settled near the top of the column: not falling, not grounded. */
const floating = (p, x) => p.grounded === 0 && Math.abs(p.x / TILE - x) < 0.6 && p.y < 15.2 * TILE - 30;

/** Jump from where you stand onto the head of whoever floats at column x, and stay there. */
function* boardStone(c, x) {
  yield* leap(c, x);
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'landing on the stone');
  yield* wait(c, 6);
}

/** Off a stone's head, over to the far bank. */
function* offStone(c, toX) {
  yield* jump(c, 1, { steerUntil: toX });
}

/** @type {import('../../kit.mjs').Script} */
const earth = function* (c) {
  // 1. The boulder onto the anchor plate: draught 1 runs from now on.
  yield* until(c, () => c.ent('stone').s.x >= 6 * TILE + 1, IN_RIGHT, 600, 'the stone onto the anchor');
  c.flag('anchored');
  yield* go(c, 4.5);
  // 2. Over the stone and the stopper, then onto Air floating at column 10.
  yield* waitFlag(c, 'airstone');
  yield* leap(c, 8.5);
  yield* go(c, 9);
  yield* boardStone(c, 10);
  yield* offStone(c, 14);
  c.flag('earth-over');
  // 3. The keel plate: draught 2 needs Earth here and somebody on the far plate.
  yield* go(c, 20);
  c.flag('keel');
  yield* waitFlag(c, 'all-over');
  yield* go(c, 15);
};

/** @type {import('../../kit.mjs').Script} */
const air = function* (c) {
  yield* waitFlag(c, 'anchored');
  yield* waitFlag(c, 'fw-over');
  // Over Earth, the stone and the stopper, into draught 1.
  yield* go(c, 3.3);
  yield* jump(c, 1, { steerUntil: 9.2 });
  yield* go(c, 9.2);
  yield* hover(c, 10, () => floating(c.me, 10), 3000, 'as Earth\'s stone');
  c.flag('airstone');
  yield* hover(c, 10, () => c.has('earth-over'), 3000, 'while Earth crosses');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to bank A');
  yield* go(c, 9.2);
  yield* jump(c, 1, { steerUntil: 13.5 });
  // Over moat 2, through the gem, onto the far plate.
  yield* waitFlag(c, 'keel');
  yield* go(c, 21);
  yield* runJump(c, 21, 23.4, 31);
  yield* go(c, 31);
  c.flag('air-on-plate');
  // Fire takes over the plate, Air goes back to be Water's stone.
  yield* waitFlag(c, 'fire-on-plate');
  yield* jump(c, -1, { steerUntil: 24.5 });
  yield* hover(c, 24, () => floating(c.me, 24), 600, 'settling in draught 2');
  c.flag('airstone2');
  yield* hover(c, 24, () => c.has('water-over'), 3000, 'while Water crosses');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to bank B');
  yield* go(c, 22.5);
  yield* runJump(c, 21.5, 23, 29);
  c.flag('all-over');
  yield* go(c, 33);
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  yield* go(c, 9.3); yield* jump(c, 1, { steerUntil: 15 });
  yield* go(c, 17);
  c.flag('f-over');
  yield* waitFlag(c, 'air-on-plate');
  yield* waitFlag(c, 'waterstone');
  yield* go(c, 22.6);
  yield* boardStone(c, 24);
  yield* offStone(c, 29);
  yield* go(c, 30);
  c.flag('fire-on-plate');
  yield* waitFlag(c, 'all-over');
  yield* go(c, 35);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* waitFlag(c, 'f-over');
  yield* runJump(c, 8, 9.6, 15);
  yield* go(c, 18.5);
  c.flag('fw-over');
  yield* waitFlag(c, 'air-on-plate');
  yield* go(c, 23);
  yield* hover(c, 24, () => floating(c.me, 24), 600, 'settling in draught 2');
  c.flag('waterstone');
  yield* hover(c, 24, () => c.player('fire').x > 28 * TILE && c.player('fire').grounded === 1, 3000, 'while Fire crosses');
  yield* until(c, () => c.me.grounded === 1, IN_LEFT, 120, 'stepping back to bank B');
  yield* go(c, 22.5);
  yield* waitFlag(c, 'airstone2');
  yield* boardStone(c, 24);
  yield* offStone(c, 29);
  c.flag('water-over');
  yield* go(c, 37);
};

/** @type {import('../../kit.mjs').Solutions} */
export const solutions = {
  sets: [{
    elements: ['fire', 'water', 'earth', 'air'],
    scripts: { fire, water, earth, air },
    shortcuts: [],
  }],
  roles: {
    'fire,water,earth,air': {
      fire: 'Rides Water over the second moat, then takes the far plate from Air.',
      water: 'Floats as Fire\'s stone in the second draught, then rides Air over.',
      earth: 'Puts the boulder on the anchor, rides Air over the first moat, holds the keel plate.',
      air: 'The only stone that bears Earth; holds the far plate, then floats again for Water.',
    },
  },
};
