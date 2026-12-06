// Shoulder Keys: each switch hangs a body high over the other player's liquid, so it is worked
// from the shoulders of that liquid's owner as they wade in.
import { IN_LEFT, IN_RIGHT, IN_JUMP, TILE, go, leap, until, wait, waitFlag } from '../../kit.mjs';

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

const onHeadOf = (c, who) => {
  const o = c.player(who);
  return c.me.grounded === 1 && Math.abs(c.bottom - o.y) < 3 && Math.abs(c.me.x - o.x) < 20;
};

/** @type {import('../../kit.mjs').Script} */
const fire = function* (c) {
  // 1. The torch hangs over Water's pond: ride in on her shoulders.
  yield* go(c, 20);
  yield* waitFlag(c, 'water-at-shore');
  yield* mount(c, 'water');
  c.flag('fire-aboard');
  yield* until(c, () => c.ent('torch').s.on === 1 && c.state.gems.fire > 0 && c.player('water').x < 22.6 * TILE && c.player('water').grounded === 1 && c.player('water').vx === 0, 0, 900, 'the torch ride');
  yield* wait(c, 10);
  yield* leap(c, 20);
  c.flag('fire-off-pond');
  // 2. The freeze pad hangs over the lava: carry Water in.
  yield* go(c, 15);
  c.flag('fire-at-lava');
  yield* until(c, () => { const w = c.player('water'); return w.grounded === 1 && Math.abs(w.y + 30 - c.me.y) < 3; }, 0, 300, 'water aboard');
  yield* wait(c, 10);
  yield* go(c, 10);
  yield* go(c, 15);
  c.flag('fire-back-on-bank');
  yield* until(c, () => c.player('water').x > 16 * TILE, 0, 300, 'water to hop off');
  // 3. Home over the ice before it thaws.
  yield* go(c, 1);
};

/** @type {import('../../kit.mjs').Script} */
const water = function* (c) {
  yield* go(c, 22);
  c.flag('water-at-shore');
  yield* waitFlag(c, 'fire-aboard');
  yield* go(c, 26);
  yield* go(c, 22);
  yield* waitFlag(c, 'fire-off-pond');
  yield* go(c, 17);
  yield* waitFlag(c, 'fire-at-lava');
  yield* mount(c, 'fire');
  yield* waitFlag(c, 'fire-back-on-bank');
  yield* leap(c, 17);
  yield* go(c, 37);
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
      fire: 'Wades the lava with Water on his shoulders to the freeze pad, and lights the torch from hers.',
      water: 'Wades the pond with Fire on her shoulders to the torch, and freezes his ford from his.',
    },
  },
};
