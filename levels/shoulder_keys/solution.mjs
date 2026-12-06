// Shoulder Keys: each switch hangs a body high over the other player's liquid, under a two-tile
// roof, so it is worked only from the shoulders of that liquid's owner as they wade in.
import { IN_LEFT, IN_RIGHT, IN_JUMP, IN_DOWN, TILE, go, leap, until, wait, waitFlag } from '../../kit.mjs';

const onHeadOf = (c, who) => {
  const o = c.player(who);
  return c.me.grounded === 1 && Math.abs(c.bottom - o.y) < 4 && Math.abs(c.me.x - o.x) < 24;
};
const carrying = (c, who) => {
  const o = c.player(who);
  return o.grounded === 1 && Math.abs(o.y + 30 - c.me.y) < 3 && Math.abs(c.me.x - o.x) < 20;
};

// Jump up onto a partner's head, steering for their centre the whole way.
function* mount(c, who) {
  const o = () => c.player(who);
  for (let t = 0; t < 120; t++) {
    const d = (o().x + 11) - c.cx;
    const steer = Math.abs(d) < 2 ? 0 : d > 0 ? IN_RIGHT : IN_LEFT;
    if (t > 4 && c.me.grounded === 1) break;
    yield steer | (t < 16 ? IN_JUMP : 0);
  }
  yield* until(c, () => onHeadOf(c, who), 0, 60, c.me.element + ' on ' + who);
}

// Up through a one-way ledge: a full jump steered to tile x, then wait to land on it.
function* climb(c, x, rowTop) {
  yield* leap(c, x);
  yield* until(c, () => c.me.grounded === 1 && Math.abs(c.bottom - rowTop * TILE) < 2, 0, 60, c.me.element + ' up to row ' + rowTop);
}

// Down through a one-way ledge.
function* dropDown(c) {
  yield 0; yield 0;
  const y0 = c.bottom;
  yield* until(c, () => c.bottom > y0 + 8, IN_DOWN, 30, c.me.element + ' dropping');
  yield* until(c, () => c.me.grounded === 1, 0, 120, c.me.element + ' landing');
}

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. The torch hangs over Water's pond: Fire rides in on her shoulders.
  yield* go(c, 23);
  yield* waitFlag(c, 'water-at-pond');
  yield* mount(c, 'water');
  c.flag('fire-aboard');
  yield* waitFlag(c, 'water-back-at-shore');
  yield* leap(c, 21);
  c.flag('fire-off');
  // 2. Up to the gallery: the freeze pad hangs over the lava bay there.
  yield* go(c, 16.5);
  yield* climb(c, 16.5, 15);
  yield* climb(c, 16.5, 13);
  yield* go(c, 30);
  c.flag('fire-at-bay');
  yield* until(c, () => carrying(c, 'water'), 0, 300, 'water aboard');
  yield* wait(c, 6);
  yield* go(c, 34);
  yield* go(c, 30);
  c.flag('fire-back-from-bay');
  yield* until(c, () => c.player('water').x < 27 * TILE && c.player('water').grounded === 1, 0, 300, 'water off');
  yield* go(c, 16.5);
  yield* dropDown(c);
  // 3. The ferry: Water over the lava on Fire's shoulders.
  yield* go(c, 14.6, { tol: 3 });
  c.flag('fire-at-ferry');
  yield* waitFlag(c, 'water-on-ferry');
  yield* wait(c, 6);
  yield* go(c, 8);
  c.flag('fire-landed');
  yield* until(c, () => c.player('water').x < 5 * TILE, 0, 300, 'water into the tunnel');
  // 4. Over the ice before it thaws, and up the well.
  yield* go(c, 1.5);
  yield* waitFlag(c, 'water-up');
  yield* climb(c, 1.5, 15);
  yield* climb(c, 1.5, 13);
  yield* climb(c, 1.5, 11);
  yield* climb(c, 3.5, 10);
  yield* go(c, 5);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 24);
  c.flag('water-at-pond');
  yield* waitFlag(c, 'fire-aboard');
  yield* go(c, 28);
  yield* go(c, 24);
  c.flag('water-back-at-shore');
  yield* waitFlag(c, 'fire-off');
  yield* go(c, 19);
  yield* until(c, () => c.player('fire').grounded === 1 && c.player('fire').y + 30 <= 13 * TILE + 2 && c.player('fire').x > 21 * TILE, 0, 400, 'fire in the gallery');
  yield* go(c, 17);
  yield* climb(c, 17, 15);
  yield* climb(c, 17, 13);
  yield* go(c, 28.5);
  yield* waitFlag(c, 'fire-at-bay');
  yield* mount(c, 'fire');
  yield* waitFlag(c, 'fire-back-from-bay');
  yield* leap(c, 26);
  yield* go(c, 19);
  yield* waitFlag(c, 'fire-at-ferry');
  yield* go(c, 17);
  yield* dropDown(c);
  yield* until(c, () => c.me.grounded === 0, IN_RIGHT, 120, 'water stepping off the ledge');
  yield* until(c, () => c.me.grounded === 1, 0, 120, 'water landing');
  yield* go(c, 15.6, { tol: 3 });
  yield* mount(c, 'fire');
  c.flag('water-on-ferry');
  yield* waitFlag(c, 'fire-landed');
  yield* leap(c, 7);
  yield* go(c, 1.5);
  yield* climb(c, 1.5, 15);
  yield* climb(c, 1.5, 13);
  yield* climb(c, 1.5, 11);
  yield* climb(c, 3.5, 10);
  c.flag('water-up');
  yield* go(c, 12);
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
      fire: "Lights the torch from Water's shoulders in her pond, then carries her into the lava to the freeze pad and over the lava to the ford.",
      water: 'Carries Fire into her pond to the torch, and freezes his ford from his shoulders in the lava bay.',
    },
  },
};
